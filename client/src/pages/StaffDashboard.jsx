// TODO (M6): the staff dashboard grid. Spec: specs/M6-staff-dashboard.md
//
// <div className="min-h-screen bg-bg font-sans text-ink">
//   <Header />
//   <main className="grid grid-cols-12 gap-6 px-8 py-6">
//     <div className="col-span-12 flex flex-col gap-6 lg:col-span-3">  <InPanel /> <OutPanel className="flex-1" /> </div>
//     <div className="col-span-12 flex flex-col gap-6 lg:col-span-6">  <FloorMap className="flex-1" /> </div>
//     <div className="col-span-12 flex flex-col gap-6 lg:col-span-3">  <TicketCard /> <FloorSummary className="flex-1" /> </div>
//     <StatusBar message={status.message} kind={status.kind} />
//   </main>
// </div>
//
// State kept here: map (from GET /api/parking/map), floor tab, form fields, last ticket, highlighted free slots, status.
// Refresh the map after every action and every 5 s (setInterval, cleared on unmount).

export default function StaffDashboard() {
  return <div className="p-8 font-sans text-ink-2">TODO (M6): Staff dashboard</div>;
}
