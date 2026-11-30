# M2 · Database

**Time:** 10 min · **Clock at end:** 0:25 · **Depends on:** M1 · **Full spec:** [SPEC.md → Database schema](SPEC.md#database-schema)

## Goal

SQLite has both tables, the admin is seeded, and every query the later milestones need exists in `db.js`.

## Files

| File | Change |
| --- | --- |
| `server/db.js` | Tables, seed, ticket queries, user queries |
| `server/index.js` | `require('./db')` near the top so it runs on startup |

## Tasks

- [x] Run both `CREATE TABLE` statements (below) with `db.exec(...)`
- [x] Seed the admin if no `ADMIN` row exists: `admin` / `bcrypt.hashSync('admin123', 10)` / full name "Administrator"
- [x] Seed a test staff account if no `STAFF` row exists: `demo` / `demo123` / "Demo Staff" (used by the M5 and M6 checkpoints; deactivate or delete it in M8)
- [x] `insertTicket(input, staffId)`: one `db.transaction`. INSERT with `ticket_no` NULL, then `UPDATE tickets SET ticket_no = ? WHERE id = ?` with `'T-' + String(id).padStart(4, '0')`. Return the vehicle record.
- [x] `closeTicket(ticketNo, timeOut, staffId)` → `status = 'RELEASED'`, `time_out`, `released_by`
- [x] `getActiveTickets()` → every `ACTIVE` row mapped to `{ ticketNo, plateNo, model, type, floor, slot, timeIn }`
- [x] `findUserByUsername(username)`, `findUserById(id)`
- [x] `listStaff()` → `WHERE role = 'STAFF'`, never select `password_hash`
- [x] `createStaff({ username, password, fullName })` → role `STAFF`, hashed password
- [x] `updateStaff(id, { fullName?, password?, isActive? })` → `WHERE id = ? AND role = 'STAFF'`
- [x] `deleteOrDeactivateStaff(id)` → if the staff member has tickets (`issued_by` or `released_by`), set `is_active = 0` and return `{ deactivated: true }`; else DELETE and return `{ deleted: true }`
- [x] Export everything from `module.exports`

## Reference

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

- Times are always UTC ISO strings (`new Date().toISOString()`). The browser formats them in Manila time.
- `AUTOINCREMENT` never reuses an id, so ticket numbers never repeat.
- `better-sqlite3` is synchronous: no `await` anywhere in `db.js`.

## Checkpoint

```bash
cd server && npm run dev
# then, in another terminal:
node -e "const {db}=require('./db'); console.log(db.prepare('SELECT username, role FROM users').all())"
# → [ { username: 'admin', role: 'ADMIN' }, { username: 'demo', role: 'STAFF' } ]
```

## Done when

- [x] `server/parking.db` exists with the admin and the demo staff rows
- [x] Restarting the server does not add them again
- [x] All the query functions are exported
