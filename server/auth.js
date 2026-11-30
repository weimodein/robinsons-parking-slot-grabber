// Login, JWT, and route guards.
// Spec: specs/M4-authentication.md
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// TODO (M4): login(username, password)
//   find user → bcrypt.compareSync → 401 'Invalid username or password.'
//   is_active = 0 → 403 'This account is deactivated.'
//   jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '8h' }) → { token, user: { id, fullName, role } }

// TODO (M4): requireAuth(req, res, next)
//   no/invalid/expired token → 401 'Session expired. Please log in again.'
//   load the user from SQLite; missing or is_active = 0 → 403 'This account is deactivated.'
//   req.user = { id, role, fullName }

// TODO (M4): requireRole(role) → middleware; wrong role → 403 'You do not have access to this page.'

module.exports = { JWT_SECRET };
