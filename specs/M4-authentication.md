# M4 · Authentication

**Time:** 15 min · **Clock at end:** 1:05 · **Depends on:** M2 · **Full spec:** [SPEC.md → Users and roles](SPEC.md#users-and-roles), [REST API](SPEC.md#rest-api), [UI screens → Login](SPEC.md#ui-screens)

## Goal

Admin and staff log in, get a JWT, and land on their own page. Every protected request checks the token **and** that the account is still active.

## Files

| File | Change |
| --- | --- |
| `server/auth.js` | `login`, `requireAuth`, `requireRole` |
| `server/index.js` | `POST /api/auth/login` |
| `client/src/api.js` | Fetch wrapper (the commented version is ready to uncomment) |
| `client/src/pages/Login.jsx` | Wire the form; remove the M1 badge |
| `client/src/App.jsx` | Role guard |

## Tasks

- [x] `login(username, password)`: wrong user or password → 401 `Invalid username or password.`; `is_active = 0` → 403 `This account is deactivated.`; else `jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '8h' })`
- [x] `requireAuth`: read `Authorization: Bearer <token>`; missing, invalid, or expired → 401 `Session expired. Please log in again.`; load the user with `findUserById`; missing or inactive → 403 `This account is deactivated.`; set `req.user`
- [x] `requireRole(role)`: wrong role → 403 `You do not have access to this page.`
- [x] `POST /api/auth/login` returns `{ token, user: { id, fullName, role } }`
- [x] `api.js`: add the Bearer token; on 401, or on 403 "deactivated", clear `localStorage` and go to `/login`
- [x] `Login.jsx`: controlled inputs, submit on Enter, store `token` and `user` in `localStorage`, redirect STAFF → `/dashboard` and ADMIN → `/admin/staff`, show the error line in `text-[13px] text-danger`
- [x] `App.jsx` guard: logged out → `/login`; STAFF on an admin page → `/dashboard`; ADMIN on `/dashboard` → `/admin/staff`

## Reference

- The server checks `is_active` on **every** request, not just at login, so a deactivation takes effect at once.
- The token payload holds only `{ id, role }`. The name and active flag come from the database each time.
- Login layout: a centred 400 px `Card` on `bg-bg`. At the top are the logo mark, "Robinsons Parking", and "Slot Grabber" (`text-ink-3`). Then Username, Password, and a full-width primary **Log in** button.

| Case | HTTP | Message |
| --- | --- | --- |
| Wrong login | 401 | Invalid username or password. |
| Token expired or missing | 401 | Session expired. Please log in again. |
| Account deactivated | 403 | This account is deactivated. |
| Wrong role | 403 | You do not have access to this page. |

## Checkpoint

- `admin` / `admin123` lands on `/admin/staff` (still a TODO page)
- A wrong password shows the red error line
- Typing `/dashboard` while logged in as admin redirects to `/admin/staff`

## Done when

- [x] Login works for `admin` (→ `/admin/staff`) and a staff account created from the admin page, for example `juan` (→ `/dashboard`)
- [x] The token is sent on every API call
- [x] The guard redirects every role correctly
