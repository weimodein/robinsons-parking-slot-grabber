# M1 · Project scaffold

**Time:** 15 min · **Clock at end:** 0:15 · **Depends on:** nothing · **Full spec:** [SPEC.md → Tech stack](SPEC.md#tech-stack-and-project-structure)

## Goal

Both apps run. The client talks to the server through the Vite proxy, and Tailwind with the design tokens works.

## Already in the template

- `server/package.json` with every server dependency and the `dev` (nodemon) script
- `server/index.js` with Express, `cors()`, `express.json()`, `GET /api/health`, and `listen(3001)`
- `client/package.json`, `client/vite.config.js` (React + Tailwind plugins, `/api` proxy → `:3001`)
- `client/index.html` with the Inter `<link>`
- `client/src/index.css` with `@import "tailwindcss";` and the full `@theme` block
- `client/src/pages/Login.jsx` showing a blue "Tailwind is working" badge

## Files

| File | Change |
| --- | --- |
| — | No code to write. Install, run, and check. |

## Tasks

- [ ] Check `node -v` is **22 or newer** (`better-sqlite3` 13 needs it)
- [ ] `cd server && npm install && npm run dev` → `API on http://localhost:3001`
- [ ] `cd client && npm install && npm run dev` → open http://localhost:5173
- [ ] `/login` shows the card with the blue **Tailwind is working** badge in Inter
- [ ] Optional: `cp server/.env.example server/.env` (the dev defaults also work without it)

## Reference

```js
// client/vite.config.js
plugins: [react(), tailwindcss()],
server: { proxy: { '/api': 'http://localhost:3001' } },
```

- No `tailwind.config.js` or PostCSS config: Tailwind v4 reads tokens from `@theme` in `index.css`.
- Port 3001, not 5000: port 5000 is taken by AirPlay on macOS.

## Checkpoint

In the browser console on http://localhost:5173:

```js
await (await fetch('/api/health')).json()   // → { ok: true }
```

## Done when

- [ ] Both dev servers run without errors
- [ ] `/api/health` answers through the proxy
- [ ] The badge is blue (`bg-accent` = `#2563EB`)
