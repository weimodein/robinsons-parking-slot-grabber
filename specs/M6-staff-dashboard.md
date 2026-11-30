# M6 · Staff dashboard

**Time:** 35 min · **Clock at end:** 1:55 · **Depends on:** M4, M5 · **Full spec:** [SPEC.md → Design direction](SPEC.md#design-direction-clean-minimal), [UI screens → Staff Dashboard](SPEC.md#ui-screens) · **Mockup:** https://claude.ai/artifact/LzipnyM4ZStpJoY1pqtAyK#artboard-Minimal

## Goal

A staff member can check availability, issue a ticket, watch the slot turn grey, and release it, all on the Clean Minimal dashboard, aligned to the 12-column grid.

## Files

| File | Change |
| --- | --- |
| `client/src/components/ui.jsx` | Already done: `Card`, `CardTitle`, `Field`, `inputClass`, `Button`, `StatusBar` |
| `client/src/components/Header.jsx` | Shared header |
| `client/src/components/InPanel.jsx` | Vehicle in card |
| `client/src/components/OutPanel.jsx` | Vehicle out card |
| `client/src/components/FloorMap.jsx` | Floor tabs + slot tiles + legend |
| `client/src/components/TicketCard.jsx` | Ticket issued card + empty state |
| `client/src/components/FloorSummary.jsx` | Free-slot bars per section |
| `client/src/pages/StaffDashboard.jsx` | The grid, state, API calls, 5 s refresh |

## Tasks

- [x] `Header`: logo mark, "Robinsons Parking", "Slot Grabber"; user name and Log out on the right (clears `localStorage`, goes to `/login`)
- [x] `StaffDashboard` grid: left `lg:col-span-3` (InPanel, OutPanel `flex-1`), middle `lg:col-span-6` (FloorMap `flex-1`), right `lg:col-span-3` (TicketCard, FloorSummary `flex-1`), `StatusBar` across `col-span-12`
- [x] `InPanel`: Plate No., Model, Type and Floor side by side, Slot (max 4 / 4 / 6 by type); secondary **Availability** and primary **Issue ticket** side by side
- [x] `OutPanel`: Ticket No. and the dark **Release slot** button
- [x] `FloorMap`: segmented tabs; per section a label + "3 of 4 free" and a `grid-cols-6` tile grid; free tiles are `<button>`s that fill Type, Floor, and Slot when clicked; occupied tiles show the plate; just issued gets the accent ring; legend at the bottom with `mt-auto`
- [x] `TicketCard`: the last issued ticket, or "No ticket issued yet"
- [x] `FloorSummary`: title = the selected floor, meta "8 of 14 free", one bar per section
- [x] Availability: show "CAR on 1st Floor: slots 2, 4, 6 free" (or "No free CAR slot on 1st Floor.") and ring those tiles until the next action
- [x] Issue / Release: show the server's message in the status bar (green dot = success, red dot = error), then refresh the map
- [x] Refresh the map every 5 s with `setInterval`, cleared on unmount

## Reference

**Layout grid:** header `h-16 px-8`; `main` = `grid grid-cols-12 gap-6 px-8 py-6`; each column `col-span-12 flex flex-col gap-6 lg:col-span-N`; the last card in each column gets `flex-1` so all three columns end on one line; below 1024 px everything stacks.

| Component | Classes |
| --- | --- |
| Floor tabs | track `flex gap-1 rounded-lg bg-divider p-[3px]`; tab `h-[30px] rounded-md px-3 text-[13px] text-ink-2`; active `bg-surface font-semibold text-ink shadow-xs` |
| Slot grid | `grid grid-cols-6 gap-2` (4-slot rows leave 2 empty cells, so columns line up) |
| Free tile | `flex h-16 flex-col justify-between rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-left`; number `text-[13px] font-semibold`; "Free" `text-[11px] text-success` |
| Occupied tile | `flex h-16 flex-col justify-between rounded-lg bg-occupied px-2.5 py-2`; number `text-[13px] font-semibold text-[#374151]`; plate `text-[11px] text-ink-2` |
| Just issued | + `ring-2 ring-inset ring-accent` |
| Availability highlight | + `ring-1 ring-inset ring-accent` on free tiles |
| Ticket number | `text-[32px] font-bold tracking-tight text-accent` |
| Summary bar | track `h-1.5 overflow-hidden rounded-full bg-divider`; fill `h-full bg-accent`, `style={{ width: pct }}` |

| Token | Value |
| --- | --- |
| `bg-bg` / `bg-surface` | `#F7F8FA` / `#FFFFFF` |
| `border-line` / `border-line-strong` / `bg-divider` | `#E5E7EB` / `#D1D5DB` / `#F3F4F6` |
| `text-ink` / `text-ink-2` / `text-ink-3` | `#111827` / `#4B5563` / `#6B7280` |
| `bg-accent` | `#2563EB` (hover `#1D4ED8`) |
| `text-success` / `text-danger` | `#047857` / `#B91C1C` |

- **Tailwind gotcha:** write whole class names (`occ ? 'bg-occupied' : 'bg-surface'`). Never build them (`bg-${x}`), or Tailwind will not generate them.
- **Accessibility:** a free tile's `aria-label` is like "Car slot 2, free". The status bar already has `role="status"` and `aria-live="polite"`.
- **Times:** `new Date(ticket.timeIn).toLocaleTimeString()` shows Manila time.

## Checkpoint

Log in as a staff account created from the admin page (for example `juan`). Then: Availability → issue Car 1st Floor slot 3 → the tile turns grey with the blue ring and the ticket card shows T-000N → release it → the tile turns white.

## Done when

- [x] The full issue → release cycle works in the browser
- [x] The three columns share a top and bottom edge at 1280 px wide
- [x] Every error from the validation table shows in the status bar with a red dot
