# M8 · Test and demo prep

**Time:** 15 min · **Clock at end:** 2:30 · **Depends on:** M1–M7 · **Full spec:** [SPEC.md → Acceptance checklist](SPEC.md#acceptance-checklist)

## Goal

Every acceptance check passes, the database is reset, and a 2-minute demo is ready.

## Tasks

- [x] Run the acceptance checklist below and fix anything that fails
- [x] Remove the M1 "Tailwind is working" badge if it is still there
- [x] `grep -rn "TODO (M" server client/src` returns nothing important
- [x] `rm -f server/parking.db*` and restart, so the demo starts at T-0001
- [x] Delete the seeded `demo` staff account from the admin page (or remove its seed) before presenting
- [x] Rehearse the demo script once

## Acceptance checklist

- [x] Admin logs in and creates staff `juan`; `juan` logs in and sees the dashboard
- [x] Staff cannot open `/admin/staff` (blocked in the UI and with a 403 from the API)
- [x] View Availability on an empty 1st Floor CAR lists slots 1–6
- [x] Issue Ticket for Car, 1st Floor, slot 3 returns T-0001, slot 3 turns grey, and the ticket card shows `1st Floor > CAR > Slot 3`
- [x] Issuing slot 3 again is rejected with "Slot 3 is already occupied."
- [x] Car slot 7, Motorcycle slot 5, slot 2.5, floor 4, and an unknown type all return 400 (never 500)
- [x] After filling all 6 car slots on 1st Floor, both View Availability and Issue Ticket say the section is full
- [x] Release T-0001 turns slot 3 white again; releasing T-0001 a second time says "not found"
- [x] A slot taken in one browser appears grey in a second browser within 5 seconds
- [x] Restarting the server keeps the occupied slots, and the next ticket number does not repeat
- [x] Time In on the ticket card matches the clock in Manila
- [x] A deactivated staff member cannot log in, and one who is already logged in is logged out on their next action
- [x] The admin cannot deactivate or delete the admin account

## Demo script (2 minutes)

1. **Admin** (`admin` / `admin123`): create staff `juan`, then show the read-only Floor map tab.
2. **Staff** (`juan`): Availability for Car, 1st Floor → issue `XYZ 7788` to slot 3 → issue `ABC 1234` to Motorcycle slot 1.
3. Try slot 3 again → "Slot 3 is already occupied." (direct index check).
4. Release `T-0001` → the slot turns white (linear search, then clear the index).
5. Restart the server → the remaining vehicle (`ABC 1234`, the motorcycle) is still parked (arrays rebuilt from SQLite).
6. One line on the data structure: *each floor section is a fixed-size array; the index is the slot number minus one.*

## Stretch goals (only if time is left)

- A recent tickets table (`GET /api/tickets/recent`)
- Free-slot counts per section on the map tabs
- Bubble sort of the active tickets by time in for a "longest parked" list

## Done when

- [x] Every box above is ticked
- [x] The database is fresh and the demo is rehearsed
