# Architecture & API Reference

## High-level architecture

```
┌────────────────────────────┐        ┌──────────────────────────────┐
│  React SPA (Vite build)    │  /api  │  Express.js (Node)           │
│  React Router · Axios      │ ─────► │  JWT auth middleware         │
│  Framer Motion · Recharts  │  JSON  │  role guards (requireRole)   │
└────────────────────────────┘        │  routes: auth/issues/users/  │
      served by Express               │          stats               │
      (client/dist)                   └──────────────┬───────────────┘
                                                     │ Mongoose ODM
                                      ┌──────────────▼───────────────┐
                                      │ MongoDB (local / Atlas)      │
                                      │ fallback: in-memory MongoDB  │
                                      │ collections: users, issues   │
                                      └──────────────────────────────┘
```

- In production/demo the Express server serves both the API and the built SPA from one port (no CORS issues, single deployment unit).
- In development, Vite (:5173) proxies `/api` to Express (:5000).
- If `MONGODB_URI` is unreachable within 3 s, the server boots an in-memory MongoDB and seeds demo data — the app always runs.

## How each MERN technology is applied

| Layer | Technology | Where / why |
|---|---|---|
| **M** | MongoDB + Mongoose | `server/src/models/User.js`, `Issue.js`. Schemas with enums & validation, indexes on category/status/ward/reporter, aggregation pipelines (`$group`, `$sort`) for admin analytics. Embedded subdocuments for the update timeline; references (`ref: 'User'`) for reporter/assignee/upvotes. |
| **E** | Express.js | `server/src/index.js` + `routes/`. RESTful routing, `express.json` body parsing (8 MB limit for photos), CORS, central error-handling middleware, static serving of the SPA with catch-all fallback. |
| **R** | React 18 | `client/src/`. Component-based UI: pages per role, shared glass UI kit, Context API for auth state, React Router with protected routes, Axios interceptors for token attach + 401 handling, Framer Motion transitions, Recharts dashboards. |
| **N** | Node.js | Runtime for the API, npm scripts orchestrating install/build/start, dotenv config, bcryptjs + jsonwebtoken for security. |

## Data models

**User**: name, email (unique), password (bcrypt hash), role (`citizen|official|admin`), department, ward, active, timestamps.

**Issue**: title, description, category (8 enums), ward (12 enums), landmark, image (data URL ≤ 2 MB), location {lat,lng}, status (`Open|Acknowledged|In Progress|Resolved|Rejected`), reporter→User, assignedTo→User, upvotes [User], updates [{status, note, byName, byRole, at}], timestamps.

## Auth & role matrix

JWT (7-day expiry) in `Authorization: Bearer <token>`. Middleware loads the live user and rejects deactivated accounts.

| Endpoint | Public | Citizen | Official | Admin |
|---|---|---|---|---|
| POST /api/auth/register | ✓ (creates citizen only) | | | |
| POST /api/auth/login | ✓ | | | |
| GET /api/auth/me | | ✓ | ✓ | ✓ |
| GET /api/issues (+filters) | ✓ | ✓ | ✓ | ✓ |
| GET /api/issues/:id | ✓ | ✓ | ✓ | ✓ |
| GET /api/issues/mine | | ✓ | ✓ | ✓ |
| POST /api/issues | | ✓ | ✓ | ✓ |
| POST /api/issues/:id/upvote | | ✓ | ✓ | ✓ |
| PATCH /api/issues/:id/status | | | ✓ (own dept / assigned) | ✓ |
| PATCH /api/issues/:id/assign | | | | ✓ |
| DELETE /api/issues/:id | | ✓ (own, while Open) | | ✓ |
| GET/POST/PATCH /api/users | | | | ✓ |
| GET /api/stats | | ✓ | ✓ | ✓ |

## API reference (summary)

- `POST /api/auth/register` `{name,email,password,ward?}` → `{token,user}` (201)
- `POST /api/auth/login` `{email,password}` → `{token,user}`
- `GET /api/issues?status&category&ward&search&department` → `{issues:[…]}` (max 120, newest first)
- `POST /api/issues` `{title,description,category,ward,landmark?,image?,location?}` → `{issue}` (201)
- `POST /api/issues/:id/upvote` → toggles; `{upvotes,upvoted}`
- `PATCH /api/issues/:id/status` `{status,note?}` → appends timeline entry, returns populated issue
- `PATCH /api/issues/:id/assign` `{officialId}` → admin only
- `DELETE /api/issues/:id` → admin, or owner while status is Open
- `GET /api/users?role` / `POST /api/users` / `PATCH /api/users/:id` → admin only
- `GET /api/stats` → totals, byStatus, byCategory, byWard (top 8), recent 6, user counts
- `GET /api/health` → `{ok:true}`

Errors always return JSON `{message}` with proper status codes (400/401/403/404/409/500).

## Frontend structure

- `AuthContext` — login/register/logout, user persisted in localStorage
- `api.js` — Axios instance; request interceptor attaches JWT; response interceptor logs out on 401
- `App.jsx` — route table with `<Protected roles=[…]>` guards + `AnimatePresence` page transitions
- `components.jsx` — GlassCard, StatCard, IssueCard, StatusBadge, Modal, Toaster, Navbar, Spinner, Empty
- Pages: Landing, Login/Register, Feed (public), Report, IssueDetail (public read, role-aware actions), Dashboard (citizen), Official (queue), Admin (analytics), Users (management)

## Security decisions

- bcrypt (10 rounds); password field never leaves the server (`toSafeJSON`, `.select('-password')`)
- Role escalation impossible via public API (register hard-codes citizen)
- Officials restricted to their department's categories unless explicitly assigned
- Admin cannot deactivate/demote self (prevents lockout)
- Enum validation on category/ward/status; regex search input truncated; image size capped
- JWT secret configurable via `.env`