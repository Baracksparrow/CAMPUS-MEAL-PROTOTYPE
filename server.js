require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Database = require('better-sqlite3');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { OAuth2Client } = require('google-auth-library');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const JWT_SECRET = process.env.JWT_SECRET;
const COOKIE = 'campusmeal_session';
const ROLES = ['Student', 'Cashier', 'Manager', 'UniversityAdmin'];
const STATUSES = ['Active', 'Pending', 'Suspended', 'Locked'];
if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('Set JWT_SECRET to a random value of at least 32 characters.');

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'campusmeal.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 name TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('Student','Cashier','Manager','UniversityAdmin')),
 status TEXT NOT NULL DEFAULT 'Active' CHECK(status IN ('Active','Pending','Suspended','Locked')),
 google_sub TEXT UNIQUE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE TABLE IF NOT EXISTS student_budgets (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 balance INTEGER NOT NULL DEFAULT 0 CHECK(balance >= 0),
 total_added INTEGER NOT NULL DEFAULT 0 CHECK(total_added >= 0),
 total_spent INTEGER NOT NULL DEFAULT 0 CHECK(total_spent >= 0),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS budget_transactions (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 type TEXT NOT NULL CHECK(type IN ('ALLOCATION','TOP_UP','FOOD_EXPENSE')),
 amount INTEGER NOT NULL CHECK(amount > 0),
 description TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_budget_transactions_user ON budget_transactions(user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS admin_audit_log (
 id TEXT PRIMARY KEY, actor_id TEXT NOT NULL REFERENCES users(id), target_user_id TEXT REFERENCES users(id),
 action TEXT NOT NULL, details TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_log(created_at DESC);
`);
const userColumns = db.pragma('table_info(users)');
if (!userColumns.some(column => column.name === 'is_super_admin')) db.exec('ALTER TABLE users ADD COLUMN is_super_admin INTEGER NOT NULL DEFAULT 0');
db.exec("CREATE TRIGGER IF NOT EXISTS admin_audit_no_update BEFORE UPDATE ON admin_audit_log BEGIN SELECT RAISE(ABORT, 'Audit records are immutable'); END;");
db.exec("CREATE TRIGGER IF NOT EXISTS admin_audit_no_delete BEFORE DELETE ON admin_audit_log BEGIN SELECT RAISE(ABORT, 'Audit records cannot be deleted'); END;");
const addAdmin = db.prepare(`
 INSERT INTO users(id,email,name,role,status,is_super_admin)
 VALUES(?,?,?,'UniversityAdmin','Active',1)
 ON CONFLICT(email) DO UPDATE SET role='UniversityAdmin', status='Active', is_super_admin=1
`);
(process.env.ADMIN_EMAILS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean)
 .forEach(email => addAdmin.run(crypto.randomUUID(), email, email.split('@')[0]));

const google = new OAuth2Client(GOOGLE_CLIENT_ID);
app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());
const authLimit = rateLimit({ windowMs: 15*60*1000, limit: 20, standardHeaders: true, legacyHeaders: false });
const adminLimit = rateLimit({ windowMs: 15*60*1000, limit: 60, standardHeaders: true, legacyHeaders: false });

function safeUser(u) { return { id:u.id, email:u.email, name:u.name, role:u.role, status:u.status, isSuperAdmin:Boolean(u.is_super_admin) }; }
function writeAdminAudit(actorId,targetUserId,action,details) {
 db.prepare('INSERT INTO admin_audit_log(id,actor_id,target_user_id,action,details) VALUES(?,?,?,?,?)').run(crypto.randomUUID(),actorId,targetUserId||null,action,JSON.stringify(details));
}
function session(res,u) {
 const token = jwt.sign({ sub:u.id }, JWT_SECRET, { expiresIn:'8h', issuer:'campusmeal-api', audience:'campusmeal-site' });
 res.cookie(COOKIE, token, { httpOnly:true, secure:process.env.NODE_ENV==='production', sameSite:'lax', path:'/', maxAge:8*60*60*1000 });
}
function auth(req,res,next) {
 try {
  const token=req.cookies[COOKIE]; if(!token) return res.status(401).json({message:'Please sign in.'});
  const claims=jwt.verify(token,JWT_SECRET,{issuer:'campusmeal-api',audience:'campusmeal-site'});
  const u=db.prepare('SELECT id,email,name,role,status,is_super_admin FROM users WHERE id=?').get(claims.sub);
  if(!u || u.status!=='Active') return res.status(401).json({message:'Your account is not active. Contact the administrator.'});
  req.user=u; next();
 } catch { return res.status(401).json({message:'Your session has expired. Please sign in again.'}); }
}
function admin(req,res,next) { if(req.user.role!=='UniversityAdmin') return res.status(403).json({message:'University Administrator access is required.'}); next(); }

app.post('/api/auth/google',authLimit,async(req,res)=>{
 try {
  if(!GOOGLE_CLIENT_ID) return res.status(503).json({message:'Google sign-in is not configured on the server.'});
  const credential=req.body && req.body.credential;
  if(typeof credential!=='string' || credential.length>10000) return res.status(400).json({message:'A valid Google credential is required.'});
  const ticket=await google.verifyIdToken({idToken:credential,audience:GOOGLE_CLIENT_ID});
  const profile=ticket.getPayload();
  if(!profile || !profile.sub || !profile.email || profile.email_verified!==true) return res.status(401).json({message:'Google could not verify this account.'});
  let u=db.prepare('SELECT * FROM users WHERE email=?').get(profile.email.toLowerCase());
  if(!u) return res.status(403).json({message:'This Google account is not registered. Contact the University Administrator.'});
  if(u.status!=='Active') return res.status(403).json({message:'Your CampusMeal account is '+u.status.toLowerCase()+'. Contact the administrator.'});
  if(u.google_sub && u.google_sub!==profile.sub) return res.status(403).json({message:'This account is linked to a different Google identity.'});
  if(!u.google_sub) db.prepare('UPDATE users SET google_sub=?,name=? WHERE id=?').run(profile.sub,profile.name||u.name,u.id);
  u=db.prepare('SELECT id,email,name,role,status FROM users WHERE id=?').get(u.id);
  session(res,u); res.json({user:safeUser(u)});
 } catch(e) { console.error('Google token verification failed:',e.message); res.status(401).json({message:'Google sign-in could not be verified. Try again.'}); }
});
app.get('/api/auth/me',auth,(req,res)=>res.json({user:req.user}));
app.post('/api/auth/logout',(req,res)=>{res.clearCookie(COOKIE,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/'});res.status(204).end();});
app.get('/api/admin/users',auth,admin,adminLimit,(req,res)=>{
 const users=db.prepare('SELECT id,email,name,role,status,is_super_admin AS isSuperAdmin,created_at AS createdAt FROM users ORDER BY created_at DESC').all();res.json({users});
});
app.post('/api/admin/users',auth,admin,adminLimit,(req,res)=>{
 const email=String(req.body?.email||'').trim().toLowerCase(), name=String(req.body?.name||'').trim(), role=String(req.body?.role||''), status=String(req.body?.status||'Active');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254) return res.status(400).json({message:'Enter a valid email address.'});
 if(!name||name.length>120) return res.status(400).json({message:'Enter a name up to 120 characters.'});
 if(!ROLES.includes(role)||!STATUSES.includes(status)) return res.status(400).json({message:'Choose a valid role and account status.'});
 if(role==='UniversityAdmin' && status!=='Active') return res.status(400).json({message:'A University Administrator account must be Active.'});
 try {
  const id=crypto.randomUUID();
  db.transaction(()=>{db.prepare('INSERT INTO users(id,email,name,role,status) VALUES(?,?,?,?,?)').run(id,email,name,role,status);writeAdminAudit(req.user.id,id,'USER_CREATED',{email,name,role,status});})();
  res.status(201).json({user:db.prepare('SELECT id,email,name,role,status,is_super_admin FROM users WHERE id=?').get(id)});
 } catch(e){if(String(e.code).startsWith('SQLITE_CONSTRAINT'))return res.status(409).json({message:'An account with this email already exists.'});console.error(e);res.status(500).json({message:'Could not create account.'});}
});
app.put('/api/admin/users/:id',auth,admin,adminLimit,(req,res)=>{
 const targetId=String(req.params.id||''), role=String(req.body?.role||''), status=String(req.body?.status||'');
 if(!ROLES.includes(role)||!STATUSES.includes(status)) return res.status(400).json({message:'Choose a valid role and account status.'});
 if(targetId===req.user.id) return res.status(403).json({message:'You cannot change your own role or account status.'});
 const target=db.prepare('SELECT id,email,name,role,status,is_super_admin FROM users WHERE id=?').get(targetId);
 if(!target) return res.status(404).json({message:'Account not found.'});
 if(target.is_super_admin) return res.status(403).json({message:'This protected Super Administrator account cannot be modified here.'});
 if(role==='UniversityAdmin' && status!=='Active') return res.status(400).json({message:'A University Administrator account must be Active.'});
 try {
  db.transaction(()=>{db.prepare('UPDATE users SET role=?,status=? WHERE id=?').run(role,status,targetId);writeAdminAudit(req.user.id,targetId,'USER_UPDATED',{before:{role:target.role,status:target.status},after:{role,status}});})();
  res.json({user:db.prepare('SELECT id,email,name,role,status,is_super_admin FROM users WHERE id=?').get(targetId)});
 } catch(e){console.error('Admin user update failed:',e);res.status(500).json({message:'Could not update this account.'});}
});
app.get('/api/admin/audit-log',auth,admin,adminLimit,(req,res)=>{
 const entries=db.prepare('SELECT a.id,a.action,a.details,a.created_at AS createdAt,actor.name AS actorName,actor.email AS actorEmail,target.name AS targetName,target.email AS targetEmail FROM admin_audit_log a JOIN users actor ON actor.id=a.actor_id LEFT JOIN users target ON target.id=a.target_user_id ORDER BY a.created_at DESC LIMIT 100').all();
 res.json({entries:entries.map(entry=>({...entry,details:JSON.parse(entry.details)}))});
});

function studentOnly(req,res,next) {
 if(req.user.role!=='Student') return res.status(403).json({message:'Student access is required.'});
 next();
}
function getStudentBudget(userId) {
 const budget=db.prepare('SELECT balance,total_added AS totalAdded,total_spent AS totalSpent,created_at AS createdAt,updated_at AS updatedAt FROM student_budgets WHERE user_id=?').get(userId);
 const transactions=db.prepare('SELECT id,type,amount,description,created_at AS createdAt FROM budget_transactions WHERE user_id=? ORDER BY created_at DESC LIMIT 30').all(userId);
 return { budget: budget || null, transactions };
}
app.get('/api/student/budget',auth,studentOnly,(req,res)=>res.json(getStudentBudget(req.user.id)));
app.post('/api/student/budget/funds',auth,studentOnly,adminLimit,(req,res)=>{
 const amount=Number(req.body?.amount), description=String(req.body?.description||'').trim();
 if(!Number.isSafeInteger(amount)||amount<100||amount>100000000) return res.status(400).json({message:'Enter an amount between TZS 100 and TZS 100,000,000.'});
 if(description.length>120) return res.status(400).json({message:'Description must be 120 characters or fewer.'});
 const id=crypto.randomUUID();
 const add=db.transaction(()=>{
  const exists=db.prepare('SELECT user_id FROM student_budgets WHERE user_id=?').get(req.user.id);
  db.prepare("INSERT INTO student_budgets(user_id,balance,total_added,total_spent) VALUES(?,?,?,0) ON CONFLICT(user_id) DO UPDATE SET balance=balance+excluded.balance,total_added=total_added+excluded.total_added,updated_at=CURRENT_TIMESTAMP")
   .run(req.user.id,amount,amount);
  db.prepare('INSERT INTO budget_transactions(id,user_id,type,amount,description) VALUES(?,?,?,?,?)')
   .run(id,req.user.id,exists?'TOP_UP':'ALLOCATION',amount,description||(exists?'Budget funds added':'Initial food budget allocation'));
 });
 try { add(); res.status(201).json(getStudentBudget(req.user.id)); }
 catch(e){ console.error('Budget funds update failed:',e); res.status(500).json({message:'Could not update the food budget.'}); }
});
app.post('/api/student/budget/expenses',auth,studentOnly,adminLimit,(req,res)=>{
 const amount=Number(req.body?.amount), description=String(req.body?.description||'').trim();
 if(!Number.isSafeInteger(amount)||amount<1||amount>100000000) return res.status(400).json({message:'Enter a valid food expense amount.'});
 if(!description||description.length>120) return res.status(400).json({message:'Describe the food expense (up to 120 characters).'});
 const id=crypto.randomUUID();
 try {
  const record=db.transaction(()=>{
   const budget=db.prepare('SELECT balance FROM student_budgets WHERE user_id=?').get(req.user.id);
   if(!budget) throw new Error('Create your food budget before recording an expense.');
   if(budget.balance<amount) throw new Error('This expense is higher than your available food budget.');
   db.prepare('UPDATE student_budgets SET balance=balance-?,total_spent=total_spent+?,updated_at=CURRENT_TIMESTAMP WHERE user_id=?').run(amount,amount,req.user.id);
   db.prepare('INSERT INTO budget_transactions(id,user_id,type,amount,description) VALUES(?,?,?,?,?)').run(id,req.user.id,'FOOD_EXPENSE',amount,description);
  });
  record(); res.status(201).json(getStudentBudget(req.user.id));
 } catch(e) {
  const message=e.message||'Could not record the food expense.';
  const status=/higher than|Create your/.test(message)?400:500;
  res.status(status).json({message});
 }
});
app.get('/api/health',(req,res)=>res.json({status:'ok'}));
app.get('/',(req,res)=>{const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replaceAll('__GOOGLE_CLIENT_ID__',GOOGLE_CLIENT_ID);res.type('html').send(html);});
app.get('/app.js',(req,res)=>res.sendFile(path.join(__dirname,'app.js')));
app.get('/styles.css',(req,res)=>res.sendFile(path.join(__dirname,'styles.css')));
app.use((req,res)=>res.status(404).json({message:'Not found.'}));
app.listen(PORT,()=>console.log('CampusMeal listening on port '+PORT));
