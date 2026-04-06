# Finova — Finance Dashboard

A full-stack personal finance dashboard built with **React + Node.js + MongoDB**.
Track transactions, visualise spending patterns, and manage data with role-based access control.

---

## Tech Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 19, Vite 5, MUI v7, Chart.js, React Router v7 |
| Backend  | Node.js, Express 4, MongoDB, Mongoose, JWT (httpOnly cookie) |
| Language | JavaScript — no TypeScript anywhere |
| Fonts    | Outfit (headings) + Plus Jakarta Sans (body) |

---

## Project Structure

```
finance-dashboard/
├── client/
│   └── src/
│       ├── components/
│       │   ├── cards/        StatCard, RecentTransactionCard
│       │   ├── charts/       OverviewChart (line), CategoryDonut (doughnut)
│       │   ├── modals/       TransactionModal (add/edit)
│       │   ├── Layout.jsx
│       │   ├── Navbar.jsx    Role switcher, theme toggle, page title, search
│       │   └── Sidebar.jsx   Navigation with active state, user info, logout
│       ├── context/
│       │   ├── AppContext.jsx  user, role, theme, toast — global state
│       │   └── theme.js        MUI dark/light theme factory
│       ├── pages/
│       │   ├── LoginPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── TransactionsPage.jsx
│       │   └── InsightsPage.jsx
│       └── utils/
│           ├── axios.js    Axios instance (no redirect interceptor)
│           ├── export.js   CSV + JSON export helpers
│           └── format.js   Currency, date, category colour map
│
└── server/
    ├── config/database.js      MongoDB + auto-seed (40+ transactions)
    ├── controllers/
    │   ├── authController.js
    │   └── dashboardController.js
    ├── middleware/
    │   ├── auth.js             protect + requireRole
    │   └── errorHandlers.js
    ├── models/  User.js, Transaction.js
    ├── routes/  authRoutes.js, dashboardRoutes.js, index.js
    └── server.js
```

---

## Quick Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB running locally **or** a MongoDB Atlas URI

### 1 — Server

```bash
cd server
npm install
cp .env.example .env
# Edit .env — set MONGODB_URI and a strong JWT_SECRET
npm run dev
```

Server starts on `http://localhost:3000`.
On first run, **40+ realistic transactions** (Jan–Mar 2026) are auto-seeded.

### 2 — Client

```bash
cd client
npm install
npm run dev
```

Client starts on `http://localhost:5173`.
Vite proxies `/api → http://localhost:3000` — no CORS config needed.

### First Login
1. Open `http://localhost:5173`
2. Go to **Register** tab → create account, choose **Admin** role
3. Sign in with your credentials
4. Switch roles anytime via the top-right **Viewer / Admin** dropdown

---

## Features

### Dashboard
- 4 summary cards — Net Balance, Total Income, Total Expense, Savings Rate (with %)
- **Line chart** — Monthly Cash Flow (Income vs Expense), toggle between Both / Income / Expense
- **Doughnut chart** — Spending breakdown by category
- **Top Spending Categories** — ranked bar list with animated progress bars
- **Recent Transactions** — latest 6 with live indicator

### Transactions
- Paginated table (10/page) — sort by Date or Amount (click column header)
- **Collapsible filter panel** — search, category, status, date range
- Debounced search — 320ms delay
- Per-row: name, date, category chip, amount (green/red), status chip
- **Export** — CSV or JSON (full dataset)
- **Admin only** — Add, Edit, Delete with modal form + toast feedback

### Insights
- **6 KPI tiles** — Top Spending Category, Savings Rate, MoM Expense change, Net Savings, Most Active Month, Avg Monthly Income
- **Bar chart** — Month-on-month income & expense comparison
- **Full Category Breakdown** — all categories ranked with progress bars and %
- **Pending Transactions** — revenue vs expense pending totals

### Role-Based UI
Switch via Navbar dropdown — no page reload required.

| Feature           | Admin | Viewer |
|-------------------|:-----:|:------:|
| View all pages    | ✅   | ✅    |
| Add transaction   | ✅   | ❌    |
| Edit transaction  | ✅   | ❌    |
| Delete transaction| ✅   | ❌    |
| Export data       | ✅   | ✅    |

Role is enforced at **both layers**:
- Frontend hides Add/Edit/Delete buttons
- Backend `requireRole('admin')` returns 403 independently

### UX Extras
- ✅ Dark / Light mode — toggle persisted in `localStorage`
- ✅ Role preference — persisted in `localStorage`
- ✅ Staggered entrance animations on all pages
- ✅ Row entrance animation on transactions table
- ✅ Hover glow effect on stat cards
- ✅ Global toast notifications (success/error/info)
- ✅ Empty states — zero-data screens with emoji + message
- ✅ Loading skeletons — all async data has skeleton placeholders
- ✅ Live indicator on Recent Transactions
- ✅ Collapsible filter panel — clean UI until needed

---

## API Reference

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register (name, email, password, role) |
| POST | `/api/auth/login`    | Login → sets httpOnly cookie |
| POST | `/api/auth/logout`   | Clear cookie |
| GET  | `/api/auth/me`       | Returns current user |

### Dashboard (all require auth cookie)
| Method | Route | Role | Description |
|--------|-------|------|-------------|
| GET | `/api/dashboard/stats`              | Any   | Balance, revenue, expenses, savings |
| GET | `/api/dashboard/monthly-stats`      | Any   | 12-month income/expense data |
| GET | `/api/dashboard/recent-transactions`| Any   | Latest 6 |
| GET | `/api/dashboard/transactions`       | Any   | Paginated, filtered, sorted |
| GET | `/api/dashboard/insights`           | Any   | Category, monthly, pending data |
| POST | `/api/dashboard/transactions`      | Admin | Create |
| PUT  | `/api/dashboard/transactions/:id`  | Admin | Update |
| DELETE | `/api/dashboard/transactions/:id`| Admin | Delete |

**Transaction query params:**
`search`, `category`, `status`, `from`, `to`, `sortBy`, `order`, `page`, `limit`

---

## State Management Approach

All global state lives in **`AppContext`** (React Context):
- `user` — authenticated user object
- `role` — active role (`admin` | `viewer`) — independently switchable
- `theme` — `dark` | `light` — toggled and persisted
- `toast` — global notification state
- `isAdmin` — derived boolean, used everywhere

API calls use a **centralised Axios instance** (`/api` base, `withCredentials: true`).
The interceptor does **not** redirect on 401 — `ProtectedRoute` handles that via React Router, avoiding the reload loop.

---

## Design Decisions

1. **No TS on either side** — pure JavaScript as requested
2. **httpOnly cookie auth** — JWT never touches `localStorage`, safe from XSS
3. **Flat controller pattern** — no `res.locals` chaining; each handler is self-contained
4. **Compound MongoDB indexes** — `{status, category, date}` for query performance
5. **Role enforced at two layers** — UI + API independently, not just one
6. **Vite proxy** — eliminates CORS entirely in dev; client never makes cross-origin requests
