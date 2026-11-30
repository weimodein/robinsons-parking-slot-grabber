# Robinsons Parking Slot Grabber System

A web app for managing a three-floor parking lot. Staff issue parking tickets to the first free slot for a vehicle type (motorcycle, electric, or car) and release them when the vehicle leaves. An admin manages staff accounts and watches a live map of every floor.

The parking lot is held in fixed-size arrays (`lot[floor][type][slot]`), and finding, issuing, and releasing slots uses plain linear search over those arrays. The project was built for a data structures and algorithms course.

**Stack:** React 19, Vite, and Tailwind CSS v4 for the client. Node.js 22, Express 4, and SQLite (`better-sqlite3`) for the server.

## Installation

You need **Node.js 22 or newer**.

```bash
git clone https://github.com/weimodein/robinsons-parking-slot-grabber.git
cd robinsons-parking-slot-grabber
```

Start the API server, which runs on http://localhost:3001:

```bash
cd server
npm install
npm run dev
```

In a second terminal, start the client, which runs on http://localhost:5173:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 and sign in as the admin (`admin` / `admin123`). Create staff accounts from the admin page.

### Optional configuration

Copy `server/.env.example` to `server/.env` to set `PORT`, `JWT_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD`. The admin login is read only when the database is first created. To apply a new one, delete `server/parking.db*` and restart; this erases all data. Set your own `JWT_SECRET` before deploying.
