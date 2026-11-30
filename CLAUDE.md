# CLAUDE.md

Robinsons Parking Slot Grabber: a web app where staff issue and release parking tickets against fixed-size **arrays** of slots, and an admin manages staff accounts. It's a 2–3 hour MVP for a data structures and algorithms project, so keep the array logic visible and simple.

## Source of truth

- `specs/SPEC.md` is the full spec. `specs/M1-…md` to `specs/M8-…md` are the milestones, done **in order**.
- Before working on a milestone, read its spec file. Do only that milestone's tasks, then run its **Checkpoint** and report the result.
- Tick the milestone's checkboxes (`- [x]`) in its spec file as tasks are done.
- If the spec is unclear or seems wrong, ask. Don't invent behaviour. Don't add features from "Stretch goals" unless asked.
- Find unfinished work with `grep -rn "TODO (M" server client/src`.

## Commands

```bash
node -v                                  # must be 22+ (better-sqlite3 13)
cd server && npm install && npm run dev  # API  → http://localhost:3001 (nodemon)
cd server && npm run test:lot            # array engine test (M3); rm -f parking.db* first for a clean lot
cd client && npm install && npm run dev  # UI   → http://localhost:5173, proxies /api → :3001
cd client && npm run build               # catches JSX/import errors
```

Seeded login: `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `server/.env` (defaults `admin` / `admin123`, ADMIN; only read when the admin row is first created). There is no seeded staff account; create one (for example `juan`) from the admin page. Optional: copy `server/.env.example` to `server/.env` for `PORT` and `JWT_SECRET` (loaded by the npm scripts via `--env-file-if-exists`).

## Stack

- **Server:** Node 22, Express 4, CommonJS (`require`), `better-sqlite3` (synchronous, so no `await` in `db.js`), `bcryptjs`, `jsonwebtoken`.
- **Client:** React 19, Vite 8, React Router 7, Tailwind CSS v4 through `@tailwindcss/vite`. Use ES modules and `.jsx`.
- No other dependencies: no UI kit, ORM, state library, axios, or TypeScript. Ask before adding a package.

## Server rules

- **The arrays are the core.** `lot[floor - 1][type][slot - 1]` in `server/parkingLot.js`, sized `MOTORCYCLE 4, ELECTRIC 4, CAR 6` × 3 floors. Never resize them, and never replace them with a Map, a DB query, or `find`/`filter` shortcuts in the three algorithms. Keep the explicit `for` loops (linear search) and the direct index access, because they are what the project is graded on.
- **Write to the DB first, then the array**, for both issue and release.
- All the parking logic lives in `parkingLot.js` and all the SQL in `db.js`. Routes in `index.js` only convert input and call those modules.
- Convert input in the route handlers: trim, `Number()` on floor and slot, uppercase type and plate, and `normalizeTicketNo()`.
- Errors: `throw err(message, status)`. The single error handler returns `{ error: message }`. Use the exact messages from the validation table in `SPEC.md`, because the UI shows them as they are.
- Times are UTC ISO strings (`new Date().toISOString()`) everywhere on the server.
- `requireAuth` re-checks `is_active` in the DB on every request. Admin staff queries always include `role = 'STAFF'`.
- Never return `password_hash` from any route.

## Client rules (Teal Cards design)

- Use only the tokens from `client/src/index.css` `@theme`: `bg-bg`, `bg-surface`, `border-line`, `border-line-strong`, `bg-divider`, `bg-occupied`, `text-ink`, `text-ink-2`, `text-ink-3`, `bg-accent`/`text-accent`/`ring-accent`, `bg-tint`, `border-tint-line`, `from-brand-dark`/`to-brand` (header banner only), `bg-login-bg`/`bg-login-shape`/`bg-login-panel`/`bg-login-field`/`bg-mint` (login page only), `text-success`, `text-danger`, `bg-success-dot`, `bg-danger-dot`. Don't use raw Tailwind palette colours (`bg-blue-600`), and don't add new colours without asking.
- Reuse `components/ui.jsx` (`Card`, `CardTitle`, `Pill`, `Field`, `inputClass`, `Button`, `StatusBar`, `StatusPill`) and the inline icons in `components/icons.jsx`. Don't re-type their class lists, and don't use `@apply` or extra CSS files.
- Layout: `main` is `grid grid-cols-12 gap-6 px-8 py-6`, with each column `col-span-12 flex flex-col gap-6 lg:col-span-N`. The last card in each column gets `flex-1` so columns end on one line. Dashboard spans are 4 / 8 and the dashboard fits the window. The admin pages size to their content (`content-start`, no `h-screen`): the staff page stacks a full-width Add/Edit staff card (fields in one row) above the full-width table, and the admin map is 9 / 3 with `FloorMap fill={false}` so rows keep their natural height. All pages show messages in the header with `StatusPill`.
- Slot tiles always sit in `grid grid-cols-6 gap-2` so columns line up across rows. Mark the just-issued tile with `ring-2 ring-inset ring-accent` (inset, so the tile never changes size).
- **Tailwind gotcha:** write whole class names in code (`occ ? 'bg-occupied' : 'bg-surface'`). Never build one (`` `bg-${x}` ``). The only inline `style` is the summary bar width.
- Accessibility: use real `<label>` and `<button>` elements. A free tile is a `<button>` with an `aria-label` like `"Car slot 2, free"`.
- Show times with `toLocaleString()`/`toLocaleTimeString()` (Manila time).
- All API calls go through `src/api.js`. Show server error messages in the `StatusBar` exactly as returned.
- Match the approved reference: teal header banner, rounded-2xl white cards with an icon badge, mint (`bg-tint`) accents. The old Clean Minimal mockup no longer applies.

## Done means

1. The milestone's checkpoint passes. Run it and paste the output.
2. `cd client && npm run build` succeeds (for client milestones).
3. No new `TODO (M<current>)` is left in the files for that milestone.
4. Nothing outside the milestone's file list was changed, unless it was needed and you say so.

## Don'ts

- Don't commit `server/parking.db`, `.env`, or `node_modules` (already in `.gitignore`).
- Don't change the schema, endpoint paths, response shapes, or messages without updating `specs/SPEC.md` too.
- Don't add fees, queues, sorting, reports, or extra pages. They're out of scope.
