# M5 · Parking API

**Time:** 15 min · **Clock at end:** 1:20 · **Depends on:** M3, M4 · **Full spec:** [SPEC.md → REST API](SPEC.md#rest-api), [Validation rules](SPEC.md#validation-rules-and-status-messages)

## Goal

The four parking routes expose the array engine over HTTP, with input conversion and one error handler.

## Files

| File | Change |
| --- | --- |
| `server/index.js` | 4 routes + the error handler (last) |

## Tasks

- [x] `GET /api/parking/map`: `requireAuth`, Staff or Admin → `getMap()`
- [x] `GET /api/parking/availability?floor=1&type=CAR`: `requireAuth`, `requireRole('STAFF')` → `viewAvailability(Number(floor), type.toUpperCase())`
- [x] `POST /api/parking/issue`: Staff → `issueTicket({ ...converted }, req.user.id)` → **201**
- [x] `POST /api/parking/release`: Staff → `releaseSlot(normalizeTicketNo(ticketNo), req.user.id)`
- [x] Input conversion: trim every field; `Number()` on `floor` and `slot`; uppercase `type` and `plateNo`; blank Ticket No. → 400 `Enter a ticket number.`
- [x] Error handler, last: `res.status(err.status || 500).json({ error })`, with the 500 message `Could not save. Nothing was changed; please try again.`

## Reference

| Method | Path | Role | Body / query | Returns |
| --- | --- | --- | --- | --- |
| GET | `/api/parking/map` | Staff, Admin | — | `[{ floor, MOTORCYCLE: [...], ELECTRIC: [...], CAR: [...] }]` |
| GET | `/api/parking/availability` | Staff | `?floor=1&type=CAR` | `{ free: [2, 5, 6], total: 6 }` |
| POST | `/api/parking/issue` | Staff | `{ plateNo, model, type, floor, slot }` | 201 + ticket record |
| POST | `/api/parking/release` | Staff | `{ ticketNo }` | Released record with `timeOut` |

| Case | HTTP | Message |
| --- | --- | --- |
| Blank Plate No. or Model | 400 | Plate No. and Model are required. |
| Floor missing or not 1–3 | 400 | Select a valid floor (1st–3rd). |
| Type missing or invalid | 400 | Select a vehicle type. |
| Slot not whole or out of range | 400 | Slot 7 does not exist in the CAR section (1–6). |
| Section full, on availability | 200 | `free: []` (the client shows "No free CAR slot on 1st Floor.") |
| Section full, on issue | 409 | No free CAR slot on 1st Floor. |
| Slot occupied | 409 | Slot 3 is already occupied. |
| Plate already parked | 409 | ABC 1234 is already parked at 2nd Floor > CAR > Slot 4. |
| Blank Ticket No. | 400 | Enter a ticket number. |
| Unknown ticket | 404 | Ticket T-0099 not found. |
| DB write fails | 500 | Could not save. Nothing was changed; please try again. |

## Checkpoint

Create a staff account from the admin page (these commands use `juan` / `secret1`) and log in as it to get a token. Then, in Postman or with curl:

```bash
TOKEN=$(curl -s -X POST localhost:3001/api/auth/login -H 'Content-Type: application/json' -d '{"username":"juan","password":"secret1"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
curl -s localhost:3001/api/parking/availability?floor=1\&type=car -H "Authorization: Bearer $TOKEN"
curl -s -X POST localhost:3001/api/parking/issue -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"plateNo":"xyz 7788","model":"Vios","type":"car","floor":"1","slot":"3"}'
curl -s -X POST localhost:3001/api/parking/release -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"ticketNo":"1"}'
```

## Done when

- [x] All four routes behave as in the validation table
- [x] No input ever produces a 500, except a real database failure
- [x] The admin token gets 403 on availability, issue, and release
