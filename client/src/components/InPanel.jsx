import { Card, CardTitle, Field, Button, inputClass } from './ui.jsx';
import { SECTIONS, ordinal } from '../format.js';

const MAX_SLOT = { MOTORCYCLE: 4, ELECTRIC: 4, CAR: 6 };

// "Vehicle in" card. The server checks every field, so the form is only a set of inputs.
// Props: { form, setForm, onAvailability, onIssue }
export default function InPanel({ form, setForm, onAvailability, onIssue }) {
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <Card>
      <CardTitle title="Vehicle in" meta="Entry" />
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          onIssue();
        }}
      >
        <Field label="Plate No.">
          <input className={inputClass} autoComplete="off" value={form.plateNo} onChange={set('plateNo')} />
        </Field>
        <Field label="Model">
          <input className={inputClass} autoComplete="off" value={form.model} onChange={set('model')} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <select className={inputClass} value={form.type} onChange={set('type')}>
              <option value="">Select</option>
              {SECTIONS.map((s) => (
                <option key={s.type} value={s.type}>{s.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Floor">
            <select className={inputClass} value={form.floor} onChange={set('floor')}>
              <option value="">Select</option>
              {[1, 2, 3].map((f) => (
                <option key={f} value={f}>{ordinal(f)} Floor</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={`Slot (1–${MAX_SLOT[form.type] ?? 6})`}>
          <input
            className={inputClass}
            type="number"
            min="1"
            max={MAX_SLOT[form.type] ?? 6}
            step="1"
            value={form.slot}
            onChange={set('slot')}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="secondary" onClick={onAvailability}>Availability</Button>
          <Button type="submit">Issue ticket</Button>
        </div>
      </form>
    </Card>
  );
}
