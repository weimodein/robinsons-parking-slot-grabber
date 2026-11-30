// Shared UI pieces for the Clean Minimal design. Class lists come from SPEC.md → Design direction.
// Ready to use: M6 and M7 build on these.

export function Card({ className = '', children }) {
  return <section className={`flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 ${className}`}>{children}</section>;
}

export function CardTitle({ title, meta, children }) {
  return (
    <div className="flex min-h-6 items-center justify-between gap-3">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {children ?? (meta && <span className="text-xs text-ink-3">{meta}</span>)}
    </div>
  );
}

export function Field({ label, children }) {
  return <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-2">{label}{children}</label>;
}

export const inputClass =
  'h-10 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink focus:outline-2 focus:outline-accent';

const buttonVariants = {
  primary: 'bg-accent text-white font-semibold hover:bg-accent-hover',
  secondary: 'border border-line-strong bg-surface text-ink font-medium hover:bg-divider',
  dark: 'bg-ink text-white font-semibold',
};

export function Button({ variant = 'primary', className = '', ...props }) {
  return <button className={`h-11 rounded-lg px-4 text-sm disabled:opacity-50 ${buttonVariants[variant]} ${className}`} {...props} />;
}

export function StatusBar({ message, kind = 'success' }) {
  if (!message) return null;
  return (
    <div role="status" aria-live="polite" className="col-span-12 flex h-12 items-center gap-2.5 rounded-xl border border-line bg-surface px-5 text-sm">
      <span className={`size-2 rounded-full ${kind === 'error' ? 'bg-danger-dot' : 'bg-success-dot'}`} />
      <span className={kind === 'error' ? 'text-danger' : 'text-ink'}>{message}</span>
    </div>
  );
}
