import { useState } from 'react';
import { Card, CardTitle, Field, Button, inputClass } from './ui.jsx';

// "Vehicle out" card (flex-1 via className so the left column ends on the shared bottom line).
// Props: { onRelease(ticketNo) → Promise<boolean>, className }
export default function OutPanel({ onRelease, className = '' }) {
  const [ticketNo, setTicketNo] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (await onRelease(ticketNo)) setTicketNo(''); // clear the field only after a successful release
  }

  return (
    <Card className={className}>
      <CardTitle title="Vehicle out" meta="Exit" />
      <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
        <Field label="Ticket No.">
          <input
            className={inputClass}
            autoComplete="off"
            placeholder="T-0001"
            value={ticketNo}
            onChange={(e) => setTicketNo(e.target.value)}
          />
        </Field>
        <Button type="submit" variant="dark">Release slot</Button>
      </form>
    </Card>
  );
}
