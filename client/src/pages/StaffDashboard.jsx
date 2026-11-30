import { useCallback, useEffect, useState } from 'react';
import { api, getUser } from '../api.js';
import { ordinal, spaceLabel } from '../format.js';
import Header from '../components/Header.jsx';
import InPanel from '../components/InPanel.jsx';
import OutPanel from '../components/OutPanel.jsx';
import FloorMap from '../components/FloorMap.jsx';
import TicketCard from '../components/TicketCard.jsx';
import FloorSummary from '../components/FloorSummary.jsx';
import { StatusBar } from '../components/ui.jsx';

const EMPTY_FORM = { plateNo: '', model: '', type: '', floor: '', slot: '' };

// Spec: specs/M6-staff-dashboard.md
export default function StaffDashboard() {
  const user = getUser();
  const [map, setMap] = useState(null); // from GET /api/parking/map
  const [floor, setFloor] = useState(1); // floor tab
  const [form, setForm] = useState(EMPTY_FORM);
  const [ticket, setTicket] = useState(null); // last ticket issued
  const [justIssued, setJustIssued] = useState(null); // its ticket number, for the accent ring
  const [highlight, setHighlight] = useState(null); // free slots found by View Availability
  const [status, setStatus] = useState({ message: '', kind: 'success' });

  const say = (message, kind = 'success') => setStatus({ message, kind });

  // A failed background refresh is ignored; the next one tries again.
  const refresh = useCallback(async () => {
    try {
      setMap(await api('/parking/map'));
    } catch {
      /* keep the last map */
    }
  }, []);

  // Load now, then every 5 s; the interval is cleared on unmount.
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [refresh]);

  // Clicking a free tile fills Type, Floor, and Slot.
  function pick(type, tileFloor, slot) {
    setForm({ ...form, type, floor: String(tileFloor), slot: String(slot) });
  }

  async function checkAvailability() {
    setHighlight(null);
    try {
      const { free } = await api(`/parking/availability?floor=${encodeURIComponent(form.floor)}&type=${encodeURIComponent(form.type)}`);
      const where = `${form.type} on ${ordinal(Number(form.floor))} Floor`;
      if (free.length === 0) {
        say(`No free ${form.type} slot on ${ordinal(Number(form.floor))} Floor.`);
      } else {
        say(`${where}: slots ${free.join(', ')} free`);
        setFloor(Number(form.floor)); // show the floor that was checked
        setHighlight({ floor: Number(form.floor), type: form.type, slots: free });
      }
    } catch (e) {
      say(e.message, 'error');
    }
  }

  async function issue() {
    setHighlight(null);
    try {
      const record = await api('/parking/issue', { method: 'POST', body: form });
      setTicket(record);
      setJustIssued(record.ticketNo);
      setFloor(record.floor);
      setForm({ ...form, plateNo: '', model: '', slot: '' });
      say(`Ticket ${record.ticketNo} issued: ${spaceLabel(record)}.`);
      refresh();
    } catch (e) {
      say(e.message, 'error');
    }
  }

  // Returns true on success so OutPanel can clear its field.
  async function release(ticketNo) {
    setHighlight(null);
    try {
      const record = await api('/parking/release', { method: 'POST', body: { ticketNo } });
      setJustIssued(null);
      say(`Slot released: ${spaceLabel(record)} is now available.`);
      refresh();
      return true;
    } catch (e) {
      say(e.message, 'error');
      return false;
    }
  }

  return (
    <div className="min-h-screen bg-bg font-sans text-ink">
      <Header user={user} />
      <main className="grid grid-cols-12 gap-6 px-8 py-6">
        <div className="col-span-12 flex flex-col gap-6 lg:col-span-3">
          <InPanel form={form} setForm={setForm} onAvailability={checkAvailability} onIssue={issue} />
          <OutPanel className="flex-1" onRelease={release} />
        </div>
        <div className="col-span-12 flex flex-col gap-6 lg:col-span-6">
          <FloorMap
            className="flex-1"
            map={map}
            floor={floor}
            setFloor={setFloor}
            justIssued={justIssued}
            highlight={highlight}
            onPick={pick}
          />
        </div>
        <div className="col-span-12 flex flex-col gap-6 lg:col-span-3">
          <TicketCard ticket={ticket} />
          <FloorSummary className="flex-1" map={map} floor={floor} />
        </div>
        <StatusBar message={status.message} kind={status.kind} />
      </main>
    </div>
  );
}
