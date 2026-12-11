# NammaFix 🏙️ — Namma Bengaluru, Namma Fix

A full-stack **MERN** platform where Bengaluru citizens report civic issues (potholes, garbage blackspots, water leaks, dark streets, lake pollution), department officials resolve them through a structured work queue, and admins monitor the city with live analytics.

Built for the Backend Development CIA3 assessment — secure JWT login, role-based access (citizen / official / admin), sprint-based delivery.

---

## ✨ Features

| Role | Capabilities |
|---|---|
| **Citizen** | Register/login, report issues with photo + GPS + ward + landmark, track own reports, public status timeline, upvote issues, browse/search/filter the city feed |
| **Official** | Department-wise work queue (BBMP Roads, SWM, BWSSB, …), acknowledge issues, post public progress notes, update status through the resolution lifecycle |
| **Admin** | City analytics (category / status / ward charts, resolution rate), assign issues to officials, create official accounts, change departments, activate/deactivate users, delete any issue |

**Issue lifecycle:** `Open → Acknowledged → In Progress → Resolved` (or `Rejected`). Every transition is logged in a public, timestamped timeline.

**UI:** light glassmorphism theme, animated gradient background, floating cards, smooth page transitions and micro-interactions (Framer Motion).

---

## 🚀 Quick start

Requires **Node.js 18+**. MongoDB is optional — if no local/Atlas MongoDB is reachable, the server automatically starts an **in-memory MongoDB pre-seeded with demo data** (perfect for demos; data resets on restart).

```bash
# 1. install dependencies (server + client)
npm run install:all

# 2. build the React client
npm run build

# 3. run everything on one port
npm start
# → open http://localhost:5000
```

> The zip already contains a built `client/dist`, so `npm run install:all && npm start` is enough.

### Demo accounts (password `Demo@123`)

| Role | Email |
|---|---|
| Admin | `admin@nammafix.in` |
| Official (BBMP Roads) | `roads@nammafix.in` |
| Official (BBMP Solid Waste) | `waste@nammafix.in` |
| Official (BWSSB) | `water@nammafix.in` |
| Citizen | `citizen@nammafix.in` |
| Citizen | `irfan@nammafix.in` |

The login page has one-click chips that fill these credentials.

### Development mode (hot reload)

```bash
npm run dev:server   # Express + nodemon on :5000
npm run dev:client   # Vite dev server on :5173 (proxies /api → :5000)
```

### Using a real MongoDB

Copy `server/.env.example` to `server/.env` and set:

```
MONGODB_URI=mongodb://127.0.0.1:27017/nammafix        # or your Atlas URI
JWT_SECRET=<a long random secret>
PORT=5000
```

Demo data is seeded only when the database is empty.

---

## 🧱 Tech stack (MERN)

- **MongoDB + Mongoose** — `User` and `Issue` collections, indexes, aggregation pipelines for analytics
- **Express.js** — REST API (`/api/auth`, `/api/issues`, `/api/users`, `/api/stats`), JWT middleware, role guards, central error handler; also serves the built React app
- **React 18 + Vite** — SPA with React Router, Framer Motion animations, Recharts dashboards, Axios with auth interceptors
- **Node.js** — runtime for the API and build tooling

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full API reference and design.

## 📁 Project structure

```
nammafix/
├── server/               # Express + Mongoose API
│   └── src/
│       ├── index.js      # entry: DB connect → seed → API + static client
│       ├── config/db.js  # MongoDB connect with in-memory fallback
│       ├── models/       # User, Issue
│       ├── middleware/   # JWT auth + requireRole
│       ├── routes/       # auth, issues, users, stats
│       └── seed.js       # demo users + Bengaluru issues
├── client/               # React (Vite)
│   └── src/
│       ├── pages/        # Landing, Auth, Feed, Report, IssueDetail,
│       │                 # Dashboard, Official, Admin, Users
│       ├── components.jsx# glass UI kit (cards, modal, toasts, navbar…)
│       └── index.css     # glassmorphism theme
└── docs/                 # problem statement, sprints, worklog, test report
```

## 📚 Documentation

- [Problem statement & research](docs/PROBLEM_STATEMENT.md)
- [Architecture & API reference](docs/ARCHITECTURE.md)
- [Sprint plan & task board](docs/SPRINT_PLAN.md)
- [Daily worklog template](docs/WORKLOG.md)
- [Test report](docs/TEST_REPORT.md)

## 🔐 Security

- Passwords hashed with bcrypt (10 rounds); never returned by any endpoint
- JWT (7-day expiry) sent as `Authorization: Bearer`; verified against a live, active user on every request
- Role guards on every privileged route; officials can only act on their own department's issues
- Public registration always creates **citizen** accounts — officials/admins are provisioned by an admin
- Input validation (enums for category/ward/status, length limits, email format, image size cap)