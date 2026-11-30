import { useCallback, useEffect, useState } from 'react';
import { api, getUser } from '../api.js';
import Header from '../components/Header.jsx';
import FloorMap from '../components/FloorMap.jsx';
import FloorSummary from '../components/FloorSummary.jsx';

// Read-only floor map for the admin. Spec: specs/M7-admin-pages.md
export default function AdminMap() {
  const user = getUser();
  const [map, setMap] = useState(null);
  const [floor, setFloor] = useState(1);

  const refresh = useCallback(async () => {
    try {
      setMap(await api('/parking/map'));
    } catch {
      /* keep the last map */
    }
  }, []);

  // Live map: load now, then every 5 s; the interval is cleared on unmount.
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [refresh]);

  return (
    <div className="min-h-screen bg-bg font-sans text-ink">
      <Header user={user} tabs />
      <main className="grid grid-cols-12 gap-6 px-8 py-6">
        <div className="col-span-12 flex flex-col gap-6 lg:col-span-9">
          <FloorMap className="flex-1" readOnly map={map} floor={floor} setFloor={setFloor} />
        </div>
        <div className="col-span-12 flex flex-col gap-6 lg:col-span-3">
          <FloorSummary className="flex-1" map={map} floor={floor} />
        </div>
      </main>
    </div>
  );
}
