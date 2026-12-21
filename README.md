# CampusMeal – Academic Demonstration Prototype

## Run locally
Requires Node.js 20 or later. Copy `.env.example` to `.env`, configure the values, then run:

```bash
npm install
npm start
```

Open http://localhost:3000. Do not open index.html directly: the backend must serve the page.

## Configure Google sign-in
1. In Google Cloud Console create an OAuth 2.0 Client ID of type **Web application**.
2. Add your exact website origin to Authorized JavaScript origins (for local development: `http://localhost:3000`).
3. Set `GOOGLE_CLIENT_ID` in `.env` to that client ID.
4. Set `JWT_SECRET` to a cryptographically random secret of at least 32 characters.
5. Set `ADMIN_EMAILS` to the initial University Administrator's Google email address(es). These addresses are provisioned as active University Administrators when the server starts.

## Server-enforced role access
Every user uses the same Google sign-in button. The API verifies the Google ID token, requires a verified email, and looks up the email in SQLite. Unregistered accounts are denied. Roles are read only from the database: Student, Cashier, Manager, UniversityAdmin. Users cannot select their own role. Pending, Suspended and Locked accounts cannot sign in.

The server issues an eight-hour JWT in an HttpOnly, SameSite=Lax cookie. Protected endpoints re-read the account and role from the database on every request.

### API
- POST `/api/auth/google` – verify Google credential and create session.
- GET `/api/auth/me` – current authenticated account.
- POST `/api/auth/logout` – clear session cookie.
- GET `/api/admin/users` – list accounts (University Administrator only).
- POST `/api/admin/users` – provision an account (University Administrator only).
- GET `/api/health` – health check.
- GET `/api/student/budget` – retrieve the signed-in student's continuous food budget and recent activity.
- POST `/api/student/budget/funds` – create an initial allocation or add funds.
- POST `/api/student/budget/expenses` – record a food expense against the available budget.

Example account creation request (requires administrator session):
```json
{"name":"Example Student","email":"student@example.com","role":"Student","status":"Active"}
```

Allowed roles: Student, Cashier, Manager, UniversityAdmin. Allowed statuses: Active, Pending, Suspended, Locked.

## Appearance and themes
The interface provides Light, Dark and System appearance controls on the sign-in screen and each role dashboard. The selected preference is saved in the browser and restored on the next visit. System mode follows the device's light/dark appearance preference.

## Deploy
Deploy the Node app on a host with persistent disk storage; SQLite lives at `data/campusmeal.sqlite`. Configure the environment variables in the host dashboard, use HTTPS, set `NODE_ENV=production`, and register the production origin in Google Cloud Console. GitHub Pages cannot run this backend; the site and API need a Node-capable host.

## Prototype limitations
Student food budgets are stored per authenticated student in SQLite and have no expiry date. Students can create an initial allocation, add funds, record food expenses, and review recent budget activity. Expense entries are currently recorded manually; the demonstration checkout and sample orders are not yet connected to the budget ledger.

The existing food ordering and wallet checkout workflows remain demonstration data stored in browser localStorage. This prototype does not process real payments or convert sample orders into live transactions.
