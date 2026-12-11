# Deployment Guide (public link for submission)

The app is a single deployment unit: Express serves the API **and** the built React SPA from one port.

## Option A — Render (recommended, free tier)

1. Push the repo to GitHub (all members' commits visible).
2. Create a free **MongoDB Atlas** cluster → Database Access user → Network Access `0.0.0.0/0` → copy the connection string.
3. On [render.com](https://render.com): **New → Web Service** → connect the repo.
   - **Root Directory:** *(leave blank — repo root is `nammafix/` contents)*
   - **Build Command:** `npm run install:all && npm run build`
   - **Start Command:** `npm start`
   - **Environment variables:**
     - `MONGODB_URI` = your Atlas URI (e.g. `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/nammafix`)
     - `JWT_SECRET` = a long random string
     - `NODE_VERSION` = `20`
4. Deploy. Render gives a public URL like `https://nammafix.onrender.com`.
5. First boot seeds demo data automatically (empty database). Verify the demo logins.

> With Atlas configured, the in-memory fallback is never used — data persists.

## Option B — Railway / Cyclic / any Node host

Same settings: build `npm run install:all && npm run build`, start `npm start`, env `MONGODB_URI` + `JWT_SECRET`. The host's `PORT` env is respected automatically.

## Option C — Demo without any database

Just `npm run install:all && npm start`. With no MongoDB reachable, the server boots an in-memory MongoDB (one-time ~600 MB binary download, cached in `~/.cache/mongodb-binaries`) and seeds demo data. Ideal for classroom demos; data resets on restart.

## Pre-deploy checklist

- [ ] `npm run build` succeeds
- [ ] `node scripts/smoke-test.mjs` → all tests pass against the running server
- [ ] `JWT_SECRET` changed from the default
- [ ] Atlas network access allows the host
- [ ] Demo accounts verified on the public URL