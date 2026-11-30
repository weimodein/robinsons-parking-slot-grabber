# Robinsons Parking Slot Grabber System

A web app where staff issue and release parking tickets against fixed-size **arrays** of parking slots, and an admin manages staff accounts.

- **Stack:** React 19 + Vite + Tailwind CSS v4 (client) · Node.js 22 + Express 4 + SQLite via `better-sqlite3` (server)
- **Design:** Clean Minimal. Light neutrals, one blue accent, everything on a 12-column grid
- **Time box:** 8 milestones, 150 minutes

## Quick start

```bash
# Node.js 22 or newer is required (better-sqlite3 13 needs it)
cd server && npm install && npm run dev      # API on http://localhost:3001
cd client && npm install && npm run dev      # UI on http://localhost:5173 (proxies /api → 3001)
```

Admin login: set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `server/.env` (defaults `admin` / `admin123`). Create staff accounts (for example `juan`) from the admin page.

Optional settings: copy `server/.env.example` to `server/.env` to set `PORT`, `JWT_SECRET`, and the admin login. The admin login is only read when the admin account is first created, so after changing it delete `server/parking.db*` (this erases all data) and restart. The npm scripts load it automatically (Node 22.9+); without it the dev defaults are used. Set your own `JWT_SECRET` before deploying anywhere real.

## How to use this template

If you build with Claude Code, `CLAUDE.md` holds the project rules: milestone order, the array rules, and the design tokens. Start a session with: *"Read CLAUDE.md and specs/M1-project-scaffold.md, then do M1."*


Work through the milestones in order. Each file in `specs/` lists the goal, the files to touch, a task checklist, the exact reference details (code, SQL, classes), and a checkpoint to pass before moving on. `specs/SPEC.md` is the full specification. The milestone files are taken from it.

| # | Milestone | Time | Clock at end | Spec file |
| --- | --- | --- | --- | --- |
| M1 | Project scaffold | 15 min | 0:15 | [specs/M1-project-scaffold.md](specs/M1-project-scaffold.md) |
| M2 | Database | 10 min | 0:25 | [specs/M2-database.md](specs/M2-database.md) |
| M3 | Array engine | 25 min | 0:50 | [specs/M3-array-engine.md](specs/M3-array-engine.md) |
| M4 | Authentication | 15 min | 1:05 | [specs/M4-authentication.md](specs/M4-authentication.md) |
| M5 | Parking API | 15 min | 1:20 | [specs/M5-parking-api.md](specs/M5-parking-api.md) |
| M6 | Staff dashboard | 35 min | 1:55 | [specs/M6-staff-dashboard.md](specs/M6-staff-dashboard.md) |
| M7 | Admin pages | 20 min | 2:15 | [specs/M7-admin-pages.md](specs/M7-admin-pages.md) |
| M8 | Test and demo prep | 15 min | 2:30 | [specs/M8-test-and-demo.md](specs/M8-test-and-demo.md) |

The back end and its array logic come first (M1–M5), so if time runs out after M6 the core staff demo still works.

Every stub file says which milestone fills it in. Search for `TODO (M` to find what's left:

```bash
grep -rn "TODO (M" server client/src
```

## Project structure

```text
parking-grabber/
├─ CLAUDE.md                  # rules and context for Claude Code
├─ specs/                     # SPEC.md + one file per milestone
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

## Design

The approved mockup is direction D on the design canvas:
https://claude.ai/artifact/LzipnyM4ZStpJoY1pqtAyK#artboard-Minimal
