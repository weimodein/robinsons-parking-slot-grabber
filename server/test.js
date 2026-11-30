// Quick test for the array engine. Run: npm run test:lot
// Spec: specs/M3-array-engine.md (checkpoint)
// Tip: delete parking.db first so the lot starts empty.

// TODO (M3): uncomment once parkingLot.js is done
// const lot = require('./parkingLot');
//
// function expect(label, fn, status) {
//   try { const out = fn(); console.log(status ? `FAIL ${label}: expected ${status}` : `ok   ${label}`, out ?? ''); }
//   catch (e) { console.log(e.status === status ? `ok   ${label} → ${e.status} ${e.message}` : `FAIL ${label} → ${e.status} ${e.message}`); }
// }
//
// const car = { plateNo: 'XYZ 7788', model: 'Toyota Vios', type: 'CAR', floor: 1, slot: 3 };
// let t;
// expect('availability 1F CAR = 1..6', () => lot.viewAvailability(1, 'CAR'));
// expect('issue Car 1F slot 3',        () => (t = lot.issueTicket(car, 1)));
// expect('issue slot 3 again → 409',   () => lot.issueTicket({ ...car, plateNo: 'ABC 1234' }, 1), 409);
// expect('Car slot 7 → 400',           () => lot.issueTicket({ ...car, plateNo: 'NEW 1', slot: 7 }, 1), 400);
// expect('slot 2.5 → 400',             () => lot.issueTicket({ ...car, plateNo: 'NEW 2', slot: 2.5 }, 1), 400);
// expect('floor 4 → 400',              () => lot.viewAvailability(4, 'CAR'), 400);
// expect('release it',                 () => lot.releaseSlot(t.ticketNo, 1));
// expect('release again → 404',        () => lot.releaseSlot(t.ticketNo, 1), 404);

console.log('TODO (M3): fill in test.js');
