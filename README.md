# CampusMeal – University Food Ordering & Digital Wallet Management System

**Demonstration Prototype** for an academic assignment.

**Tagline:** Your campus. Your food. Your wallet.

---

## How to Run Locally

1. Download or copy the entire `CampusMeal` folder.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
   - Double-click the file, or
   - Right-click → Open with → your browser, or
   - Use a simple local server if preferred:
     ```bash
     # Python 3
     python -m http.server 8080
     # then visit http://localhost:8080
     ```
3. No installation, no backend, no database, and no API keys are required.
4. Demo data is stored in the browser’s **localStorage** and survives page refreshes.

---

## Implemented Features

### Role Selection (Demo Login)
- Four demonstration roles: **Student**, **Cashier**, **Manager**, **University Administrator**
- One-click role switching – no real authentication

### Student Dashboard
- Welcome banner and quick stats (wallet, pending, completed)
- Food menu with categories: Normal Food, Ugali, Chips, Bites, VIP
- Realistic Tanzanian food items priced in **TZS**
- Add to cart, update quantities, remove items
- Live cart total and wallet balance check
- Simulated wallet checkout (blocked if balance insufficient)
- Professional receipt popup after successful checkout
- Share Receipt / Download Receipt / Finish
- Order history with Pending / Completed filter
- Show / hide wallet balance
- All data persisted via localStorage

### Cashier Dashboard
- Incoming **Pending** orders with customer name and items
- One-click **Confirm Completed**
- Completed orders list
- Only two statuses used: Pending and Completed

### Manager Dashboard
- Total sales, total orders, completed, pending
- Sales by category (bar chart)
- Recent transactions
- Revenue summary
- Popular food items ranking
- Date filter (All Time / Today / This Week)
- Figures update when demo orders are created or completed

### University Administrator Dashboard
- User overview counts (Students, Cashiers, Managers, Admins)
- Demo accounts table
- Role descriptions and counts

### Quality & UX
- Dark neon glassmorphism design (cyan, purple, green accents)
- Fully responsive (desktop + mobile)
- Toast notifications for success / error / info
- Empty states
- No console errors under normal use
- Smooth view transitions

---

## Lecturer Demonstration Guide (Suggested 5–7 minutes)

1. **Start** – Open `index.html`. Point out the role-selection screen and the “Demonstration Prototype” badge.
2. **Student** – Select Student.
   - Show wallet balance and hide/show toggle.
   - Browse menu, switch categories, add several items to cart.
   - Open Cart, change quantities, attempt checkout.
   - Complete checkout → show receipt popup → Download / Share / Finish.
   - Open My Orders and filter by status.
3. **Cashier** – Switch Role → Cashier.
   - Show Pending orders (including the one just placed).
   - Click **Confirm Completed** on an order.
   - Switch to Completed tab.
4. **Manager** – Switch Role → Manager.
   - Point out live totals and that they reflect the demo transactions.
   - Show category chart, recent transactions, popular items.
   - Change date filter.
5. **Administrator** – Switch Role → Administrator.
   - Show user counts and demo accounts table.
   - Briefly open Roles view.
6. **Refresh** – Refresh the page and note that wallet balance, cart (if any), and orders persist (localStorage).

---

## Limitations of This Simulated Prototype

- **No real payments** – Wallet transactions are simulated. No money is transferred.
- **No real users** – All names, accounts, and orders are fictional sample data.
- **No backend / database** – Everything runs in the browser with localStorage.
- **No authentication** – Role selection is for demonstration convenience only.
- **Single demo student** – The Student role uses one fixed demo account (Juma Said).
- **Images** – Food items use emoji placeholders instead of real photos.
- **Sharing** – “Share Receipt” uses the Web Share API when available; otherwise falls back to clipboard.
- **Not production-ready** – This is an academic classroom demonstration only.

---

## Project Structure

```
CampusMeal/
├── index.html      # Main structure & all screens
├── styles.css      # Dark neon glassmorphism styles
├── app.js          # Application logic, data & interactions
├── assets/         # (reserved for optional future assets)
└── README.md       # This file
```

---

## Technology

- HTML5
- CSS3 (custom properties, flexbox, grid, glassmorphism)
- Vanilla JavaScript (ES6+)
- Browser localStorage

No frameworks, no build tools, no external paid services.

---

**CampusMeal** · Academic demonstration prototype · Sample data only
