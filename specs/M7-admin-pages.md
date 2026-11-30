# M7 · Admin pages

**Time:** 20 min · **Clock at end:** 2:15 · **Depends on:** M2, M4, M6 · **Full spec:** [SPEC.md → REST API](SPEC.md#rest-api), [UI screens → Admin](SPEC.md#ui-screens)

## Goal

The admin can create, edit, reset, deactivate, and delete staff accounts, and view the floor map read-only, on the same grid and components as the dashboard.

## Files

| File | Change |
| --- | --- |
| `server/index.js` | 4 admin routes |
| `client/src/components/Header.jsx` | `tabs` prop: Staff accounts \| Floor map |
| `client/src/pages/AdminStaff.jsx` | Staff table + Add/Edit staff card |
| `client/src/pages/AdminMap.jsx` | Read-only map + floor summary |

## Tasks

- [ ] Routes (all `requireAuth` + `requireRole('ADMIN')`, all filtered by `role = 'STAFF'`): `GET` and `POST /api/admin/staff`, `PUT` and `DELETE /api/admin/staff/:id`
- [ ] Validation: blank field or password under 6 characters → 400; duplicate username → 409; id not a STAFF row → 404
- [ ] `Header` tabs: active tab `text-ink` with a 2 px `border-accent` underline, the other `text-ink-2`
- [ ] Staff table card (`lg:col-span-8`): Username, Full Name, Status pill, Created (local date), Actions (Edit, Reset password, Deactivate/Activate, Delete in `text-danger`); 52 px rows with `border-divider` lines
- [ ] Add staff card (`lg:col-span-4`): Username, Full Name, Password, full-width primary **Add staff**
- [ ] Edit and Reset password reuse the right card as "Edit juan" with Save and Cancel (no modal)
- [ ] Delete: show "Staff has ticket history, so the account was deactivated instead." when the server only deactivates
- [ ] `AdminMap`: `FloorMap readOnly` in `lg:col-span-9`, `FloorSummary` in `lg:col-span-3`

## Reference

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| GET | `/api/admin/staff` | — | Staff list, no password hashes |
| POST | `/api/admin/staff` | `{ username, password, fullName }` | 201 + new staff |
| PUT | `/api/admin/staff/:id` | `{ fullName?, password?, isActive? }` | Updated staff; 404 if not STAFF |
| DELETE | `/api/admin/staff/:id` | — | 204 deleted, or 200 `{ deactivated: true }`; 404 if not STAFF |

| Case | HTTP | Message |
| --- | --- | --- |
| Blank field or short password | 400 | Username, full name, and a password of at least 6 characters are required. |
| Duplicate username | 409 | Username already exists. |
| Delete staff with tickets | 200 | Staff has ticket history, so the account was deactivated instead. |
| Non-staff id | 404 | Staff account not found. |

Status pill: `rounded-full px-2 py-0.5 text-xs font-medium` + `bg-[#ECFDF5] text-success` (Active) or `bg-divider text-ink-2` (Inactive).

## Checkpoint

Create `juan` → log in as `juan` in a second browser → deactivate `juan` from the admin window → `juan`'s next action logs them out.

## Done when

- [ ] Every admin action works and shows its status message
- [ ] The admin account never appears in the list and cannot be changed
- [ ] `/admin/map` shows the live map with no clickable tiles
