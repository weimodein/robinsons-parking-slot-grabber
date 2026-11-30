import { Card, CardTitle } from './ui.jsx';
import { spaceLabel, typeLabel } from '../format.js';

// "Ticket issued" card. Props: { ticket }  (null → empty state)
export default function TicketCard({ ticket }) {
  if (!ticket) {
    return (
      <Card>
        <CardTitle title="Ticket issued" />
        <p className="text-sm text-ink-3">No ticket issued yet</p>
      </Card>
    );
  }

  return (
    <Card>
      <CardTitle title="Ticket issued" meta={new Date(ticket.timeIn).toLocaleTimeString()} />
      <p className="text-[32px] font-bold tracking-tight text-accent">{ticket.ticketNo}</p>
      <dl className="grid grid-cols-[72px_1fr] gap-y-2.5 text-sm">
        <dt className="text-ink-3">Plate</dt>
        <dd>{ticket.plateNo}</dd>
        <dt className="text-ink-3">Model</dt>
        <dd>{ticket.model}</dd>
        <dt className="text-ink-3">Type</dt>
        <dd>{typeLabel(ticket.type)}</dd>
      </dl>
      <div className="border-t border-divider pt-4">
        <p className="text-xs text-ink-3">Parking space</p>
        <p className="text-sm font-semibold">{spaceLabel(ticket)}</p>
      </div>
    </Card>
  );
}
