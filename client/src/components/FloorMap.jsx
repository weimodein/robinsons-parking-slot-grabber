// TODO (M6): floor map card. Spec: specs/M6-staff-dashboard.md
// Props: { map, floor, setFloor, justIssued, highlight = [], onPick, readOnly = false, className }
//
// Title row: "Floor map" + segmented tabs (1st / 2nd / 3rd Floor)
// For each section [MOTORCYCLE 4, ELECTRIC 4, CAR 6]:
//   label + "3 of 4 free", then <div className="grid grid-cols-6 gap-2"> tiles </div>
//   free tile     → <button> "flex h-16 flex-col justify-between rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-left"
//                   aria-label="Car slot 2, free"; highlight adds "ring-1 ring-inset ring-accent"
//   occupied tile → <div> "flex h-16 flex-col justify-between rounded-lg bg-occupied px-2.5 py-2"
//                   just issued adds "ring-2 ring-inset ring-accent"
// Legend pinned to the bottom with mt-auto: Available · Occupied · Just issued
// Use whole class strings only (never `bg-${x}`), or Tailwind will not generate them.
export default function FloorMap() {
  return null;
}
