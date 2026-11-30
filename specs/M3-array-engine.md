# M3 · Array engine

**Time:** 25 min · **Clock at end:** 0:50 · **Depends on:** M2 · **Full spec:** [SPEC.md → Array data structure](SPEC.md#array-data-structure), [Algorithms](SPEC.md#algorithms)

## Goal

The fixed-size arrays and the three algorithms work on their own, from a plain `node` script, before any route or UI exists.

## Files

| File | Change |
| --- | --- |
| `server/parkingLot.js` | Helpers, algorithms, `loadFromDb`, `getMap` (constants and `lot` are already there) |
| `server/index.js` | Call `loadFromDb()` on startup |
| `server/test.js` | Uncomment the test cases |

## Tasks

- [ ] Helpers: `err(message, status)`, `ordinal(n)` (`1st` / `2nd` / `3rd`), `spaceLabel(r)` (`'1st Floor > CAR > Slot 3'`), `normalizeTicketNo(v)` (`'7'`, `'T-7'`, `'t-0007'` → `'T-0007'`)
- [ ] `getSection(floor, type)` and `viewAvailability(floor, type)`
- [ ] `findByPlate(plateNo)`: linear search over all 42 slots, returns the record or `null`
- [ ] `issueTicket(input, staffId)`: validate → section full? → slot occupied? → plate already parked? → `insertTicket` → write to the array
- [ ] `releaseSlot(ticketNo, staffId)`: linear search → `closeTicket` → clear the index
- [ ] `loadFromDb()`: place every `getActiveTickets()` record at `lot[floor - 1][type][slot - 1]`
- [ ] `getMap()`: `lot.map((f, i) => ({ floor: i + 1, ...f }))`
- [ ] Export all of the above
- [ ] Fill in `test.js` and run it

## Reference

Index rules: users see slots from 1, so `index = slot - 1`, and `floorIndex = floor - 1`. Array sizes never change.

```js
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

function issueTicket({ plateNo, model, type, floor, slot }, staffId) {
  if (!plateNo || !model) throw err('Plate No. and Model are required.', 400);
  const section = getSection(floor, type);
  if (!Number.isInteger(slot) || slot < 1 || slot > section.length)
    throw err(`Slot ${slot} does not exist in the ${type} section (1–${section.length}).`, 400);
  if (!section.includes(null)) throw err(`No free ${type} slot on ${ordinal(floor)} Floor.`, 409);
  const i = slot - 1;
  if (section[i] !== null) throw err(`Slot ${slot} is already occupied.`, 409);
  const parked = findByPlate(plateNo);
  if (parked) throw err(`${plateNo} is already parked at ${spaceLabel(parked)}.`, 409);
  const record = insertTicket({ plateNo, model, type, floor, slot,
                                timeIn: new Date().toISOString() }, staffId); // SQLite FIRST
  section[i] = record;                                                         // then the array
  return record;
}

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

| Operation | Algorithm | Cost |
| --- | --- | --- |
| View Availability | Linear search over one section | O(n) |
| Issue Ticket | Full check (linear), then direct index read/write | O(n) + O(1) |
| Release Slot | Linear search over all 42 slots | O(n) |

No double booking: Node runs one request at a time and `better-sqlite3` is synchronous, so the check and the write in `issueTicket` cannot interleave.

## Checkpoint

```bash
cd server && rm -f parking.db* && npm run test:lot
```

Every line starts with `ok`:

| Case | Expected |
| --- | --- |
| Availability 1F CAR | `{ free: [1..6], total: 6 }` |
| Issue Car 1F slot 3 | Record with `ticketNo: 'T-0001'` |
| Issue slot 3 again | 409 Slot 3 is already occupied. |
| Car slot 7 / slot 2.5 | 400 |
| Floor 4 | 400 |
| Release T-0001 | Record with `timeOut` |
| Release T-0001 again | 404 not found |

## Done when

- [ ] `test.js` prints `ok` for every case
- [ ] After a restart, an ACTIVE ticket is back in its slot (`loadFromDb`)
