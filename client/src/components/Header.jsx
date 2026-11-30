import { useNavigate } from 'react-router-dom';
import { Button } from './ui.jsx';

// Shared header. Props: { user: { fullName, role }, tabs?: boolean }
// (tabs = the admin "Staff accounts | Floor map" links, added in M7)
export default function Header({ user }) {
  const navigate = useNavigate();

  function logout() {
    localStorage.clear();
    navigate('/login', { replace: true });
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-8">
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-ink text-[15px] font-bold text-white">P</div>
        <span className="text-[15px] font-semibold">Robinsons Parking</span>
        <span className="text-[15px] text-ink-3">Slot Grabber</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-ink-2">{user?.fullName}</span>
        <Button variant="secondary" className="h-9" onClick={logout}>Log out</Button>
      </div>
    </header>
  );
}
