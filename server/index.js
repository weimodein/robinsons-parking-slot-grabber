// Express app: routes, startup, error handler.
// Spec: specs/M1-project-scaffold.md, M4, M5, M7
const express = require('express');
const cors = require('cors');
const { login, requireAuth, requireRole } = require('./auth');
const { err, getMap, viewAvailability, issueTicket, releaseSlot, normalizeTicketNo } = require('./parkingLot');

const PORT = Number(process.env.PORT) || 3001;
const app = express();

app.use(cors());
app.use(express.json());

// M1 · health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

require('./db'); // M2 · creates the tables and seeds the admin on startup
require('./parkingLot').loadFromDb(); // M3 · rebuild the arrays from ACTIVE tickets

// M4 · login. Convert the input here, then call auth.js.
app.post('/api/auth/login', (req, res) => {
  const username = String(req.body?.username ?? '').trim();
  const password = String(req.body?.password ?? '');
  res.json(login(username, password));
});

// M5 · parking routes. Convert the input here (everything arrives as strings), then call parkingLot.js.
// str() turns any value, even a missing one or an object, into a trimmed string, so nothing can crash a route.
const str = (v) => String(v ?? '').trim();
const staffOnly = [requireAuth, requireRole('STAFF')];

app.get('/api/parking/map', requireAuth, (req, res) => {
  res.json(getMap());
});

app.get('/api/parking/availability', staffOnly, (req, res) => {
  const floor = Number(str(req.query.floor));
  const type = str(req.query.type).toUpperCase();
  res.json(viewAvailability(floor, type));
});

app.post('/api/parking/issue', staffOnly, (req, res) => {
  const b = req.body ?? {};
  const record = issueTicket(
    {
      plateNo: str(b.plateNo).toUpperCase(),
      model: str(b.model),
      type: str(b.type).toUpperCase(),
      floor: Number(str(b.floor)),
      slot: Number(str(b.slot)),
    },
    req.user.id
  );
  res.status(201).json(record);
});

app.post('/api/parking/release', staffOnly, (req, res) => {
  const ticketNo = normalizeTicketNo(req.body?.ticketNo);
  if (!ticketNo) throw err('Enter a ticket number.', 400);
  res.json(releaseSlot(ticketNo, req.user.id));
});

// TODO (M7): admin staff routes (requireAuth + requireRole('ADMIN'))
//   GET/POST /api/admin/staff, PUT/DELETE /api/admin/staff/:id

// Error handler, keep it LAST. Added in M4 because login needs JSON errors; M5 reuses it.
// The parameter is named `e` so it does not shadow the err() helper imported above.
app.use((e, req, res, next) => {
  const status = e.status || 500;
  res.status(status).json({ error: status === 500 ? 'Could not save. Nothing was changed; please try again.' : e.message });
});

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
