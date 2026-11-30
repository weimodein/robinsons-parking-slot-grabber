// SQLite connection, tables, seeded admin, and every query.
// Spec: specs/M2-database.md
const path = require('path');
const Database = require('better-sqlite3');

const db = new Database(path.join(__dirname, 'parking.db'));
db.pragma('journal_mode = WAL');

// TODO (M2): run both CREATE TABLE statements (users, tickets) from specs/M2-database.md
// TODO (M2): seed admin / admin123 (bcrypt hash) if no ADMIN row exists
// TODO (M2): seed demo / demo123 (STAFF, "Demo Staff") if no STAFF row exists. For testing; delete before the demo

// ---- Ticket queries ----
// TODO (M2): insertTicket({ plateNo, model, type, floor, slot, timeIn }, staffId)
//   one transaction: INSERT with ticket_no NULL, then UPDATE ticket_no = 'T-' + id padded to 4
//   returns the vehicle record { ticketNo, plateNo, model, type, floor, slot, timeIn }
// TODO (M2): closeTicket(ticketNo, timeOut, staffId)  → status RELEASED, time_out, released_by
// TODO (M2): getActiveTickets()                       → every ACTIVE ticket as a vehicle record

// ---- User queries ----
// TODO (M2): findUserByUsername(username), findUserById(id)
// TODO (M2): listStaff(), createStaff({ username, password, fullName }), updateStaff(id, changes)
// TODO (M2): deleteOrDeactivateStaff(id) → { deleted: true } or { deactivated: true }

module.exports = { db };
