import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import StaffDashboard from './pages/StaffDashboard.jsx';
import AdminStaff from './pages/AdminStaff.jsx';
import AdminMap from './pages/AdminMap.jsx';

// TODO (M4): role guard
//   logged out            → /login
//   STAFF on an admin page → /dashboard
//   ADMIN on /dashboard    → /admin/staff
// function Guard({ role, children }) { ... }

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<StaffDashboard />} />
      <Route path="/admin/staff" element={<AdminStaff />} />
      <Route path="/admin/map" element={<AdminMap />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
