import { Card, Field, Button, inputClass } from '../components/ui.jsx';

// TODO (M4): wire up login → POST /api/auth/login, store token + user in localStorage, redirect by role.
// Spec: specs/M4-authentication.md · Layout: SPEC.md → UI screens → 1. Login
export default function Login() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg font-sans text-ink">
      <Card className="w-[400px]">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-ink text-[15px] font-bold text-white">P</div>
          <span className="text-[15px] font-semibold">Robinsons Parking</span>
          <span className="text-[15px] text-ink-3">Slot Grabber</span>
        </div>
        <Field label="Username"><input className={inputClass} autoComplete="username" /></Field>
        <Field label="Password"><input className={inputClass} type="password" autoComplete="current-password" /></Field>
        <Button className="w-full">Log in</Button>
        {/* M1 checkpoint: this badge is blue when Tailwind and the @theme tokens work. Remove it in M4. */}
        <div className="rounded-md bg-accent px-3 py-2 text-center text-xs text-white">Tailwind is working</div>
      </Card>
    </div>
  );
}
