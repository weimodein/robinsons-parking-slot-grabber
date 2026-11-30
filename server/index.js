// Express app: routes, startup, error handler.
// Spec: specs/M1-project-scaffold.md, M4, M5, M7
const express = require('express');
const cors = require('cors');
const { login } = require('./auth');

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

// TODO (M5): parking routes (requireAuth + requireRole)
//   GET  /api/parking/map            Staff, Admin
//   GET  /api/parking/availability   Staff   ?floor=1&type=CAR
//   POST /api/parking/issue          Staff   { plateNo, model, type, floor, slot }
//   POST /api/parking/release        Staff   { ticketNo }

// TODO (M7): admin staff routes (requireAuth + requireRole('ADMIN'))
//   GET/POST /api/admin/staff, PUT/DELETE /api/admin/staff/:id

// Error handler, keep it LAST. Added in M4 because login needs JSON errors; M5 reuses it.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Could not save. Nothing was changed; please try again.' : err.message });
});

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
