# 📚 Library Management System BD

A complete, full-stack **Library Management System** built for Bangladeshi libraries — catalogue Bangla and English books, register members, issue and return books, and track overdue fines in **BDT (৳)**.

It runs with **zero external dependencies**: the backend is a layered Node.js app on the built-in `http` server with JSON-file persistence, and the frontend is a vanilla ES-module single-page app served by the same server. No `npm install`, no build step — just Node.js 18+.

## ✨ Features

- **🔐 Librarian login** — seeded admin account, signed expiring token kept in `localStorage`, protected API routes
- **🏠 Dashboard** — stat cards (titles, copies, members, active/overdue loans, fines collected), CSS bar charts for issues in the last 7 days and copies by category, overdue list and recent activity
- **📚 Books catalogue** — search by title/author/ISBN, filter by category and availability, add/edit/delete with validation and duplicate-ISBN protection, live available-copy counts
- **👥 Members register** — search, register/edit/delete members, per-member active loans and fines-paid summary, active/inactive membership
- **🔄 Issue / return workflow** — issue only when a copy is available, per-member loan limit, no duplicate loans, configurable loan period, return with automatic overdue-fine calculation and a confirmation showing the fine to collect
- **💰 Fines in BDT** — configurable fine per overdue day (default ৳10/day), accrued fines shown live on overdue loans
- **🎨 Modern UI** — sidebar layout, dark/light theme toggle (persisted), responsive down to phones, loading / empty / error states, modal forms and toast notifications
- **🇧🇩 Bangladeshi seed data** — Bangla classics (পথের পাঁচালী, হাজার বছর ধরে, লালসালু, হিমু…), local members and realistic loan history created on first run

## 🖼️ Screenshots

> Screenshots coming soon — run the app locally (below) to see the dashboard, books catalogue, members register and circulation desk. Contributions of screenshots are welcome.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js 18+ built-in `http` server — **zero dependencies** |
| Persistence | JSON file (`backend/data/db.json`), seeded on first run, atomic writes |
| Auth | Username/password + HMAC-signed expiring token |
| Frontend | Vanilla JavaScript ES modules, hash routing, CSS variables |
| Tests | Built-in `node:test` runner |

## 📁 Folder Structure

```
library-management-system-bd/
├── frontend/
│   ├── index.html
│   └── src/
│       ├── main.js              # SPA entry + hash router + auth guard
│       ├── components/          # layout (sidebar/topbar), modal, toast, chart
│       ├── pages/               # login, dashboard, books, members, loans
│       ├── services/            # API client + session handling
│       ├── utils/               # formatting (BDT/dates), DOM helpers
│       └── styles/              # design system, light/dark themes
├── backend/
│   ├── package.json
│   ├── tests/                   # node:test suites (fines, issue/return)
│   └── src/
│       ├── server.js            # entry point
│       ├── app.js               # HTTP app: API routing + static frontend
│       ├── config/              # config + seed data
│       ├── routes/              # route table + matcher
│       ├── controllers/         # auth, books, members, loans, dashboard
│       ├── services/            # auth, fines, circulation logic
│       ├── models/              # JSON store, book/member validation
│       ├── middleware/          # auth guard, body parser, error handler
│       └── utils/               # http helpers, dates, validation
├── .env.example
├── LICENSE
└── README.md
```

## 🚀 How to Run

Requires **Node.js 18 or newer**. No installation step is needed.

```bash
git clone https://github.com/rayhanappdev/library-management-system-bd.git
cd library-management-system-bd
npm start
# or directly:
node backend/src/server.js
```

Then open **http://localhost:3000** and sign in with the seeded librarian account:

| Username | Password |
|---|---|
| `admin` | `admin123` |

On first run the backend creates `backend/data/db.json` from the seed data (12 books, 8 members, sample loans). Delete that file to reset the demo.

### Configuration

Copy `.env.example` values into your environment to override defaults:

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | Server port |
| `AUTH_SECRET` | dev placeholder | Secret used to sign login tokens — change in production |
| `FINE_PER_DAY_BDT` | `10` | Overdue fine per day, in taka |
| `LOAN_DAYS` | `14` | Default loan period in days |
| `MAX_BOOKS_PER_MEMBER` | `3` | Maximum simultaneous loans per member |

### Tests

```bash
npm test
```

Runs the `node:test` suites covering fine calculation and the issue/return rules (availability, member limit, duplicates, late-return fines).

## 🔌 API Reference

All responses use the envelope `{ "ok": true, "data": … }` or `{ "ok": false, "error": "…" }`. Every endpoint except health and login needs `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check (public) |
| `POST` | `/api/auth/login` | Log in, returns `{ token, user }` (public) |
| `GET` | `/api/auth/me` | Current user from token |
| `GET` | `/api/dashboard` | Totals, category counts, issues by day, overdue + recent loans |
| `GET` | `/api/books?search=&category=&availability=` | List/search/filter books |
| `POST` | `/api/books` | Add a book |
| `GET` | `/api/books/:id` | One book with availability |
| `PUT` | `/api/books/:id` | Update a book |
| `DELETE` | `/api/books/:id` | Delete a book (blocked while on loan) |
| `GET` | `/api/members?search=` | List/search members |
| `POST` | `/api/members` | Register a member |
| `GET` | `/api/members/:id` | One member with loan summary |
| `PUT` | `/api/members/:id` | Update a member |
| `DELETE` | `/api/members/:id` | Delete a member (blocked with active loans) |
| `GET` | `/api/loans?status=active\|returned` | List loans with live fine info |
| `POST` | `/api/loans/issue` | Issue `{ bookId, memberId, loanDays }` |
| `POST` | `/api/loans/:id/return` | Return a book; response includes `overdueDays` and `fineBdt` |

## 🧭 Roadmap Ideas

- Member-facing catalogue search and reservations
- Barcode/QR scanning for issue and return
- Email/SMS due-date reminders
- Fine payment ledger and printable receipts
- Swap the JSON store for SQLite/PostgreSQL behind the same model layer

## 👤 Author

**Md Rabbi Rayhan** — [@rayhanappdev](https://github.com/rayhanappdev)

## 📄 License

Released under the [MIT License](LICENSE).
