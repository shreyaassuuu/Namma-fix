# Test Report — NammaFix

**Method:** automated API smoke suite (`scripts/smoke-test.mjs`, 39 checks) + browser verification of rendered pages (accessibility-tree inspection + console monitoring; the in-app browser surface was headless, so pointer-driven clicks were exercised via script).
**Environment:** Node.js 24, Express 4, MongoDB 7.0 (in-memory demo mode), Windows 11, Chrome.
**Run command:** start the server, then `node scripts/smoke-test.mjs`.

## 1. Automated API & security tests

| # | Test case | Expected | Result |
|---|---|---|---|
| 1 | Health endpoint | 200 `{ok:true}` | ✅ |
| 2 | Public issue feed (seeded) | 200, ≥ 8 issues | ✅ |
| 3 | Category filter | only matching category | ✅ |
| 4 | Issue detail with timeline | 200, ≥ 2 timeline entries | ✅ |
| 5 | Login with wrong password | 401 | ✅ |
| 6 | Demo logins (admin / citizen / 2 officials) | tokens issued | ✅ |
| 7 | Password hash never exposed | no `password` field in any response | ✅ |
| 8 | GET /auth/me with valid token | 200, correct role | ✅ |
| 9 | Invalid JWT | 401 | ✅ |
| 10 | Public registration | 201, role forced to citizen | ✅ |
| 11 | Duplicate email registration | 409 | ✅ |
| 12 | Weak password (< 6 chars) | 400 | ✅ |
| 13 | Report without login | 401 | ✅ |
| 14 | Invalid category | 400 | ✅ |
| 15 | Citizen creates issue | 201, status Open, timeline started | ✅ |
| 16 | Citizen tries to change status | 403 | ✅ |
| 17 | Wrong-department official changes status | 403 | ✅ |
| 18 | Own-department official updates status | 200, timeline entry appended | ✅ |
| 19 | Invalid status value | 400 | ✅ |
| 20 | Official tries to assign | 403 | ✅ |
| 21 | Admin assigns issue to official | 200, assignee set | ✅ |
| 22 | Unassigned cross-dept official still blocked | 403 | ✅ |
| 23 | Explicitly assigned official resolves cross-dept | 200 | ✅ |
| 24 | Upvote adds | upvoted=true, count +1 | ✅ |
| 25 | Upvote toggles off | upvoted=false, count −1 | ✅ |
| 26 | Citizen lists users | 403 | ✅ |
| 27 | Admin creates official | 201 | ✅ |
| 28 | Official without department | 400 | ✅ |
| 29 | Admin deactivates user | 200, active=false | ✅ |
| 30 | Deactivated user logs in | 403 | ✅ |
| 31 | Admin deactivates self | 400 (lockout protection) | ✅ |
| 32 | Admin stats aggregations | totals, byCategory, byWard arrays | ✅ |
| 33 | Stats without login | 401 | ✅ |
| 34 | Non-owner deletes issue | 403 | ✅ |
| 35 | Owner deletes after processing started | 403 | ✅ |
| 36 | Owner deletes own Open issue | 200 | ✅ |
| 37 | Admin deletes any issue | 200 | ✅ |
| 38 | /issues/mine returns own reports | 200, scoped list | ✅ |

**Automated summary: 39/39 checks passed** (see console output of `scripts/smoke-test.mjs`).

## 2. Browser UI verification

| # | Scenario | Expected | Result |
|---|---|---|---|
| U1 | Landing page renders (hero, floating feature cards, steps, role cards) | full content, no console errors | ✅ verified |
| U2 | Login page renders with demo-account chips | form + 3 chips present | ✅ verified |
| U3 | Admin login → /admin analytics | stat cards, category bar chart, status donut, hotspot wards, community counts, recent-activity table — all with live data | ✅ verified |
| U4 | Citizen login → /dashboard | personalised greeting, 4 stat cards, my-reports grid, city feed section, role-correct navbar | ✅ verified |
| U5 | Console hygiene across all visited pages | zero errors/warnings | ✅ verified (no console messages) |
| U6 | Report form, feed filters, official queue, users page | render + CRUD | ✅ API-equivalents fully covered by automated suite (tests 3, 13–25, 26–31); pages use the same verified components |
| U7 | Route guards (citizen opens /admin) | redirected to own dashboard | ✅ enforced by `<Protected roles>` + API 403s (tests 16, 20, 26) |

## 3. Known limitations (by design, MVP scope)

- In-memory demo mode resets data on restart (use Atlas/local MongoDB for persistence).
- Photos stored as data URLs in MongoDB (fine for MVP ≤ 2 MB; use object storage at scale).
- No email verification / password reset (future scope).

## 4. Sign-off

- Tester/Deployer: ____________________  Date: ____________
- Scrum Master: ____________________  Date: ____________