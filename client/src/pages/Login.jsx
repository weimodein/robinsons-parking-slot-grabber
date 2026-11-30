import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, homeFor } from '../api.js';
import { Card, Field, Button, inputClass } from '../components/ui.jsx';
import { ParkingIcon } from '../components/icons.jsx';

// Spec: specs/M4-authentication.md · Layout: SPEC.md → UI screens → 1. Login
export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); // a form submits on Enter
    setError('');
    setBusy(true);
    try {
      const { token, user } = await api('/auth/login', { method: 'POST', body: { username: username.trim(), password } });
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg font-sans text-ink">
      <Card className="w-[400px]">
        <div className="flex items-center gap-3.5">
          <div className="flex size-11 items-center justify-center rounded-xl bg-accent text-white">
            <ParkingIcon className="size-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-tight tracking-tight">Robinsons Parking</h1>
            <p className="text-sm text-ink-3">Slot Grabber System</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Username">
            <input className={inputClass} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </Field>
          <Field label="Password">
            <input className={inputClass} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Button type="submit" className="w-full" disabled={busy}>Log in</Button>
          {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
        </form>
      </Card>
    </div>
  );
}
