# Sprint Plan & Task Board

Team roles: **Scrum Master (SM)** · **Pre-Development Lead (PDL)** · **Front-End Developer (FE)** · **Back-End Developer (BE)** · **Tester/Deployer (TD)**

Cadence: 1-week sprints, daily 15-min standup, board columns `Backlog → In Progress → Review → Done` (GitHub Projects).

---

## Sprint 0 — Discovery & Setup (Days 1–3)

| ID | Task | Owner | Acceptance criteria |
|---|---|---|---|
| S0-1 | Choose Bangalore problem, write problem statement | PDL | Problem + research doc approved by team |
| S0-2 | Requirements & user stories for 3 roles | PDL | Role-feature matrix signed off |
| S0-3 | Repo, branch strategy, task board, commit convention | SM | Shared GitHub repo, board live, all members added |
| S0-4 | MERN skeleton: Express server + Vite React app running | BE + FE | `npm start` serves API; Vite dev proxies /api |
| S0-5 | UI direction: glassmorphism design system | FE | Theme (colors, glass cards, motion) agreed |
| S0-6 | Test strategy & environments | TD | Test plan draft, demo-data plan |

## Sprint 1 — Auth & Core Reporting (Days 4–10)

| ID | Task | Owner | Acceptance criteria |
|---|---|---|---|
| S1-1 | User model, bcrypt, JWT login/register/me | BE | Secure auth; citizen-only public registration |
| S1-2 | Role middleware + protected routes | BE | 401/403 verified for wrong roles |
| S1-3 | Issue model + create/list/detail APIs | BE | Validation, filters, populated references |
| S1-4 | Auth pages + AuthContext + Axios interceptors | FE | Login/register/logout flows work |
| S1-5 | Report form (photo, GPS, ward, category) | FE | Issue created end-to-end from UI |
| S1-6 | City feed with filters + issue cards | FE | Search/filter/upvote UI functional |
| S1-7 | Seed data (Bengaluru wards, demo users, issues) | BE | Fresh DB auto-seeds |
| S1-8 | Auth & issue API test cases | TD | Test report section 1–2 pass |

## Sprint 2 — Roles, Lifecycle & Dashboards (Days 11–17)

| ID | Task | Owner | Acceptance criteria |
|---|---|---|---|
| S2-1 | Status lifecycle + public timeline API | BE | Every transition logged with actor |
| S2-2 | Upvote toggle API | BE | Idempotent toggle, counts correct |
| S2-3 | Official queue (department scoping) | BE + FE | Officials see & act only on own dept |
| S2-4 | Admin: assign, user management, stats aggregations | BE | Role-guarded admin endpoints |
| S2-5 | Citizen dashboard + issue detail timeline UI | FE | Stats cards, timeline, role-aware actions |
| S2-6 | Admin analytics (charts) + users page | FE | Charts render live data; CRUD users works |
| S2-7 | Animations: page transitions, floating cards, toasts | FE | Smooth motion across all pages |
| S2-8 | Full regression + role-permission matrix tests | TD | Test report section 3–5 pass |

## Sprint 3 — Hardening, Docs & Deployment (Days 18–24)

| ID | Task | Owner | Acceptance criteria |
|---|---|---|---|
| S3-1 | Error handling audit, edge cases, input limits | BE | No unhandled errors; clean JSON error responses |
| S3-2 | UI polish, responsive check, empty states | FE | Works on mobile widths; no console errors |
| S3-3 | Production build served by Express (single port) | BE + TD | `npm run build && npm start` serves full app |
| S3-4 | Deploy online (Render/Railway + Atlas) with public link | TD | Public URL live, demo accounts work |
| S3-5 | Documentation: README, architecture, worklog, test report | SM + PDL | All docs complete & reviewed |
| S3-6 | Demo video (3–5 min, all three roles) | SM + TD | Video covers report → resolve → analyse |
| S3-7 | Final acceptance test & bug bash | TD + all | Zero blocker bugs; sign-off |

---

## Definition of Done

- Code merged via PR with at least one review
- Feature works end-to-end from the UI (not just API)
- Role permissions verified (citizen/official/admin)
- No console errors; tester sign-off recorded in test report
- Worklog updated the same day

## Commit convention

`feat: …` / `fix: …` / `docs: …` / `test: …` / `style: …` — every member commits from their own GitHub account so contributions are visible in the repo graph.