// Express app: routes, startup, error handler.
// Spec: specs/M1-project-scaffold.md, M4, M5, M7
const express = require('express');
const cors = require('cors');

const PORT = Number(process.env.PORT) || 3001;
const app = express();

app.use(cors());
app.use(express.json());

// M1 · health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

// TODO (M2): require('./db') so the tables and the seeded admin exist on startup
// TODO (M3): require('./parkingLot').loadFromDb() to rebuild the arrays from ACTIVE tickets

// TODO (M4): POST /api/auth/login  → see specs/M4-authentication.md

// TODO (M5): parking routes (requireAuth + requireRole)
//   GET  /api/parking/map            Staff, Admin
//   GET  /api/parking/availability   Staff   ?floor=1&type=CAR
//   POST /api/parking/issue          Staff   { plateNo, model, type, floor, slot }
//   POST /api/parking/release        Staff   { ticketNo }

// TODO (M7): admin staff routes (requireAuth + requireRole('ADMIN'))
//   GET/POST /api/admin/staff, PUT/DELETE /api/admin/staff/:id

// TODO (M5): error handler, keep it LAST
// app.use((err, req, res, next) => {
//   const status = err.status || 500;
//   res.status(status).json({ error: status === 500 ? 'Could not save. Nothing was changed; please try again.' : err.message });
// });

app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
