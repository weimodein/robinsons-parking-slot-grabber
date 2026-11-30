import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, homeFor } from '../api.js';
import { Card, Field, Button, inputClass } from '../components/ui.jsx';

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
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-ink text-[15px] font-bold text-white">P</div>
          <span className="text-[15px] font-semibold">Robinsons Parking</span>
          <span className="text-[15px] text-ink-3">Slot Grabber</span>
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
