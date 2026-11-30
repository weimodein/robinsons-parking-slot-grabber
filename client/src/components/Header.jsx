import { NavLink, useNavigate } from 'react-router-dom';
import { ParkingIcon } from './icons.jsx';

// Shared header banner. Props: { user: { fullName, role }, tabs?: boolean }
// tabs = the admin "Staff accounts | Floor map" links.
export default function Header({ user, tabs = false }) {
  const navigate = useNavigate();

  function logout() {
    localStorage.clear();
    navigate('/login', { replace: true });
  }

  // Active tab: white pill; the other: plain white text on the banner.
  const tabClass = ({ isActive }) =>
    `rounded-lg px-4 py-2 text-sm font-semibold ${isActive ? 'bg-surface text-accent' : 'text-white hover:bg-white/10'}`;

  return (
    <header className="relative overflow-hidden bg-linear-to-r from-brand-dark to-brand text-white">
      {/* Decorative window grid, fading out to the left */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-1/2 opacity-15 [mask-image:linear-gradient(to_left,black,transparent)]"
        preserveAspectRatio="xMaxYMid slice"
        viewBox="0 0 400 96"
      >
        {Array.from({ length: 6 }).map((_, row) =>
          Array.from({ length: 16 }).map((_, col) => (
            <rect key={`${row}-${col}`} x={col * 26 + 4} y={row * 16 + 2} width="20" height="11" rx="1.5" fill="white" />
          ))
        )}
      </svg>

      <div className="relative flex min-h-24 flex-wrap items-center justify-between gap-x-6 gap-y-3 px-8 py-4">
        <div className="flex items-center gap-5">
          <ParkingIcon className="size-12" />
          <div className="h-12 w-px bg-white/30" />
          <div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight">Robinsons Parking Slot Grabber System</h1>
            <p className="text-sm text-white/90">Smart Parking Slot Assignment</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {tabs && (
            <nav className="flex gap-1">
              <NavLink to="/admin/staff" className={tabClass}>Staff accounts</NavLink>
              <NavLink to="/admin/map" className={tabClass}>Floor map</NavLink>
            </nav>
          )}
          <span className="text-sm text-white/90">{user?.fullName}</span>
          <button
            type="button"
            onClick={logout}
            className="h-10 rounded-lg border border-white/60 px-4 text-sm font-semibold text-white hover:bg-white/10"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
