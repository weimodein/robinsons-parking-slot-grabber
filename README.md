# Robinsons Parking Slot Grabber System

A web app where staff issue and release parking tickets against fixed-size **arrays** of parking slots, and an admin manages staff accounts.

- **Stack:** React 19 + Vite + Tailwind CSS v4 (client) · Node.js 22 + Express 4 + SQLite via `better-sqlite3` (server)
- **Design:** Clean Minimal. Light neutrals, one blue accent, everything on a 12-column grid

## Quick start

```bash
# Node.js 22 or newer is required (better-sqlite3 13 needs it)
cd server && npm install && npm run dev      # API on http://localhost:3001
cd client && npm install && npm run dev      # UI on http://localhost:5173 (proxies /api → 3001)
```

Admin login: set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `server/.env` (defaults `admin` / `admin123`). Create staff accounts (for example `juan`) from the admin page.

Optional settings: copy `server/.env.example` to `server/.env` to set `PORT`, `JWT_SECRET`, and the admin login. The admin login is only read when the admin account is first created, so after changing it delete `server/parking.db*` (this erases all data) and restart. The npm scripts load it automatically (Node 22.9+); without it the dev defaults are used. Set your own `JWT_SECRET` before deploying anywhere real.


## Project structure

```text
parking-grabber/
├─ server/
│  ├─ index.js                # Express app, routes, error handler   (M1, M4, M5, M7)
│  ├─ db.js                   # SQLite tables, seed admin, queries   (M2)
│  ├─ parkingLot.js           # arrays + the 3 algorithms             (M3)
│  ├─ auth.js                 # login, requireAuth, requireRole      (M4)
│  ├─ test.js                 # array engine test script              (M3)
│  └─ parking.db              # created on first run (git-ignored)
└─ client/
   ├─ index.html              # Inter font link
   ├─ vite.config.js          # React + Tailwind plugins, /api proxy
   └─ src/
      ├─ index.css            # @import "tailwindcss" + @theme tokens
      ├─ main.jsx
      ├─ App.jsx              # routes + role guard                   (M4)
      ├─ api.js               # fetch wrapper with the token          (M4)
      ├─ pages/               # Login, StaffDashboard, AdminStaff, AdminMap
      └─ components/          # ui.jsx (shared pieces) + dashboard components
```
