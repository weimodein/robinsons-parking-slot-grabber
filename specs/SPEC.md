# Robinsons Parking Slot Grabber System — MVP Spec

Nov 30, 2026 · Jhoren Tuazon · Live doc: https://claude.ai/artifact/R1txZd4BHpLcwUueDy8GZL

## Overview

The MVP is a web app where staff issue and release parking tickets against fixed-size arrays of slots, and an admin manages staff accounts. It follows the approved system proposal, uses the Clean Minimal design (direction D), and is sized for a 2–3 hour build.

**In scope**

- Login for two roles: Staff and Admin
- Staff dashboard: IN panel, OUT panel, floor map, ticket card, status bar
- Admin page: create, edit, deactivate, and delete staff accounts
- Arrays as the core slot store, persisted to SQLite so data survives a server restart

**Out of scope for the MVP**

- Parking fees and payments
- Reports, waiting queue, printing (sorting appears only as a stretch goal)
- Password reset by email, multiple branches

**Assumptions made** (change any of them here)

1. **3 floors** (1st, 2nd, 3rd). Each floor has Motorcycle 4, Electric 4, Car 6 slots: 14 per floor, 42 in total.
2. **Staff choose the slot by hand**, as the proposal describes. View Availability lists the free slot numbers to help them pick.
3. **Algorithms shown:** direct index access (check, write, and clear a slot) and linear search (availability, finding a ticket). No sorting or queue.
4. **No fees.** Each ticket stores its time in and time out as a simple history log.

## Users and roles

Staff run the parking dashboard. The admin manages staff accounts and does not issue tickets.

| Action | Staff | Admin |
| --- | --- | --- |
| Log in / log out | Yes | Yes |
| View floor map | Yes | Yes (read-only) |
| View availability, issue ticket, release slot | Yes | No |
| List staff accounts | No | Yes |
| Create staff account | No | Yes |
| Edit name, reset password, activate or deactivate | No | Yes |
| Delete staff account | No | Yes |

- A seeded admin account is created on first run. Its login comes from `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `server/.env` (defaults `admin` / `admin123`). Change it after the demo.
- A deactivated staff member cannot log in. Deactivation also takes effect immediately for anyone already logged in, because the server checks `is_active` on every request.
- The admin can manage only `STAFF` accounts, so it cannot deactivate or delete itself.
- Every ticket records the staff member who issued it and who released it.

## Array data structure

Each section of each floor is one fixed-length array, and each index is one slot. The arrays live in server memory (Node.js), where all the algorithms run. SQLite only saves them so they can be rebuilt on startup.

```js
// server/parkingLot.js
const FLOORS = 3;
const TYPES = ['MOTORCYCLE', 'ELECTRIC', 'CAR'];
const CAPACITY = { MOTORCYCLE: 4, ELECTRIC: 4, CAR: 6 };

// lot[floorIndex][type] = fixed-size array, null = empty slot
const lot = Array.from({ length: FLOORS }, () => ({
  MOTORCYCLE: new Array(CAPACITY.MOTORCYCLE).fill(null),
  ELECTRIC:   new Array(CAPACITY.ELECTRIC).fill(null),
  CAR:        new Array(CAPACITY.CAR).fill(null),
}));

// An occupied index holds the vehicle record (times are UTC ISO strings):
// { ticketNo: 'T-0007', plateNo: 'ABC 1234', model: 'Vios',
//   type: 'CAR', floor: 1, slot: 3, timeIn: '2026-11-30T01:15:00.000Z' }
```

**Index rules**

- Users see slots numbered from 1. The code uses `index = slot - 1`.
- Floors are shown as 1st, 2nd, 3rd. The code uses `floorIndex = floor - 1`.
- Array sizes never change at runtime. That fixed size is the point of the proposal.

**Startup:** load every ticket with `status = 'ACTIVE'` from SQLite and place each one at `lot[floor-1][type][slot-1]`.

## Algorithms

There are three operations. Availability is a linear search over one section, O(n). Issue checks that the section is not full, a linear search, O(n), then reads and writes the chosen slot directly by index, O(1). Release is a linear search over all 42 slots, O(n). Every write goes to SQLite first and to the array second, so the array never shows something the database lost.

**1. View Availability: linear search in one section**

```js
// Shared by availability and issue: validates floor + type, returns that section's array
function getSection(floor, type) {
  if (!Number.isInteger(floor) || floor < 1 || floor > FLOORS)
    throw err('Select a valid floor (1st–3rd).', 400);
  if (!TYPES.includes(type)) throw err('Select a vehicle type.', 400);
  return lot[floor - 1][type];
}

function viewAvailability(floor, type) {
  const section = getSection(floor, type);
  const free = [];
  for (let i = 0; i < section.length; i++) {
    if (section[i] === null) free.push(i + 1);
  }
  return { free, total: section.length }; // free = [] means the section is full
}
```

**2. Issue Ticket: direct index access, check then write**

```js
function issueTicket({ plateNo, model, type, floor, slot }, staffId) {
  // 1. Validate before touching any array (prevents undefined lookups and crashes)
  if (!plateNo || !model) throw err('Plate No. and Model are required.', 400);
  const section = getSection(floor, type);
  if (!Number.isInteger(slot) || slot < 1 || slot > section.length)
    throw err(`Slot ${slot} does not exist in the ${type} section (1–${section.length}).`, 400);

  // 2. Section full? (linear search)
  if (!section.includes(null)) throw err(`No free ${type} slot on ${ordinal(floor)} Floor.`, 409);

  // 3. Direct index access: check the chosen slot
  const i = slot - 1;
  if (section[i] !== null) throw err(`Slot ${slot} is already occupied.`, 409);
  const parked = findByPlate(plateNo);
  if (parked) throw err(`${plateNo} is already parked at ${spaceLabel(parked)}.`, 409);

  // 4. Save to SQLite FIRST; the new row's id becomes the ticket number
  const record = insertTicket({ plateNo, model, type, floor, slot,
                                timeIn: new Date().toISOString() }, staffId);
  // 5. Only then write to the array
  section[i] = record;
  return record;
}
```

**3. Release Slot: linear search for the ticket, then clear**

```js
function releaseSlot(ticketNo, staffId) {
  for (let f = 0; f < lot.length; f++) {
    for (const type of TYPES) {
      const section = lot[f][type];
      for (let i = 0; i < section.length; i++) {
        if (section[i] && section[i].ticketNo === ticketNo) {
          const record = section[i];
          const timeOut = new Date().toISOString();
          closeTicket(ticketNo, timeOut, staffId); // SQLite FIRST
          section[i] = null;                       // then clear the array position
          return { ...record, timeOut };
        }
      }
    }
  }
  throw err(`Ticket ${ticketNo} not found.`, 404);
}
```

`findByPlate` works the same way as `releaseSlot`, but it compares `plateNo` and does not clear anything.

**Helpers:** `ordinal(1)` returns `'1st'`. `spaceLabel(r)` returns `'1st Floor > CAR > Slot 3'`. `normalizeTicketNo('7')` returns `'T-0007'`.

**No double booking:** Node runs one request at a time and `better-sqlite3` is synchronous. So the check and the write in `issueTicket` can never interleave between two staff members.

**Ticket numbers:** `insertTicket()` runs in one transaction. It inserts the row with `ticket_no` set to NULL, then sets `ticket_no = 'T-' + id` padded to 4 digits (`T-0001`, `T-0002`, …). `AUTOINCREMENT` never reuses an id, so a number never repeats, even after deletes or restarts.

**Errors:** `err(message, status)` creates an Error with `.status`. The Express error handler returns `{ error: message }` with that status, or 500 for anything else.

## Tech stack and project structure

The stack is React (Vite) on the front end and Express on Node.js with SQLite on the back end. Login uses JWT.

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | React 19 + Vite 8, React Router 7 | Fast setup, hot reload |
| Styling | Tailwind CSS v4 + `@tailwindcss/vite` | Utility classes, no CSS files to write; design tokens in one `@theme` block; no UI library |
| Backend | Node.js 22+ + Express 4 | Simple REST |
| Database | SQLite via `better-sqlite3` 13 | One file, synchronous, no server (needs Node 22+) |
| Auth | `bcryptjs` + `jsonwebtoken` (8h expiry) | No session store needed |
| Dev | `cors`, `nodemon`, Vite proxy `/api` → `:3001` | Runs on one machine |

```text
parking-grabber/
├─ specs/                 # this file + one file per milestone
├─ server/
│  ├─ index.js          # Express app, routes, startup
│  ├─ db.js             # SQLite connection, tables, seed admin
│  ├─ parkingLot.js     # arrays + viewAvailability / issueTicket / releaseSlot
│  ├─ auth.js           # login, requireAuth, requireRole
│  ├─ test.js           # array engine test script
│  └─ parking.db        # created on first run
└─ client/
   └─ src/
      ├─ index.css        # @import "tailwindcss" + @theme
      ├─ api.js           # fetch wrapper that adds the token
      ├─ App.jsx          # routes + role guard
      ├─ pages/           # Login, StaffDashboard, AdminStaff, AdminMap
      └─ components/      # ui.jsx, Header, InPanel, OutPanel, FloorMap, TicketCard, FloorSummary
```

Setup:

- In `server/`: `npm install` (express, better-sqlite3, bcryptjs, jsonwebtoken, cors; nodemon for dev).
- In `client/`: `npm install` (react, react-router-dom, tailwindcss, @tailwindcss/vite; vite + @vitejs/plugin-react for dev).
- `client/vite.config.js`: `plugins: [react(), tailwindcss()]`, plus `server.proxy = { '/api': 'http://localhost:3001' }`.
- `client/src/index.css` holds only `@import "tailwindcss";` and the `@theme` block (Design direction). No `tailwind.config.js` or PostCSS config is needed in v4.
- The server listens on port **3001**. Port 5000 is taken by AirPlay on macOS.
- `JWT_SECRET` comes from an environment variable, with a dev default of `dev-secret-change-me`.

## Database schema

The database has two tables. `users` holds the accounts, and `tickets` holds both the parked vehicles (`ACTIVE`) and the history (`RELEASED`).

```sql
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('ADMIN','STAFF')),
  is_active     INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))  -- UTC
);

CREATE TABLE IF NOT EXISTS tickets (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_no    TEXT UNIQUE,                   -- 'T-0007'; set from id right after insert
  plate_no     TEXT NOT NULL,
  model        TEXT NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('MOTORCYCLE','ELECTRIC','CAR')),
  floor        INTEGER NOT NULL CHECK (floor BETWEEN 1 AND 3),
  slot         INTEGER NOT NULL,
  status       TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','RELEASED')),
  time_in      TEXT NOT NULL,                 -- UTC ISO string
  time_out     TEXT,                          -- UTC ISO string
  issued_by    INTEGER REFERENCES users(id),
  released_by  INTEGER REFERENCES users(id)
);
```

- Seed: if no `ADMIN` row exists, insert `admin` / `admin123` (bcrypt-hashed). Until M8 a `demo` / `demo123` staff account was also seeded for testing before the admin pages existed; M8 removed that seed, so staff are created from the admin page.
- Deleting a staff member who has tickets: set `is_active = 0` instead, so the ticket history stays valid.
- Times: every timestamp is stored as a UTC ISO string. The browser shows it in local time (Asia/Manila, UTC+8) with `toLocaleString()`.

## REST API

The API has 11 endpoints under `/api`. Every endpoint except login and health needs `Authorization: Bearer <token>`. Errors return `{ "error": "message" }` with status 400, 401, 403, 404, 409, or 500, and the status bar shows that message.

| Method | Path | Role | Body / query | Returns |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Public | — | `{ ok: true }` |
| POST | `/api/auth/login` | Public | `{ username, password }` | `{ token, user: { id, fullName, role } }` |
| GET | `/api/parking/map` | Staff, Admin | — | All 3 floors as arrays: `[{ floor, MOTORCYCLE: [...], ELECTRIC: [...], CAR: [...] }]` (null or the vehicle record) |
| GET | `/api/parking/availability` | Staff | `?floor=1&type=CAR` | `{ free: [2, 5, 6], total: 6 }` |
| POST | `/api/parking/issue` | Staff | `{ plateNo, model, type, floor, slot }` | 201 + ticket record |
| POST | `/api/parking/release` | Staff | `{ ticketNo }` | Released ticket record with `timeOut` |
| GET | `/api/admin/staff` | Admin | — | List of staff (no password hashes) |
| POST | `/api/admin/staff` | Admin | `{ username, password, fullName }` | 201 + new staff |
| PUT | `/api/admin/staff/:id` | Admin | `{ fullName?, password?, isActive? }` | Updated staff; 404 if the id is not a `STAFF` row |
| DELETE | `/api/admin/staff/:id` | Admin | — | 204 if deleted; 200 with `deactivated: true` if the staff member has tickets (the row is kept); 404 if not a `STAFF` row |
| GET | `/api/tickets/recent` | Staff, Admin | `?limit=20` | Latest tickets, newest first (optional, build last) |

Middleware: `requireAuth` verifies the JWT, then loads the user from SQLite. If the user is missing or `is_active = 0`, it returns 403 and the client logs out. `requireRole('STAFF')` or `requireRole('ADMIN')` guards each route group. Admin staff routes always filter with `WHERE role = 'STAFF'`.

Input conversion: query strings and form fields arrive as strings. Route handlers convert `floor` and `slot` with `Number()`, uppercase `type` and `plateNo`, and run `normalizeTicketNo()` before calling `parkingLot.js`.

## Design direction: Clean Minimal

The UI follows direction D on the design canvas (https://claude.ai/artifact/LzipnyM4ZStpJoY1pqtAyK#artboard-Minimal). It uses light neutrals and one blue accent, and every card sits on a 12-column grid so edges line up.

**Design tokens.** Each token is defined once in the `@theme` block below and becomes a Tailwind class. The rest of this spec refers to tokens by their short names (`--accent`, `--text-3`, …).

| Token | Value | Tailwind class | Used for |
| --- | --- | --- | --- |
| `--bg` | `#F7F8FA` | `bg-bg` | Page background |
| `--surface` | `#FFFFFF` | `bg-surface` | Cards, header, inputs, free slot tile |
| `--border` | `#E5E7EB` | `border-line` | Card borders, header bottom line |
| `--border-input` | `#D1D5DB` | `border-line-strong` | Inputs, secondary buttons, free slot tile border |
| `--divider` | `#F3F4F6` | `bg-divider`, `border-divider` | Lines inside cards, floor-tab track, bar track |
| `--occupied` | `#E5E7EB` | `bg-occupied` | Occupied slot fill |
| `--text` | `#111827` | `text-ink`, `bg-ink` | Body text, Release slot button, logo mark |
| `--text-2` | `#4B5563` | `text-ink-2` | Field labels, plate on occupied tiles |
| `--text-3` | `#6B7280` | `text-ink-3` | Card meta (“Entry”, time, free counts) |
| `--accent` | `#2563EB` | `bg-accent`, `text-accent`, `ring-accent` | Issue ticket button, ticket number, just-issued ring, summary bars |
| `--success` | `#047857` (dot `#059669`) | `text-success`, `bg-success-dot` | “Free” label, success status |
| `--danger` | `#B91C1C` (dot `#DC2626`) | `text-danger`, `bg-danger-dot` | Error status text, login error line |

```css
/* client/src/index.css */
@import "tailwindcss";

@theme {
  --font-sans: "Inter", system-ui, sans-serif;
  --color-bg: #F7F8FA;
  --color-surface: #FFFFFF;
  --color-line: #E5E7EB;
  --color-line-strong: #D1D5DB;
  --color-divider: #F3F4F6;
  --color-occupied: #E5E7EB;
  --color-ink: #111827;
  --color-ink-2: #4B5563;
  --color-ink-3: #6B7280;
  --color-accent: #2563EB;
  --color-accent-hover: #1D4ED8;
  --color-success: #047857;
  --color-success-dot: #059669;
  --color-danger: #B91C1C;
  --color-danger-dot: #DC2626;
}
```

Load Inter in `client/index.html` with the Google Fonts `<link>` for weights 400, 500, 600, and 700. The danger colour is not shown in the mockup. It is needed for error messages.

**Type:** Inter (Google Fonts), weights 400, 500, 600, and 700.

| Size / weight | Used for |
| --- | --- |
| 32 / 700, tracking −0.02em | Ticket number |
| 15 / 600 | Card titles, header brand |
| 14 / 400–600 | Body text, inputs, buttons, status bar |
| 13 / 500–600 | Section labels on the map, slot numbers, floor tabs |
| 12 / 500 | Field labels, card meta, legend |
| 11 / 400 | Plate on a slot tile, “Free” |

**Spacing and shape:** an 8 px base. Cards have 24 px padding and 24 px gaps between them. Inside a card, gaps are 16 px between blocks, 12 px between paired fields, and 8 px between slot tiles. Corners are 12 px on cards, 8 px on inputs, buttons, and tiles, and 6 px on tabs. Borders are 1 px. The only shadow is on the active floor tab (`0 1px 2px rgba(17,24,39,.08)`).

**Layout grid** (every logged-in page)

- The header is 64 px tall and full width (`h-16 px-8`). On the left is the logo mark, “Robinsons Parking”, and “Slot Grabber” in `--text-3`. On the right is the user's name and Log out.
- `main` is `grid grid-cols-12 gap-6 px-8 py-6`: 12 columns, 24 px gaps, and padding that matches the header edges.
- Each column is `flex flex-col gap-6`. Its last card gets `flex-1`, so all columns end on the same bottom line.
- The status bar is `col-span-12`, the last grid row.
- Below 1024 px wide (Tailwind `lg`), every column is `col-span-12` and the cards stack. Columns set their desktop span with `lg:col-span-*`.

**Components**

| Component | Spec |
| --- | --- |
| Card | `--surface`, 1 px `--border`, radius 12, padding 24. Title row is 24 px tall: title 15/600 on the left, meta 12 `--text-3` on the right. |
| Input / select | 40 px tall, padding `0 12px`, 1 px `--border-input`, radius 8, 14 px text. Label above it in 12/500 `--text-2`, 6 px gap. |
| Primary button | 44 px, `--accent` fill, white 14/600. Used only for Issue ticket, Log in, and Add staff. |
| Secondary button | 44 px, white, 1 px `--border-input`, 14/500 |
| Dark button | 44 px, `--text` fill, white 14/600. Used only for Release slot. |
| Floor tabs | Segmented control: `--divider` track, 3 px padding, radius 8. Tabs are 30 px tall; the active tab is white with the shadow. |
| Slot row | Label 13/500 on the left, “3 of 4 free” 13 `--text-3` on the right. Tiles always sit in a 6-column grid, so 4-slot rows leave 2 empty cells and slot columns line up across rows. |
| Slot tile, free | A `<button>` 64 px tall, white, 1 px `--border-input`. Number 13/600 at top-left, “Free” 11 `--success` at bottom-left. Clicking it fills Type, Floor, and Slot. |
| Slot tile, occupied | 64 px, `--occupied` fill, number 13/600 `#374151`, plate 11 `--text-2`. Not clickable. |
| Slot tile, just issued | An occupied tile with a 2 px `--accent` border. It marks the last ticket this staff member issued, until their next issue or release. |
| Ticket card | Ticket number 32/700 `--accent`, then Plate, Model, and Type in a 72 px label column, then a divider and the parking space in 14/600. Empty state: “No ticket issued yet” in `--text-3`. |
| Floor summary row | Label and “3 / 4 free”, then a 6 px bar: `--divider` track with an `--accent` fill at width = free ÷ total |
| Status bar | A 48 px card spanning 12 columns: an 8 px dot (`--success` or `--danger`) and the message in 14 px. It has `role="status"` and `aria-live="polite"`. |
| Status pill (admin) | 12/500, radius 999, padding `2px 8px`. Active: `--success` on `#ECFDF5`. Inactive: `--text-2` on `--divider`. |

**Tailwind classes per component.** Put repeated pieces in small React components (`Card`, `CardTitle`, `Field`, `Button`, `SlotTile`) instead of using `@apply`, so each class list is written once. `client/src/components/ui.jsx` already has `Card`, `CardTitle`, `Field`, `inputClass`, `Button`, and `StatusBar`.

| Component | Classes |
| --- | --- |
| Page | `min-h-screen bg-bg font-sans text-ink` |
| Header | `flex h-16 items-center justify-between border-b border-line bg-surface px-8` |
| Main grid | `grid grid-cols-12 gap-6 px-8 py-6` |
| Column | `col-span-12 flex flex-col gap-6` plus `lg:col-span-3` (dashboard sides), `lg:col-span-6` (map), `col-span-12` (admin Add staff card, then the staff table below it), `lg:col-span-9` (admin map) |
| Card | `flex flex-col gap-4 rounded-xl border border-line bg-surface p-6`, plus `flex-1` on the last card in a column |
| Card title row | `flex h-6 items-center justify-between`; title `text-[15px] font-semibold`; meta `text-xs text-ink-3` |
| Field (label + input) | label `flex flex-col gap-1.5 text-xs font-medium text-ink-2`; input or select `h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink focus:outline-2 focus:outline-accent` |
| Primary button | `h-11 rounded-lg bg-accent text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50` |
| Secondary button | `h-11 rounded-lg border border-line-strong bg-surface text-sm font-medium text-ink hover:bg-divider` |
| Dark button | `h-11 rounded-lg bg-ink text-sm font-semibold text-white` |
| Floor tabs | track `flex gap-1 rounded-lg bg-divider p-[3px]`; tab `h-[30px] rounded-md px-3 text-[13px] text-ink-2`; active tab `bg-surface font-semibold text-ink shadow-xs` |
| Slot grid | `grid grid-cols-6 gap-2` |
| Slot tile, free | `flex h-16 flex-col justify-between rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-left` |
| Slot tile, occupied | `flex h-16 flex-col justify-between rounded-lg bg-occupied px-2.5 py-2` |
| Just issued | add `ring-2 ring-inset ring-accent` to the occupied tile (inset, so the tile does not change size) |
| Availability highlight | add `ring-1 ring-inset ring-accent` to free tiles |
| Summary bar | track `h-1.5 overflow-hidden rounded-full bg-divider`; fill `h-full bg-accent` with `style={{ width: pct }}` |
| Status bar | `col-span-12 flex h-12 items-center gap-2.5 rounded-xl border border-line bg-surface px-5 text-sm`; dot `size-2 rounded-full bg-success-dot` or `bg-danger-dot` |
| Status pill | `rounded-full px-2 py-0.5 text-xs font-medium`, plus `bg-[#ECFDF5] text-success` (Active) or `bg-divider text-ink-2` (Inactive) |

Tailwind only generates classes it can find written out in the source. So switch between whole class strings (`occ ? 'bg-occupied' : 'bg-surface'`) and never build one (`bg-${color}`). The bar width is the one dynamic value, so it uses an inline `style`.

**Accessibility:** every input has a real `<label>`, every action is a `<button>`, and the text colours above all pass 4.5:1 on their backgrounds. A free tile's `aria-label` reads like “Car slot 2, free”.

## UI screens

There are four routes. After login, staff go to `/dashboard` and the admin goes to `/admin/staff`. A role guard sends a logged-out visitor to `/login`. It sends a logged-in user who opens the other role's page back to their own home page.

**1. Login (`/login`)**

- A centred card, 400 px wide, on `--bg`, with no app header. At the top are the logo mark, “Robinsons Parking” (15/600), and “Slot Grabber” (`--text-3`).
- Username and Password inputs, then a full-width primary **Log in** button.
- An error line under the button in 13 px `--danger`, for wrong credentials or a deactivated account.

**2. Staff Dashboard (`/dashboard`)**

This page matches the mockup. Grid columns are given in brackets.

- **Header:** the shared header (Design direction).
- **Left column [1–3]:**
  - **Vehicle in** card (meta “Entry”): Plate No., Model, Type and Floor side by side, and Slot (whole number, maximum 4, 4, or 6 by type). Below them sit two equal buttons side by side: secondary **(1) Availability** and primary **(2) Issue ticket**.
  - **Vehicle out** card (meta “Exit”, `flex: 1`): Ticket No. and the dark **(3) Release slot** button.
- **Middle column [4–9]: (4) Floor map** card. The title row holds the floor tabs (1st, 2nd, 3rd Floor). Below it are three slot rows: Motorcycle (4), Electric (4), and Car (6). The legend (Available · Occupied · Just issued) is pinned to the card's bottom. The map refreshes after every action and every 5 seconds.
- **Right column [10–12]:**
  - **(5) Ticket issued** card (meta = time in, local time).
  - **Floor summary** card (title = the selected floor, meta “8 of 14 free”, `flex: 1`) with one bar row per section.
- **Status bar [1–12]:** the last message, with a green dot for success or a red dot for an error.
- **View Availability result:** the status bar shows “CAR on 1st Floor: slots 2, 4, 6 free”, and those tiles stay highlighted with a 1 px `--accent` border until the next action.

**3. Admin: Staff Accounts (`/admin/staff`)**

- The shared header, plus two text tabs after the brand: **Staff accounts** and **Floor map**. The active tab is in `--text` with a 2 px `--accent` underline; the other is in `--text-2`.
- **Add staff card [1–12]:** Username, Full Name, and Password (at least 6 characters) side by side in one row, with the primary **Add staff** button at the end of the row (stacked on narrow screens).
- **Edit and Reset password** open in the Add staff card's place, as “Edit juan” with Full Name, New password, Cancel, and Save in one row. The row being edited is tinted in the table. No modal is needed.
- **Staff table card [1–12], below the form:** title “Staff accounts”, meta “3 staff”. Columns: Username, Full Name, Status (pill), Created (local date), and Actions. Rows are 52 px tall with `--divider` lines between them. The actions are small right-aligned text buttons (Edit, Reset password, Deactivate or Activate, Delete), with Delete in `--danger`. With no staff, the table shows “No staff accounts yet. Add one above.” Only `STAFF` accounts are listed.
- Both cards take their natural height; the page does not stretch them to the window.
- **Status message:** shown in the header with `StatusPill`, like the dashboard. When Delete only deactivates, because the staff member has tickets, it says so there.

**4. Admin: Floor Map (`/admin/map`)**

- The same header and tabs as the Staff accounts page.
- **Floor map card [1–9]:** the same `FloorMap` component with `readOnly`. Tiles are not buttons and there is no Just issued ring.
- The map rows keep their natural height (`fill={false}`); the summary card stretches to the map's height.
- **Floor summary card [10–12]:** title = the selected floor; a tinted total block (big free count, “of 14 slots”, bar); then one row per section with its icon, “3 / 4 free”, and a bar; a “Live · refreshes every 5 seconds” note pinned to the bottom, level with the map legend.

## Validation rules and status messages

The server checks every rule; the client repeats the field checks for speed. A failed action changes nothing and shows one message in the status bar.

| Case | Where checked | HTTP | Status bar message |
| --- | --- | --- | --- |
| Blank Plate No. or Model | Client + server | 400 | Plate No. and Model are required. |
| Floor missing or not 1–3 (availability or issue) | Client + server (`getSection`) | 400 | Select a valid floor (1st–3rd). |
| Type missing or not Motorcycle / Electric / Car (availability or issue) | Client + server (`getSection`) | 400 | Select a vehicle type. |
| Slot not a whole number, or outside the type's range (e.g. Car slot 7, slot 2.5) | Server (range check before index) | 400 | Slot 7 does not exist in the CAR section (1–6). |
| Section full, on View Availability | Server (linear search) | 200 | No free CAR slot on 1st Floor. |
| Section full, on Issue Ticket | Server (`section.includes(null)`) | 409 | No free CAR slot on 1st Floor. |
| Slot already occupied | Server (`section[i] !== null`) | 409 | Slot 3 is already occupied. |
| Plate already parked | Server (`findByPlate`) | 409 | ABC 1234 is already parked at 2nd Floor > CAR > Slot 4. |
| Blank Ticket No. | Client + server | 400 | Enter a ticket number. |
| Unknown ticket number | Server (linear search) | 404 | Ticket T-0099 not found. |
| Database write fails | Server (error handler) | 500 | Could not save. Nothing was changed; please try again. |
| Issue success | — | 201 | Ticket T-0007 issued: 1st Floor > CAR > Slot 3. |
| Release success | — | 200 | Slot released: 1st Floor > CAR > Slot 3 is now available. |
| Wrong login | Server | 401 | Invalid username or password. |
| Token expired or missing | Server (`requireAuth`) | 401 | Session expired. Please log in again. |
| Account deactivated, at login or while logged in | Server (`requireAuth` checks `is_active`) | 403 | This account is deactivated. |
| Add Staff with a blank field or a password under 6 characters | Client + server | 400 | Username, full name, and a password of at least 6 characters are required. |
| Duplicate staff username | Server (UNIQUE) | 409 | Username already exists. |
| Delete a staff member who has tickets | Server | 200 | Staff has ticket history, so the account was deactivated instead. |
| Admin edits or deletes a non-staff account | Server (`WHERE role = 'STAFF'`) | 404 | Staff account not found. |
| Wrong role for a route | Server | 403 | You do not have access to this page. |

Input normalisation: trim every field, uppercase Plate No. and Ticket No., and accept `7` or `T-7` as `T-0007`.

## Build plan: 8 milestones in 2.5 hours

The build is 8 milestones totalling 150 minutes. Each one has its own file in this folder with the tasks, the reference details, and a checkpoint. The back end and its array logic come first (M1–M5), so if time runs out after M6 the core staff demo still works.

| Milestone | Time | Clock at end | Checkpoint | File |
| --- | --- | --- | --- | --- |
| M1 · Project scaffold | 15 min | 0:15 | `/api/health` answers through the Vite proxy | [M1-project-scaffold.md](M1-project-scaffold.md) |
| M2 · Database | 10 min | 0:25 | `parking.db` exists with the seeded admin | [M2-database.md](M2-database.md) |
| M3 · Array engine | 25 min | 0:50 | Test script passes every array case | [M3-array-engine.md](M3-array-engine.md) |
| M4 · Authentication | 15 min | 1:05 | Admin and staff log in and land on their own page | [M4-authentication.md](M4-authentication.md) |
| M5 · Parking API | 15 min | 1:20 | All 4 parking routes work from Postman | [M5-parking-api.md](M5-parking-api.md) |
| M6 · Staff dashboard | 35 min | 1:55 | Full issue → release cycle in the browser | [M6-staff-dashboard.md](M6-staff-dashboard.md) |
| M7 · Admin pages | 20 min | 2:15 | Create, deactivate, and delete staff; read-only map | [M7-admin-pages.md](M7-admin-pages.md) |
| M8 · Test and demo prep | 15 min | 2:30 | Every acceptance box ticked | [M8-test-and-demo.md](M8-test-and-demo.md) |

This leaves up to 30 minutes of buffer in a 3-hour window.

## Acceptance checklist

- [x] Admin logs in and creates staff `juan`; `juan` logs in and sees the dashboard
- [x] Staff cannot open `/admin/staff` (blocked in the UI and with a 403 from the API)
- [x] View Availability on an empty 1st Floor CAR lists slots 1–6
- [x] Issue Ticket for Car, 1st Floor, slot 3 returns T-0001, slot 3 turns grey, and the ticket card shows `1st Floor > CAR > Slot 3`
- [x] Issuing slot 3 again is rejected with “Slot 3 is already occupied.”
- [x] Car slot 7, Motorcycle slot 5, slot 2.5, floor 4, and an unknown type all return 400 (never 500)
- [x] After filling all 6 car slots on 1st Floor, both View Availability and Issue Ticket say the section is full
- [x] Release T-0001 turns slot 3 white again; releasing T-0001 a second time says “not found”
- [x] A slot taken in one browser appears grey in a second browser within 5 seconds
- [x] Restarting the server keeps the occupied slots, and the next ticket number does not repeat
- [x] Time In on the ticket card matches the clock in Manila
- [x] A deactivated staff member cannot log in, and one who is already logged in is logged out on their next action
- [x] The admin cannot deactivate or delete the admin account

**Stretch goals, only if time is left:** a recent tickets table, a count of free slots per section on the map, and bubble sort of the active tickets by time in for a “longest parked” list.
