import { Card, CardTitle } from './ui.jsx';
import { SECTIONS, ordinal } from '../format.js';

// Free-slot count per section of one floor. Props: { map, floor, className }
export default function FloorSummary({ map, floor, className = '' }) {
  const floorData = map?.[floor - 1];

  const rows = SECTIONS.map((s) => {
    const slots = floorData?.[s.type] ?? [];
    const total = slots.length;
    const free = slots.filter((v) => v === null).length;
    return { ...s, total, free };
  });
  const free = rows.reduce((n, r) => n + r.free, 0);
  const total = rows.reduce((n, r) => n + r.total, 0);

  return (
    <Card className={className}>
      <CardTitle title={`${ordinal(floor)} Floor`} meta={floorData && `${free} of ${total} free`} />
      {rows.map((r) => (
        <div key={r.type} className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-medium">{r.label}</span>
            <span className="text-ink-3">{r.free} / {r.total} free</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-divider">
            <div className="h-full bg-accent" style={{ width: r.total ? `${(r.free / r.total) * 100}%` : '0%' }} />
          </div>
        </div>
      ))}
    </Card>
  );
}
