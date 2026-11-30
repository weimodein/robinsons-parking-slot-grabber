import { Card, CardTitle } from './ui.jsx';
import { SECTIONS, ordinal } from '../format.js';

// Floor tabs + slot tiles + legend.
// Props: { map, floor, setFloor, justIssued, highlight, onPick, readOnly = false, className }
//   map        [{ floor, MOTORCYCLE: [...], ELECTRIC: [...], CAR: [...] }]; a slot is null or a vehicle record
//   justIssued ticket number of the last ticket this staff member issued (gets the accent ring)
//   highlight  { floor, type, slots: [2, 4, 6] } from View Availability, or null
//   onPick     (type, floor, slot) called when a free tile is clicked
export default function FloorMap({ map, floor, setFloor, justIssued, highlight, onPick, readOnly = false, className = '' }) {
  const floorData = map?.[floor - 1];

  return (
    <Card className={className}>
      <CardTitle title="Floor map">
        <div className="flex gap-1 rounded-lg bg-divider p-[3px]">
          {[1, 2, 3].map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === floor}
              onClick={() => setFloor(f)}
              className={`h-[30px] rounded-md px-3 text-[13px] ${f === floor ? 'bg-surface font-semibold text-ink shadow-xs' : 'text-ink-2'}`}
            >
              {ordinal(f)} Floor
            </button>
          ))}
        </div>
      </CardTitle>

      {floorData &&
        SECTIONS.map((s) => {
          const slots = floorData[s.type];
          const freeCount = slots.filter((v) => v === null).length;
          return (
            <div key={s.type} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium">{s.label}</span>
                <span className="text-[13px] text-ink-3">{freeCount} of {slots.length} free</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {slots.map((vehicle, i) => {
                  const slot = i + 1;

                  if (vehicle) {
                    const isNew = !readOnly && vehicle.ticketNo === justIssued;
                    return (
                      <div
                        key={slot}
                        className={`flex h-16 flex-col justify-between rounded-lg bg-occupied px-2.5 py-2 ${isNew ? 'ring-2 ring-inset ring-accent' : ''}`}
                      >
                        <span className="text-[13px] font-semibold text-ink">{slot}</span>
                        <span className="truncate text-[11px] text-ink-2">{vehicle.plateNo}</span>
                      </div>
                    );
                  }

                  const lit = highlight && highlight.floor === floor && highlight.type === s.type && highlight.slots.includes(slot);
                  const tileClass = `flex h-16 flex-col justify-between rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-left ${lit ? 'ring-1 ring-inset ring-accent' : ''}`;
                  const inner = (
                    <>
                      <span className="text-[13px] font-semibold">{slot}</span>
                      <span className="text-[11px] text-success">Free</span>
                    </>
                  );

                  return readOnly ? (
                    <div key={slot} className={tileClass}>{inner}</div>
                  ) : (
                    <button
                      key={slot}
                      type="button"
                      aria-label={`${s.label} slot ${slot}, free`}
                      className={tileClass}
                      onClick={() => onPick(s.type, floor, slot)}
                    >
                      {inner}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

      <div className="mt-auto flex items-center gap-5 pt-2 text-xs text-ink-3">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded border border-line-strong bg-surface" /> Available
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded bg-occupied" /> Occupied
        </span>
        {!readOnly && (
          <span className="flex items-center gap-2">
            <span className="size-3 rounded bg-occupied ring-2 ring-inset ring-accent" /> Just issued
          </span>
        )}
      </div>
    </Card>
  );
}
