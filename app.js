/* ============================================================
   CampusMeal – University Food Ordering & Digital Wallet
   Demonstration Prototype (Academic Assignment)
   Vanilla JS + localStorage · No real payments or backend
   ============================================================ */

(function () {
  'use strict';

  // -------------------- CONSTANTS & SAMPLE DATA --------------------
  const STORAGE_KEY = 'campusmeal_group_accounts_v1';
  const THEME_STORAGE_KEY = 'campusmeal_theme_v1';

  const FOOD_CATEGORIES = ['All', 'Normal Food', 'Ugali', 'Chips', 'Bites', 'VIP'];

  const FOOD_ITEMS = [
    { id: 'f1', name: 'Ugali & Beef Stew', category: 'Ugali', price: 3500, emoji: '🍲', desc: 'Soft ugali with rich beef stew' },
    { id: 'f2', name: 'Ugali & Fish', category: 'Ugali', price: 4000, emoji: '🐟', desc: 'Ugali served with fried tilapia' },
    { id: 'f3', name: 'Ugali & Greens', category: 'Ugali', price: 2500, emoji: '🥬', desc: 'Ugali with spinach and beans' },
    { id: 'f4', name: 'Chips Mayai', category: 'Chips', price: 3000, emoji: '🍟', desc: 'Crispy chips mixed with eggs' },
    { id: 'f5', name: 'Chips & Chicken', category: 'Chips', price: 4500, emoji: '🍗', desc: 'Golden chips with grilled chicken' },
    { id: 'f6', name: 'Plain Chips', category: 'Chips', price: 2000, emoji: '🥔', desc: 'Classic salted chips' },
    { id: 'f7', name: 'Rice & Beans', category: 'Normal Food', price: 2500, emoji: '🍚', desc: 'Steamed rice with spiced beans' },
    { id: 'f8', name: 'Pilau', category: 'Normal Food', price: 3500, emoji: '🍛', desc: 'Fragrant spiced rice pilau' },
    { id: 'f9', name: 'Chapati & Stew', category: 'Normal Food', price: 2800, emoji: '🫓', desc: 'Soft chapati with vegetable stew' },
    { id: 'f10', name: 'Samosa (3pcs)', category: 'Bites', price: 1500, emoji: '🔺', desc: 'Crispy beef samosas' },
    { id: 'f11', name: 'Mandazi (4pcs)', category: 'Bites', price: 1000, emoji: '🍩', desc: 'Sweet fried doughnuts' },
    { id: 'f12', name: 'Chicken Wings', category: 'Bites', price: 3500, emoji: '🍖', desc: 'Spicy grilled wings (4pcs)' },
    { id: 'f13', name: 'VIP Grilled Chicken', category: 'VIP', price: 8000, emoji: '👑', desc: 'Half chicken with sides' },
    { id: 'f14', name: 'VIP Mixed Grill', category: 'VIP', price: 12000, emoji: '🔥', desc: 'Beef, chicken & sausage platter' },
    { id: 'f15', name: 'VIP Fish Fillet', category: 'VIP', price: 9500, emoji: '🐠', desc: 'Premium fillet with salad' },
  ];

  // Real food photography used by the menu and cart.
  // Images are hosted by Unsplash and Wikimedia Commons.
  const FOOD_IMAGES = {
    f1: 'https://upload.wikimedia.org/wikipedia/commons/6/65/Ugali_with_beef_and_sauce.JPG',
    f2: 'https://images.unsplash.com/photo-1600699899970-b1c9fadd8f9e?auto=format&fit=crop&w=900&q=80',
    f3: 'https://upload.wikimedia.org/wikipedia/commons/6/65/Ugali_with_beef_and_sauce.JPG',
    f4: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=80',
    f5: 'https://images.unsplash.com/photo-1630431343545-e9d2e0880487?auto=format&fit=crop&w=900&q=80',
    f6: 'https://images.unsplash.com/photo-1630431343545-e9d2e0880487?auto=format&fit=crop&w=900&q=80',
    f7: 'https://images.unsplash.com/photo-1634324092526-91f5e878b72f?auto=format&fit=crop&w=900&q=80',
    f8: 'https://images.unsplash.com/photo-1634324092526-91f5e878b72f?auto=format&fit=crop&w=900&q=80',
    f9: 'https://images.unsplash.com/photo-1634324092526-91f5e878b72f?auto=format&fit=crop&w=900&q=80',
    f10: 'https://images.unsplash.com/photo-1772729996007-40bad08b3c40?auto=format&fit=crop&w=900&q=80',
    f11: 'https://images.unsplash.com/photo-1772729996007-40bad08b3c40?auto=format&fit=crop&w=900&q=80',
    f12: 'https://images.unsplash.com/photo-1630431343545-e9d2e0880487?auto=format&fit=crop&w=900&q=80',
    f13: 'https://images.unsplash.com/photo-1630431343545-e9d2e0880487?auto=format&fit=crop&w=900&q=80',
    f14: 'https://images.unsplash.com/photo-1630431343545-e9d2e0880487?auto=format&fit=crop&w=900&q=80',
    f15: 'https://images.unsplash.com/photo-1600699899970-b1c9fadd8f9e?auto=format&fit=crop&w=900&q=80',
  };

  function foodImage(foodId) {
    return FOOD_IMAGES[foodId] || FOOD_IMAGES.f8;
  }

  const DEMO_USERS = [
    { id: 's1', name: 'Michael Vitus', role: 'Student', status: 'Active', note: 'Group member' },
    { id: 's2', name: 'Happiness Kadume', role: 'Student', status: 'Active', note: 'Group member' },
    { id: 's3', name: 'Paskal Salaho', role: 'Student', status: 'Active', note: 'Group member' },
    { id: 's4', name: 'Lissa Alex', role: 'Student', status: 'Active', note: 'Group member' },
    { id: 'a1', name: 'You', role: 'Administrator', status: 'Active', note: 'Group administrator' },
    { id: 'c1', name: 'Amina Mwangi', role: 'Cashier', status: 'Active', note: 'Main cafeteria cashier' },
    { id: 'c2', name: 'Joseph Otieno', role: 'Cashier', status: 'Active', note: 'Evening shift' },
    { id: 'm1', name: 'David Kimaro', role: 'Manager', status: 'Active', note: 'Cafeteria manager' },
  ];

  // -------------------- STATE --------------------
  let state = {
    currentRole: null,
    currentStudent: { id: 's1', name: 'Michael Vitus', firstName: 'Michael' },
    studentAccounts: {},
    walletBalance: 25000,
    walletVisible: true,
    cart: [],
    orders: [],
    activeCategory: 'All',
    orderFilter: 'all',
    reviews: [],
    reviewRating: 5,
  };

  let studentBudget = null;
  let budgetTransactions = [];

  // -------------------- PERSISTENCE --------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        state.studentAccounts = saved.studentAccounts || {};
        state.orders = saved.orders || [];
        state.reviews = Array.isArray(saved.reviews) ? saved.reviews : [];
        state.walletVisible = saved.walletVisible !== false;
        const savedStudent = DEMO_USERS.find(user => user.id === saved.currentStudentId && user.role === 'Student') || DEMO_USERS.find(user => user.id === 's1');
        state.currentStudent = { id: savedStudent.id, name: savedStudent.name, firstName: savedStudent.name.split(' ')[0] };
        const account = state.studentAccounts[state.currentStudent.id] || { walletBalance: 25000, cart: [] };
        state.walletBalance = account.walletBalance;
        state.cart = account.cart;
      }
    } catch (e) {
      console.warn('Could not load saved demo data', e);
    }
    // Seed sample orders if empty
    if (state.orders.length === 0) {
      seedSampleOrders();
    }
  }

  function saveState() {
    try {
      state.studentAccounts[state.currentStudent.id] = {
        walletBalance: state.walletBalance,
        cart: state.cart,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        currentStudentId: state.currentStudent.id,
        studentAccounts: state.studentAccounts,
        orders: state.orders,
        reviews: state.reviews,
        walletVisible: state.walletVisible,
      }));
    } catch (e) {
      console.warn('Could not save demo data', e);
    }
  }

  function seedSampleOrders() {
    const now = Date.now();
    state.orders = [
      {
        id: 'ORD-1001',
        studentId: 's1',
        studentName: 'Michael Vitus',
        items: [
          { id: 'f1', name: 'Ugali & Beef Stew', price: 3500, qty: 1, emoji: '🍲' },
          { id: 'f10', name: 'Samosa (3pcs)', price: 1500, qty: 2, emoji: '🔺' },
        ],
        total: 6500,
        status: 'Completed',
        createdAt: now - 86400000 * 2,
        completedAt: now - 86400000 * 2 + 1800000,
      },
      {
        id: 'ORD-1002',
        studentId: 's2',
        studentName: 'Happiness Kadume',
        items: [
          { id: 'f5', name: 'Chips & Chicken', price: 4500, qty: 1, emoji: '🍗' },
          { id: 'f11', name: 'Mandazi (4pcs)', price: 1000, qty: 1, emoji: '🍩' },
        ],
        total: 5500,
        status: 'Completed',
        createdAt: now - 86400000,
        completedAt: now - 86400000 + 1200000,
      },
      {
        id: 'ORD-1003',
        studentId: 's3',
        studentName: 'Paskal Salaho',
        items: [
          { id: 'f13', name: 'VIP Grilled Chicken', price: 8000, qty: 1, emoji: '👑' },
        ],
        total: 8000,
        status: 'Pending',
        createdAt: now - 3600000,
        completedAt: null,
      },
      {
        id: 'ORD-1004',
        studentId: 's1',
        studentName: 'Michael Vitus',
        items: [
          { id: 'f8', name: 'Pilau', price: 3500, qty: 2, emoji: '🍛' },
        ],
        total: 7000,
        status: 'Pending',
        createdAt: now - 900000,
        completedAt: null,
      },
    ];
    saveState();
  }

  // -------------------- UTILITIES --------------------
  function formatTZS(amount) {
    return 'TZS ' + Number(amount).toLocaleString('en-TZ');
  }

  function formatDate(ts) {
    return new Date(ts).toLocaleString('en-TZ', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  function generateOrderId() {
    const num = 1000 + state.orders.length + 1 + Math.floor(Math.random() * 50);
    return 'ORD-' + num;
  }

  function toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(30px)';
      el.style.transition = 'all 0.3s';
      setTimeout(() => el.remove(), 300);
    }, 3200);
  }

  function applyTheme(theme) {
    const allowed = ['light', 'dark', 'system'];
    const selected = allowed.includes(theme) ? theme : 'system';
    document.body.dataset.theme = selected;
    document.documentElement.style.colorScheme = selected === 'system' ? 'light dark' : selected;
    document.querySelectorAll('[data-theme-choice]').forEach(button => {
      const active = button.dataset.themeChoice === selected;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function loadThemePreference() {
    let theme = 'system';
    try { theme = localStorage.getItem(THEME_STORAGE_KEY) || 'system'; } catch {}
    applyTheme(theme);
  }

  function setThemePreference(theme) {
    applyTheme(theme);
    try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch {}
  }

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return document.querySelectorAll(sel); }

  // -------------------- ROLE SWITCHING --------------------
  function showScreen(id) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(id);
    if (screen) screen.classList.add('active');
  }

  function enterAuthenticatedSession(user) {
    window.campusMealCurrentUserId = user.id;
    const roleMap = { Student: 'student', Cashier: 'cashier', Manager: 'manager', UniversityAdmin: 'admin' };
    const role = roleMap[user.role];
    if (!role) throw new Error('Your account has an unsupported role.');
    if (role === 'student') {
      saveState();
      const fullName = user.name || user.email;
      state.currentStudent = { id: user.id, name: fullName, firstName: fullName.split(' ')[0] };
      const account = state.studentAccounts[user.id] || { walletBalance: 25000, cart: [] };
      state.walletBalance = account.walletBalance;
      state.cart = account.cart;
      const studentName = document.getElementById('student-name');
      if (studentName) studentName.textContent = fullName;
    }
    const roleLabels = { cashier: 'Cashier', manager: 'Manager', admin: 'University Administrator' };
    const identity = document.querySelector('#' + role + '-dashboard .user-chip strong');
    if (identity) identity.textContent = user.name || user.email;
    state.currentRole = role;
    const screens = { student: 'student-dashboard', cashier: 'cashier-dashboard', manager: 'manager-dashboard', admin: 'admin-dashboard' };
    showScreen(screens[role]);
    if (role === 'student') { showStudentView('student-home'); renderStudentAll(); }
    else if (role === 'cashier') { showCashierView('cashier-pending'); renderCashier(); }
    else if (role === 'manager') { showManagerView('manager-overview'); renderManager(); }
    else { showAdminView('admin-users'); renderAdmin(); }
    toast('Welcome, ' + (user.name || user.email), 'success');
  }

  async function authenticateWithGoogle(credential) {
    const message = document.getElementById('auth-message');
    if (message) message.textContent = 'Verifying your Google account…';
    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ credential })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Sign-in failed. Please contact your administrator.');
      if (message) message.textContent = 'Signed in securely.';
      enterAuthenticatedSession(result.user);
    } catch (error) {
      if (message) message.textContent = error.message;
      toast(error.message, 'error');
    }
  }

  window.handleGoogleCredential = response => {
    if (response && response.credential) authenticateWithGoogle(response.credential);
  };

  window.initializeGoogleSignIn = function () {
    const clientId = document.querySelector('meta[name="campusmeal-google-client-id"]')?.content;
    const container = document.getElementById('google-signin-button');
    if (!container || !window.google?.accounts?.id || container.dataset.initialized === 'true') return;
    if (!clientId || clientId === '__GOOGLE_CLIENT_ID__') {
      const message = document.getElementById('auth-message');
      if (message) message.textContent = 'Google sign-in is not configured yet. Set GOOGLE_CLIENT_ID on the server.';
      return;
    }
    window.google.accounts.id.initialize({ client_id: clientId, callback: window.handleGoogleCredential, auto_select: false });
    window.google.accounts.id.renderButton(container, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', width: 280 });
    container.dataset.initialized = 'true';
  };

  async function restoreAuthenticatedSession() {
    try {
      const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (!response.ok) return;
      const result = await response.json();
      if (result.user) enterAuthenticatedSession(result.user);
    } catch (error) {
      console.warn('Could not restore CampusMeal session:', error);
    }
  }

  async function logout() {
    try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }); }
    catch (error) { console.warn('Logout request failed:', error); }
    state.currentRole = null;
    showScreen('login-screen');
    if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
  }

  // -------------------- STUDENT VIEWS --------------------
  function showStudentView(viewId) {
    $$('#student-dashboard .view').forEach(v => v.classList.remove('active'));
    const view = document.getElementById(viewId);
    if (view) view.classList.add('active');

    $$('#student-dashboard .nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.view === viewId);
    });

    const titles = {
      'student-home': 'Dashboard',
      'student-menu': 'Food Menu',
      'student-reviews': 'Food Reviews',
      'student-cart': 'Shopping Cart',
      'student-orders': 'My Orders',
      'student-wallet': 'Digital Wallet',
      'student-budget': 'Food Budget',
    };
    $('#student-view-title').textContent = titles[viewId] || 'Dashboard';
  }

  function renderStudentAll() {
    updateWalletDisplays();
    renderHomeStats();
    renderMenu();
    renderCart();
    renderStudentOrders();
    loadStudentBudget();
  }

  async function loadStudentBudget() {
    const loading = $('#budget-loading');
    if (loading) loading.classList.remove('hidden');
    try {
      const response = await fetch('/api/student/budget', { credentials: 'same-origin' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not load your food budget.');
      studentBudget = result.budget;
      budgetTransactions = result.transactions || [];
      renderStudentBudget();
    } catch (error) {
      if (loading) loading.textContent = error.message;
    } finally {
      if (loading) loading.classList.add('hidden');
    }
  }

  function renderStudentBudget() {
    const empty = $('#budget-empty');
    const content = $('#budget-content');
    if (!empty || !content) return;
    empty.classList.toggle('hidden', !!studentBudget);
    content.classList.toggle('hidden', !studentBudget);
    if (!studentBudget) return;

    const balance = Number(studentBudget.balance || 0);
    const totalAdded = Number(studentBudget.totalAdded || 0);
    const totalSpent = Number(studentBudget.totalSpent || 0);
    $('#budget-balance').textContent = formatTZS(balance);
    $('#budget-total-added').textContent = formatTZS(totalAdded);
    $('#budget-total-spent').textContent = formatTZS(totalSpent);
    const health = balance <= 0
      ? 'Your food budget is empty. Add funds to continue tracking.'
      : balance <= totalAdded * 0.2
        ? 'Your remaining food budget is getting low. Review your spending.'
        : 'Your food budget is active. Keep tracking your meals and spending.';
    $('#budget-health-message').textContent = health;

    const list = $('#budget-transactions');
    if (!budgetTransactions.length) {
      list.innerHTML = '<p class="muted">No budget activity yet.</p>';
      return;
    }
    list.innerHTML = budgetTransactions.map(tx => {
      const expense = tx.type === 'FOOD_EXPENSE';
      const label = expense ? 'Food expense' : tx.type === 'ALLOCATION' ? 'Initial budget' : 'Funds added';
      const sign = expense ? '−' : '+';
      return `<div class="budget-transaction">
        <div><strong>${label}</strong><span>${escapeReviewText(tx.description)}</span><small>${formatDate(new Date(tx.createdAt).getTime())}</small></div>
        <strong class="${expense ? 'budget-negative' : 'budget-positive'}">${sign}${formatTZS(tx.amount)}</strong>
      </div>`;
    }).join('');
  }

  async function submitBudgetRequest(endpoint, payload, successMessage) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Budget update failed.');
      studentBudget = result.budget;
      budgetTransactions = result.transactions || [];
      renderStudentBudget();
      toast(successMessage, 'success');
      return true;
    } catch (error) {
      toast(error.message, 'error');
      return false;
    }
  }

  function bindBudgetForms() {
    $('#budget-start-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const amount = Number($('#budget-start-amount').value);
      if (await submitBudgetRequest('/api/student/budget/funds', { amount, description: 'Initial food budget allocation' }, 'Your continuous food budget is active.')) {
        $('#budget-start-form').reset();
      }
    });
    $('#budget-topup-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const amount = Number($('#budget-topup-amount').value);
      const description = $('#budget-topup-note').value.trim() || 'Additional food budget funds';
      if (await submitBudgetRequest('/api/student/budget/funds', { amount, description }, 'Food budget funds added.')) {
        $('#budget-topup-form').reset();
      }
    });
    $('#budget-expense-form')?.addEventListener('submit', async event => {
      event.preventDefault();
      const amount = Number($('#budget-expense-amount').value);
      const description = $('#budget-expense-note').value.trim();
      if (await submitBudgetRequest('/api/student/budget/expenses', { amount, description }, 'Food expense recorded.')) {
        $('#budget-expense-form').reset();
      }
    });
  }

  function updateWalletDisplays() {
    const bal = state.walletVisible ? formatTZS(state.walletBalance) : 'TZS •••••';
    const el = (id) => { const e = document.getElementById(id); if (e) e.textContent = bal; };
    el('wallet-display');
    el('home-wallet');
    el('cart-wallet');
    el('wallet-page-balance');
  }

  function renderHomeStats() {
    const myOrders = state.orders.filter(o => o.studentId === state.currentStudent.id);
    const pending = myOrders.filter(o => o.status === 'Pending').length;
    const completed = myOrders.filter(o => o.status === 'Completed').length;
    $('#home-pending').textContent = pending;
    $('#home-completed').textContent = completed;
    $('#welcome-name').textContent = state.currentStudent.firstName;
    $('#student-name').textContent = state.currentStudent.name;

    const recent = myOrders.slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 3);
    const container = $('#home-recent-orders');
    if (recent.length === 0) {
      container.innerHTML = '<div class="empty-state glass"><p>No orders yet. Start by browsing the menu!</p></div>';
      return;
    }
    container.innerHTML = recent.map(o => orderCardHTML(o, false)).join('');
  }

  function renderMenu() {
    const tabs = $('#category-tabs');
    tabs.innerHTML = FOOD_CATEGORIES.map(c =>
      `<button class="cat-tab ${state.activeCategory === c ? 'active' : ''}" data-cat="${c}">${c}</button>`
    ).join('');

    const items = state.activeCategory === 'All'
      ? FOOD_ITEMS
      : FOOD_ITEMS.filter(f => f.category === state.activeCategory);

    const grid = $('#menu-grid');
    grid.innerHTML = items.map(f => `
      <div class="food-card">
        <div class="food-img"><img src="${foodImage(f.id)}" alt="${f.name}" loading="lazy"></div>
        <div class="food-body">
          <h4>${f.name}</h4>
          <span class="food-cat">${f.category}</span>
          <div class="food-price">${formatTZS(f.price)}</div>
          <button class="btn-primary" data-add="${f.id}">Add to Cart</button>
        </div>
      </div>
    `).join('');
  }

  function escapeReviewText(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function renderReviews() {
    const select = $('#review-food');
    const currentValue = select.value;
    select.innerHTML = FOOD_ITEMS.map(food =>
      `<option value="${food.id}">${food.emoji} ${food.name}</option>`
    ).join('');
    if (FOOD_ITEMS.some(food => food.id === currentValue)) select.value = currentValue;

    const picker = $('#rating-picker');
    picker.querySelectorAll('[data-rating]').forEach(button => {
      const rating = Number(button.dataset.rating);
      button.classList.toggle('active', rating <= state.reviewRating);
      button.setAttribute('aria-pressed', String(rating === state.reviewRating));
    });

    const count = state.reviews.length;
    $('#reviews-count').textContent = `${count} ${count === 1 ? 'review' : 'reviews'}`;
    const list = $('#reviews-list');
    if (count === 0) {
      list.innerHTML = '<div class="empty-state glass"><span class="empty-icon">⭐</span><h3>No reviews yet</h3><p>Be the first student to share an experience.</p></div>';
      return;
    }

    const sorted = state.reviews.slice().sort((a, b) => b.createdAt - a.createdAt);
    list.innerHTML = sorted.map(review => {
      const food = FOOD_ITEMS.find(item => item.id === review.foodId);
      const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
      return `
        <article class="review-card glass">
          <div class="review-card-top">
            <div class="review-food-name">${food ? food.emoji + ' ' + food.name : 'Food item'}</div>
            <time>${new Date(review.createdAt).toLocaleDateString()}</time>
          </div>
          <div class="review-stars" aria-label="${review.rating} out of 5 stars">${stars}</div>
          <p class="review-author">${escapeReviewText(review.studentName)}</p>
          ${review.comment ? `<p class="review-comment">${escapeReviewText(review.comment)}</p>` : '<p class="review-comment muted">No written comment.</p>'}
        </article>`;
    }).join('');
  }

  function submitReview(event) {
    event.preventDefault();
    const foodId = $('#review-food').value;
    const food = FOOD_ITEMS.find(item => item.id === foodId);
    const comment = $('#review-comment').value.trim();
    if (!food) {
      toast('Please choose a food item.', 'error');
      return;
    }
    state.reviews.push({
      id: 'REV-' + Date.now(),
      foodId,
      rating: state.reviewRating,
      comment,
      studentId: state.currentStudent.id,
      studentName: state.currentStudent.name,
      createdAt: Date.now(),
    });
    saveState();
    $('#review-comment').value = '';
    state.reviewRating = 5;
    renderReviews();
    toast('Thank you! Your review has been submitted.', 'success');
  }

  function addToCart(foodId) {
    const food = FOOD_ITEMS.find(f => f.id === foodId);
    if (!food) return;
    const existing = state.cart.find(c => c.id === foodId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: food.id, name: food.name, price: food.price, qty: 1, emoji: food.emoji });
    }
    saveState();
    updateCartBadge();
    toast(food.name + ' added to cart', 'success');
    if ($('#student-cart').classList.contains('active')) renderCart();
  }

  function updateCartBadge() {
    const total = state.cart.reduce((s, i) => s + i.qty, 0);
    const badge = $('#cart-badge');
    if (total > 0) {
      badge.textContent = total;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function renderCart() {
    updateCartBadge();
    const empty = $('#cart-empty');
    const content = $('#cart-content');
    if (state.cart.length === 0) {
      empty.classList.remove('hidden');
      content.classList.add('hidden');
      return;
    }
    empty.classList.add('hidden');
    content.classList.remove('hidden');

    const itemsEl = $('#cart-items');
    itemsEl.innerHTML = state.cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-img"><img src="${foodImage(item.id)}" alt="${item.name}" loading="lazy"></div>
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <div class="price">${formatTZS(item.price)} each</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" data-qty-minus="${item.id}">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" data-qty-plus="${item.id}">+</button>
        </div>
        <button class="remove-btn" data-remove="${item.id}" title="Remove">🗑</button>
      </div>
    `).join('');

    const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    $('#cart-subtotal').textContent = formatTZS(subtotal);
    $('#cart-total').textContent = formatTZS(subtotal);
    updateWalletDisplays();

    const insufficient = subtotal > state.walletBalance;
    $('#insufficient-funds').classList.toggle('hidden', !insufficient);
    $('#checkout-btn').disabled = insufficient || subtotal === 0;
  }

  function changeQty(id, delta) {
    const item = state.cart.find(c => c.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter(c => c.id !== id);
    }
    saveState();
    renderCart();
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter(c => c.id !== id);
    saveState();
    renderCart();
    toast('Item removed from cart', 'info');
  }

  function checkout() {
    const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    if (total <= 0) return;
    if (total > state.walletBalance) {
      toast('Insufficient wallet balance', 'error');
      return;
    }

    const order = {
      id: generateOrderId(),
      studentId: state.currentStudent.id,
      studentName: state.currentStudent.name,
      items: state.cart.map(i => ({ ...i })),
      total,
      status: 'Pending',
      createdAt: Date.now(),
      completedAt: null,
    };

    state.walletBalance -= total;
    state.orders.unshift(order);
    state.cart = [];
    saveState();

    updateCartBadge();
    renderCart();
    updateWalletDisplays();
    renderHomeStats();

    showReceipt(order);
    toast('Order placed successfully!', 'success');
  }

  function showReceipt(order) {
    const body = $('#receipt-body');
    body.innerHTML = `
      <div class="receipt-row"><span>Order Ref</span><strong>${order.id}</strong></div>
      <div class="receipt-row"><span>Date</span><span>${formatDate(order.createdAt)}</span></div>
      <div class="receipt-row"><span>Customer</span><span>${order.studentName}</span></div>
      <div style="margin: 0.75rem 0; border-top: 1px dashed var(--glass-border); padding-top: 0.75rem;">
        ${order.items.map(i => `
          <div class="receipt-row">
            <span>${i.emoji} ${i.name} × ${i.qty}</span>
            <span>${formatTZS(i.price * i.qty)}</span>
          </div>
        `).join('')}
      </div>
      <div class="receipt-row total"><span>Total</span><span>${formatTZS(order.total)}</span></div>
      <div class="receipt-row"><span>Payment Method</span><span>Digital Wallet</span></div>
      <div class="receipt-row"><span>Payment Status</span><span style="color:var(--green)">Confirmed (Simulated)</span></div>
    `;
    $('#receipt-modal').classList.remove('hidden');
    window._lastReceiptOrder = order;
  }

  function downloadReceipt() {
    const order = window._lastReceiptOrder;
    if (!order) return;
    let text = '========== CampusMeal Receipt ==========\n';
    text += 'DEMONSTRATION ONLY – No real payment\n\n';
    text += `Order: ${order.id}\n`;
    text += `Date: ${formatDate(order.createdAt)}\n`;
    text += `Customer: ${order.studentName}\n\n`;
    text += 'Items:\n';
    order.items.forEach(i => {
      text += `  ${i.name} x${i.qty}  ${formatTZS(i.price * i.qty)}\n`;
    });
    text += `\nTotal: ${formatTZS(order.total)}\n`;
    text += 'Payment: Digital Wallet (Simulated)\n';
    text += 'Status: Confirmed\n';
    text += '========================================\n';
    text += 'Thank you for using CampusMeal\n';

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CampusMeal_Receipt_${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Receipt downloaded', 'success');
  }

  async function shareReceipt() {
    const order = window._lastReceiptOrder;
    if (!order) return;
    const text = `CampusMeal Order ${order.id}\nTotal: ${formatTZS(order.total)}\n(Demo receipt – no real payment)`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'CampusMeal Receipt', text });
      } catch (e) {
        // user cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        toast('Receipt text copied to clipboard', 'info');
      } catch {
        toast('Sharing not supported in this browser', 'info');
      }
    }
  }

  function renderStudentOrders() {
    const myOrders = state.orders
      .filter(o => o.studentId === state.currentStudent.id)
      .filter(o => state.orderFilter === 'all' || o.status === state.orderFilter)
      .sort((a, b) => b.createdAt - a.createdAt);

    const container = $('#orders-list');
    if (myOrders.length === 0) {
      container.innerHTML = '<div class="empty-state glass"><span class="empty-icon">📦</span><h3>No orders found</h3><p>Your order history will appear here.</p></div>';
      return;
    }
    container.innerHTML = myOrders.map(o => orderCardHTML(o, true)).join('');
  }

  function orderCardHTML(order, showActions) {
    const itemsPreview = order.items.map(i => `${i.name} ×${i.qty}`).join(', ');
    return `
      <div class="order-card" data-order-id="${order.id}">
        <div class="order-card-header">
          <div>
            <div class="order-ref">${order.id}</div>
            <div class="order-date">${formatDate(order.createdAt)}</div>
          </div>
          <span class="status-badge ${order.status}">${order.status}</span>
        </div>
        <div class="order-items-preview">${itemsPreview}</div>
        <div class="order-total">${formatTZS(order.total)}</div>
      </div>
    `;
  }

  // -------------------- CASHIER --------------------
  function showCashierView(viewId) {
    $$('#cashier-dashboard .view').forEach(v => v.classList.remove('active'));
    const view = document.getElementById(viewId);
    if (view) view.classList.add('active');
    $$('#cashier-dashboard .nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.view === viewId);
    });
    $('#cashier-view-title').textContent = viewId === 'cashier-pending' ? 'Pending Orders' : 'Completed Orders';
  }

  function getItemCategory(item) {
    const food = FOOD_ITEMS.find(f => f.id === item.id);
    return food ? food.category : 'Other';
  }

  function getOrderCategories(order) {
    return [...new Set(order.items.map(getItemCategory))];
  }

  function renderCashier() {
    const selectedCategory = $('#cashier-category-filter')?.value || 'Normal Food';
    const pending = state.orders.filter(order => {
      if (order.status !== 'Pending') return false;
      order.completedCategories = Array.isArray(order.completedCategories) ? order.completedCategories : [];
      return getOrderCategories(order).includes(selectedCategory)
        && !order.completedCategories.includes(selectedCategory);
    }).sort((a, b) => a.createdAt - b.createdAt);
    const completed = state.orders.filter(order =>
      order.status === 'Completed' && getOrderCategories(order).includes(selectedCategory)
    ).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));

    const pendingEl = $('#pending-orders-list');
    if (pending.length === 0) {
      pendingEl.innerHTML = `<div class="empty-state glass"><span class="empty-icon">✅</span><h3>No pending ${selectedCategory} orders</h3><p>This counter is all caught up.</p></div>`;
    } else {
      pendingEl.innerHTML = pending.map(order => {
        const categoryItems = order.items.filter(item => getItemCategory(item) === selectedCategory);
        const categoryTotal = categoryItems.reduce((sum, item) => sum + item.price * item.qty, 0);
        return `
          <div class="order-card">
            <div class="order-card-header">
              <div>
                <div class="order-ref">${order.id}</div>
                <div class="order-date">${formatDate(order.createdAt)} · ${order.studentName}</div>
              </div>
              <span class="status-badge Pending">Pending</span>
            </div>
            <p class="cashier-category-label">${selectedCategory} counter items</p>
            <div class="order-items-preview">
              ${categoryItems.map(item => `${item.emoji} ${item.name} ×${item.qty}`).join('<br>')}
            </div>
            <div class="order-total">Counter subtotal: ${formatTZS(categoryTotal)}</div>
            <div class="order-actions">
              <button class="btn-primary btn-sm" data-complete-order="${order.id}" data-complete-category="${selectedCategory}">Confirm ${selectedCategory} collection</button>
            </div>
          </div>
        `;
      }).join('');
    }

    const completedEl = $('#completed-orders-list');
    if (completed.length === 0) {
      completedEl.innerHTML = `<div class="empty-state glass"><p>No completed ${selectedCategory} orders yet.</p></div>`;
    } else {
      completedEl.innerHTML = completed.map(order => {
        const categoryItems = order.items.filter(item => getItemCategory(item) === selectedCategory);
        const categoryTotal = categoryItems.reduce((sum, item) => sum + item.price * item.qty, 0);
        return `
          <div class="order-card">
            <div class="order-card-header">
              <div>
                <div class="order-ref">${order.id}</div>
                <div class="order-date">${formatDate(order.completedAt || order.createdAt)} · ${order.studentName}</div>
              </div>
              <span class="status-badge Completed">Completed</span>
            </div>
            <p class="cashier-category-label">${selectedCategory} counter items</p>
            <div class="order-items-preview">
              ${categoryItems.map(item => `${item.emoji} ${item.name} ×${item.qty}`).join('<br>')}
            </div>
            <div class="order-total">Counter subtotal: ${formatTZS(categoryTotal)}</div>
          </div>
        `;
      }).join('');
    }
  }

  function completeOrder(orderId, category) {
    const order = state.orders.find(item => item.id === orderId);
    if (!order || order.status !== 'Pending') return;

    const categories = getOrderCategories(order);
    if (!categories.includes(category)) return;

    order.completedCategories = Array.isArray(order.completedCategories) ? order.completedCategories : [];
    if (order.completedCategories.includes(category)) return;

    order.completedCategories.push(category);
    const allCountersConfirmed = categories.every(itemCategory =>
      order.completedCategories.includes(itemCategory)
    );

    if (allCountersConfirmed) {
      order.status = 'Completed';
      order.completedAt = Date.now();
    }

    saveState();
    renderCashier();

    if (allCountersConfirmed) {
      toast(`All counter groups confirmed. Order ${orderId} is Completed.`, 'success');
    } else {
      const remaining = categories.filter(itemCategory =>
        !order.completedCategories.includes(itemCategory)
      );
      toast(`${category} collection confirmed. Awaiting: ${remaining.join(', ')}.`, 'success');
    }
  }

  // -------------------- MANAGER --------------------
  function showManagerView(viewId) {
    $$('#manager-dashboard .view').forEach(v => v.classList.remove('active'));
    const view = document.getElementById(viewId);
    if (view) view.classList.add('active');
    $$('#manager-dashboard .nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.view === viewId);
    });
    const titles = {
      'manager-overview': 'Management Overview',
      'manager-sales': 'Sales & Revenue',
      'manager-items': 'Popular Items',
    };
    $('#manager-view-title').textContent = titles[viewId] || 'Overview';
  }

  function getFilteredOrders() {
    const filter = $('#manager-date-filter')?.value || 'all';
    const now = Date.now();
    return state.orders.filter(o => {
      if (filter === 'today') {
        const start = new Date(); start.setHours(0, 0, 0, 0);
        return o.createdAt >= start.getTime();
      }
      if (filter === 'week') {
        return o.createdAt >= now - 7 * 86400000;
      }
      return true;
    });
  }

  function exportManagerReport() {
    const orders = getFilteredOrders();
    if (orders.length === 0) {
      toast('There are no orders in the selected period to export.', 'info');
      return;
    }

    const columns = ['Order ID', 'Student', 'Order Date', 'Completed Date', 'Status', 'Items', 'Total (TZS)'];
    const escapeCsv = value => {
      const text = String(value ?? '');
      return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    };
    const rows = orders.map(order => [
      order.id,
      order.studentName,
      formatDate(order.createdAt),
      order.completedAt ? formatDate(order.completedAt) : '',
      order.status,
      order.items.map(item => `${item.name} x${item.qty}`).join('; '),
      order.total
    ]);
    const csv = [columns, ...rows].map(row => row.map(escapeCsv).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `campusmeal-orders-${date}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast(`Exported ${orders.length} order record(s) to CSV.`, 'success');
  }

  function renderManager() {
    const orders = getFilteredOrders();
    const completed = orders.filter(o => o.status === 'Completed');
    const pending = orders.filter(o => o.status === 'Pending');
    const totalSales = completed.reduce((s, o) => s + o.total, 0);

    $('#mgr-total-sales').textContent = formatTZS(totalSales);
    $('#mgr-total-orders').textContent = orders.length;
    $('#mgr-completed').textContent = completed.length;
    $('#mgr-pending').textContent = pending.length;

    // Category performance
    const catSales = {};
    completed.forEach(o => {
      o.items.forEach(i => {
        const food = FOOD_ITEMS.find(f => f.id === i.id);
        const cat = food ? food.category : 'Other';
        catSales[cat] = (catSales[cat] || 0) + i.price * i.qty;
      });
    });
    const maxCat = Math.max(...Object.values(catSales), 1);
    const chartEl = $('#category-chart');
    const cats = Object.keys(catSales).length ? Object.entries(catSales) : [['No data', 0]];
    chartEl.innerHTML = cats
      .sort((a, b) => b[1] - a[1])
      .map(([cat, val]) => `
        <div class="bar-row">
          <span class="bar-label">${cat}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${(val / maxCat) * 100}%"></div></div>
          <span class="bar-value">${formatTZS(val)}</span>
        </div>
      `).join('');

    // Daily completed sales for the last seven calendar days.
    const dailySales = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let offset = 6; offset >= 0; offset--) {
      const day = new Date(today);
      day.setDate(today.getDate() - offset);
      const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
      const amount = completed.reduce((sum, order) => {
        const completedDate = new Date(order.completedAt || order.createdAt);
        const orderKey = `${completedDate.getFullYear()}-${String(completedDate.getMonth() + 1).padStart(2, '0')}-${String(completedDate.getDate()).padStart(2, '0')}`;
        return sum + (orderKey === key ? order.total : 0);
      }, 0);
      dailySales.push({
        label: day.toLocaleDateString('en-TZ', { weekday: 'short' }),
        amount
      });
    }

    const dailyChartEl = $('#daily-sales-chart');
    const maxDailySales = Math.max(...dailySales.map(day => day.amount), 1);
    dailyChartEl.innerHTML = dailySales.some(day => day.amount > 0)
      ? dailySales.map(day => `
        <div class="bar-row daily-sales-row">
          <span class="bar-label">${day.label}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${(day.amount / maxDailySales) * 100}%"></div></div>
          <span class="bar-value">${formatTZS(day.amount)}</span>
        </div>
      `).join('')
      : '<p class="chart-empty">No completed sales recorded in the last seven days.</p>';

    // Recent transactions
    const recent = completed.slice().sort((a, b) => (b.completedAt || b.createdAt) - (a.completedAt || a.createdAt)).slice(0, 8);
    const txEl = $('#recent-tx');
    if (recent.length === 0) {
      txEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.85rem;">No completed transactions yet.</p>';
    } else {
      txEl.innerHTML = recent.map(o => `
        <div class="tx-item">
          <div>
            <strong>${o.id}</strong>
            <div class="tx-meta">${o.studentName} · ${formatDate(o.completedAt || o.createdAt)}</div>
          </div>
          <span class="tx-amount">${formatTZS(o.total)}</span>
        </div>
      `).join('');
    }

    // Revenue summary
    $('#revenue-summary').innerHTML = `
      <div class="revenue-item"><span>Completed Revenue</span><strong>${formatTZS(totalSales)}</strong></div>
      <div class="revenue-item"><span>Pending Value</span><strong>${formatTZS(pending.reduce((s, o) => s + o.total, 0))}</strong></div>
      <div class="revenue-item"><span>Avg. Order Value</span><strong>${formatTZS(completed.length ? Math.round(totalSales / completed.length) : 0)}</strong></div>
      <div class="revenue-item"><span>Orders in Period</span><strong>${orders.length}</strong></div>
    `;

    // Popular items
    const itemCounts = {};
    completed.forEach(o => {
      o.items.forEach(i => {
        if (!itemCounts[i.id]) itemCounts[i.id] = { name: i.name, emoji: i.emoji, qty: 0, revenue: 0 };
        itemCounts[i.id].qty += i.qty;
        itemCounts[i.id].revenue += i.price * i.qty;
      });
    });
    const popular = Object.values(itemCounts).sort((a, b) => b.qty - a.qty).slice(0, 8);
    const popEl = $('#popular-items');
    if (popular.length === 0) {
      popEl.innerHTML = '<p style="color:var(--text-muted);">No sales data yet. Complete some orders to see popular items.</p>';
    } else {
      popEl.innerHTML = popular.map((item, idx) => `
        <div class="popular-item">
          <div class="popular-rank">${idx + 1}</div>
          <div class="popular-info">
            <strong>${item.emoji} ${item.name}</strong>
            <small>${formatTZS(item.revenue)} revenue</small>
          </div>
          <span class="popular-qty">${item.qty} sold</span>
        </div>
      `).join('');
    }
  }

  // -------------------- ADMIN --------------------
  let adminUsersCache = [];
  function showAdminView(viewId) {
    $$('#admin-dashboard .view').forEach(v => v.classList.remove('active'));
    const view = document.getElementById(viewId); if (view) view.classList.add('active');
    $$('#admin-dashboard .nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === viewId));
    const titles = { 'admin-users':'User Management', 'admin-roles':'Roles & Permissions', 'admin-audit':'Security Audit Log' };
    $('#admin-view-title').textContent = titles[viewId] || 'Administration';
    if (viewId === 'admin-audit') renderAdminAudit();
  }
  async function adminApi(url, options = {}) {
    const response = await fetch(url,{credentials:'same-origin',...options,headers:{...(options.body?{'Content-Type':'application/json'}:{}),...(options.headers||{})}});
    const result = await response.json().catch(()=>({}));
    if (!response.ok) throw new Error(result.message || 'Administrator request failed.');
    return result;
  }
  function renderAdminUsers() {
    const query = ($('#admin-user-search')?.value || '').trim().toLowerCase();
    const roleFilter = $('#admin-role-filter')?.value || 'all';
    const statusFilter = $('#admin-status-filter')?.value || 'all';
    const filtered = adminUsersCache.filter(user => (!query || [user.name,user.email,user.role].some(value=>String(value||'').toLowerCase().includes(query))) && (roleFilter==='all'||user.role===roleFilter) && (statusFilter==='all'||user.status===statusFilter));
    const tbody = $('#users-table tbody');
    if (!filtered.length) { tbody.innerHTML='<tr><td colspan="5" class="admin-empty">No accounts match these filters.</td></tr>'; return; }
    const roleOptions = role => ['Student','Cashier','Manager','UniversityAdmin'].map(value=>'<option value="'+value+'" '+(role===value?'selected':'')+'>'+(value==='UniversityAdmin'?'University Admin':value)+'</option>').join('');
    const statusOptions = status => ['Active','Pending','Suspended','Locked'].map(value=>'<option value="'+value+'" '+(status===value?'selected':'')+'>'+value+'</option>').join('');
    tbody.innerHTML = filtered.map(user => {
      const protectedAccount = user.isSuperAdmin || user.id === window.campusMealCurrentUserId;
      const accountName = escapeReviewText(user.name || user.email);
      return '<tr><td><strong>'+accountName+'</strong><small class="admin-email">'+escapeReviewText(user.email)+'</small></td>' +
        '<td>'+(protectedAccount?'<span class="admin-static-value">'+escapeReviewText(user.role)+(user.isSuperAdmin?' · Protected':' · Your account')+'</span>':'<select class="admin-inline-select" data-role-for="'+user.id+'" aria-label="Role for '+accountName+'">'+roleOptions(user.role)+'</select>')+'</td>' +
        '<td>'+(protectedAccount?'<span class="status-pill '+user.status.toLowerCase()+'">'+escapeReviewText(user.status)+'</span>':'<select class="admin-inline-select" data-status-for="'+user.id+'" aria-label="Status for '+accountName+'">'+statusOptions(user.status)+'</select>')+'</td>' +
        '<td><small class="admin-date">'+(user.createdAt?escapeReviewText(new Date(user.createdAt).toLocaleDateString('en-TZ')):'—')+'</small></td>' +
        '<td>'+(protectedAccount?'<span class="admin-protected">Protected</span>':'<button class="btn-secondary btn-sm" type="button" data-save-user="'+user.id+'">Save changes</button>')+'</td></tr>';
    }).join('');
  }
  async function renderAdmin() {
    try {
      const result = await adminApi('/api/admin/users'); adminUsersCache = result.users || [];
      const roles = [
        {key:'Student',icon:'🎓',name:'Student',desc:'Manage food budgets, browse the cafeteria menu, place orders and review meal history.'},
        {key:'Cashier',icon:'🧾',name:'Cashier',desc:'Process incoming cafeteria orders and confirm collection.'},
        {key:'Manager',icon:'📊',name:'Manager',desc:'Monitor cafeteria operations, sales, inventory and performance.'},
        {key:'UniversityAdmin',icon:'🛡️',name:'University Administrator',desc:'System-wide authority over accounts, roles, operations, finances, reporting and configuration.'}
      ];
      const counts = Object.fromEntries(roles.map(role=>[role.key,adminUsersCache.filter(user=>user.role===role.key).length]));
      $('#admin-students').textContent=counts.Student; $('#admin-cashiers').textContent=counts.Cashier; $('#admin-managers').textContent=counts.Manager; $('#admin-admins').textContent=counts.UniversityAdmin;
      renderAdminUsers();
      $('#roles-overview').innerHTML=roles.map(role=>'<div class="role-overview-card"><h4>'+role.icon+' '+role.name+'</h4><p>'+role.desc+'</p><div class="count">'+counts[role.key]+'</div></div>').join('');
    } catch(error) { toast(error.message,'error'); }
  }
  async function createAdminUser(event) {
    event.preventDefault(); const form=event.currentTarget; const submit=form.querySelector('[type="submit"]'); submit.disabled=true;
    try {
      await adminApi('/api/admin/users',{method:'POST',body:JSON.stringify({name:$('#new-user-name').value.trim(),email:$('#new-user-email').value.trim(),role:$('#new-user-role').value,status:$('#new-user-status').value})});
      form.reset(); $('#new-user-status').value='Active'; toast('Account created successfully.','success'); await renderAdmin();
    } catch(error) { toast(error.message,'error'); } finally { submit.disabled=false; }
  }
  async function saveAdminUser(userId) {
    const role=document.querySelector('[data-role-for="'+userId+'"]')?.value; const status=document.querySelector('[data-status-for="'+userId+'"]')?.value;
    if (!role||!status) return; if (!window.confirm('Apply this role and account-status change?')) return;
    try { await adminApi('/api/admin/users/'+encodeURIComponent(userId),{method:'PUT',body:JSON.stringify({role,status})}); toast('Account permissions updated.','success'); await renderAdmin(); }
    catch(error) { toast(error.message,'error'); }
  }
  async function renderAdminAudit() {
    const body=$('#admin-audit-table tbody'); if(!body)return; body.innerHTML='<tr><td colspan="4">Loading audit history…</td></tr>';
    try {
      const result=await adminApi('/api/admin/audit-log');
      body.innerHTML=result.entries.length?result.entries.map(entry=>'<tr><td>'+escapeReviewText(new Date(entry.createdAt).toLocaleString('en-TZ'))+'</td><td>'+escapeReviewText(entry.actorName||entry.actorEmail)+'</td><td>'+escapeReviewText(entry.action.replaceAll('_',' '))+'</td><td>'+escapeReviewText(entry.targetName||entry.targetEmail||'—')+'<small class="admin-email">'+escapeReviewText(JSON.stringify(entry.details))+'</small></td></tr>').join(''):'<tr><td colspan="4" class="admin-empty">No administrative actions recorded yet.</td></tr>';
    } catch(error) { body.innerHTML='<tr><td colspan="4">'+escapeReviewText(error.message)+'</td></tr>'; }
  }
  // -------------------- EVENT BINDING --------------------
  function bindEvents() {
    document.querySelectorAll('[data-theme-choice]').forEach(button => {
      button.addEventListener('click', () => setThemePreference(button.dataset.themeChoice));
    });
    // Logout buttons
    ['logout-student', 'logout-cashier', 'logout-manager', 'logout-admin'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', logout);
    });

    // Student nav
    $$('#student-dashboard .nav-item').forEach(item => {
      item.addEventListener('click', () => {
        showStudentView(item.dataset.view);
        if (item.dataset.view === 'student-home') renderHomeStats();
        if (item.dataset.view === 'student-menu') renderMenu();
        if (item.dataset.view === 'student-cart') renderCart();
        if (item.dataset.view === 'student-orders') renderStudentOrders();
        if (item.dataset.view === 'student-reviews') renderReviews();
        if (item.dataset.view === 'student-wallet') updateWalletDisplays();
        if (item.dataset.view === 'student-budget') loadStudentBudget();
      });
    });

    // Quick action / goto buttons
    document.body.addEventListener('click', (e) => {
      const goto = e.target.closest('[data-goto]');
      if (goto) {
        showStudentView(goto.dataset.goto);
        if (goto.dataset.goto === 'student-menu') renderMenu();
        if (goto.dataset.goto === 'student-cart') renderCart();
        if (goto.dataset.goto === 'student-orders') renderStudentOrders();
        if (goto.dataset.goto === 'student-reviews') renderReviews();
      }

      // Review star selection
      const ratingButton = e.target.closest('[data-rating]');
      if (ratingButton) {
        state.reviewRating = Number(ratingButton.dataset.rating);
        renderReviews();
      }

      // Add to cart
      const addBtn = e.target.closest('[data-add]');
      if (addBtn) addToCart(addBtn.dataset.add);

      // Qty controls
      const plus = e.target.closest('[data-qty-plus]');
      if (plus) changeQty(plus.dataset.qtyPlus, 1);
      const minus = e.target.closest('[data-qty-minus]');
      if (minus) changeQty(minus.dataset.qtyMinus, -1);

      // Remove
      const remove = e.target.closest('[data-remove]');
      if (remove) removeFromCart(remove.dataset.remove);

      // Confirm this cashier's category group
      const complete = e.target.closest('[data-complete-order]');
      if (complete) completeOrder(complete.dataset.completeOrder, complete.dataset.completeCategory);

      // Category tabs
      const cat = e.target.closest('.cat-tab');
      if (cat) {
        state.activeCategory = cat.dataset.cat;
        renderMenu();
      }

      // Order filter
      const filterBtn = e.target.closest('.filter-btn');
      if (filterBtn) {
        $$('.filter-btn').forEach(b => b.classList.remove('active'));
        filterBtn.classList.add('active');
        state.orderFilter = filterBtn.dataset.filter;
        renderStudentOrders();
      }
    });

    // Checkout
    $('#checkout-btn')?.addEventListener('click', checkout);

    bindBudgetForms();

    // Student food reviews
    $('#review-form')?.addEventListener('submit', submitReview);

    // Wallet visibility
    $('#toggle-wallet-visibility')?.addEventListener('click', () => {
      state.walletVisible = !state.walletVisible;
      saveState();
      updateWalletDisplays();
    });
    $('#toggle-wallet-page')?.addEventListener('click', () => {
      state.walletVisible = !state.walletVisible;
      saveState();
      updateWalletDisplays();
    });

    // Cashier nav and assigned category
    $('#cashier-dashboard .nav-item').forEach(item => {
      item.addEventListener('click', () => {
        showCashierView(item.dataset.view);
        renderCashier();
      });
    });
    $('#cashier-category-filter')?.addEventListener('change', renderCashier);

    // Manager nav
    $$('#manager-dashboard .nav-item').forEach(item => {
      item.addEventListener('click', () => {
        showManagerView(item.dataset.view);
        renderManager();
      });
    });
    $('#manager-date-filter')?.addEventListener('change', renderManager);
    $('#export-manager-report')?.addEventListener('click', exportManagerReport);

    // Admin navigation and account controls
    $('#admin-dashboard .nav-item').forEach(item => {
      item.addEventListener('click', () => { showAdminView(item.dataset.view); if(item.dataset.view!=='admin-audit') renderAdmin(); });
    });
    $('#admin-create-user-form')?.addEventListener('submit', createAdminUser);
    $('#admin-user-search')?.addEventListener('input', renderAdminUsers);
    $('#admin-role-filter')?.addEventListener('change', renderAdminUsers);
    $('#admin-status-filter')?.addEventListener('change', renderAdminUsers);
    $('#users-table tbody')?.addEventListener('click', event => { const button=event.target.closest('[data-save-user]'); if(button) saveAdminUser(button.dataset.saveUser); });

    // Receipt modal
    $('#close-receipt')?.addEventListener('click', () => {
      $('#receipt-modal').classList.add('hidden');
    });
    $('#download-receipt')?.addEventListener('click', downloadReceipt);
    $('#share-receipt')?.addEventListener('click', shareReceipt);
    $('#receipt-modal .modal-backdrop')?.addEventListener('click', () => {
      $('#receipt-modal').classList.add('hidden');
    });

    // Order detail modal close
    $$('.close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.closest('.modal').classList.add('hidden');
      });
    });
    $('#order-modal .modal-backdrop')?.addEventListener('click', () => {
      $('#order-modal').classList.add('hidden');
    });
  }

  // -------------------- INIT --------------------
  function init() {
    loadThemePreference();
    loadState();
    bindEvents();
    updateCartBadge();
    showScreen('login-screen');
    restoreAuthenticatedSession();
    if (window.google?.accounts?.id) window.initializeGoogleSignIn();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
