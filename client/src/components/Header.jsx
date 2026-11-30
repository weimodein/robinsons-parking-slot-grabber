import { NavLink, useNavigate } from 'react-router-dom';
import { Button } from './ui.jsx';

// Shared header. Props: { user: { fullName, role }, tabs?: boolean }
// tabs = the admin "Staff accounts | Floor map" links.
export default function Header({ user, tabs = false }) {
  const navigate = useNavigate();

  function logout() {
    localStorage.clear();
    navigate('/login', { replace: true });
  }

  // Active tab: dark text with a 2 px accent underline; the other: grey text with a transparent underline (no jump).
  const tabClass = ({ isActive }) =>
    `flex h-full items-center border-b-2 pt-0.5 text-sm font-medium ${isActive ? 'border-accent text-ink' : 'border-transparent text-ink-2'}`;

  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-8">
      <div className="flex h-full items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-ink text-[15px] font-bold text-white">P</div>
        <span className="text-[15px] font-semibold">Robinsons Parking</span>
        <span className="text-[15px] text-ink-3">Slot Grabber</span>
        {tabs && (
          <nav className="ml-6 flex h-full gap-6">
            <NavLink to="/admin/staff" className={tabClass}>Staff accounts</NavLink>
            <NavLink to="/admin/map" className={tabClass}>Floor map</NavLink>
          </nav>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-ink-2">{user?.fullName}</span>
        <Button variant="secondary" className="h-9" onClick={logout}>Log out</Button>
      </div>
    </header>
  );
}
