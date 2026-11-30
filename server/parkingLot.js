// The array data structure and the 3 algorithms.
// Spec: specs/M3-array-engine.md
const FLOORS = 3;
const TYPES = ['MOTORCYCLE', 'ELECTRIC', 'CAR'];
const CAPACITY = { MOTORCYCLE: 4, ELECTRIC: 4, CAR: 6 };

// lot[floorIndex][type] = fixed-size array, null = empty slot
const lot = Array.from({ length: FLOORS }, () => ({
  MOTORCYCLE: new Array(CAPACITY.MOTORCYCLE).fill(null),
  ELECTRIC: new Array(CAPACITY.ELECTRIC).fill(null),
  CAR: new Array(CAPACITY.CAR).fill(null),
}));

// ---- Helpers ----
// TODO (M3): err(message, status)       → Error with .status
// TODO (M3): ordinal(1)                 → '1st'
// TODO (M3): spaceLabel(record)         → '1st Floor > CAR > Slot 3'
// TODO (M3): normalizeTicketNo('7')     → 'T-0007'  (also 'T-7', 't-0007')

// ---- Algorithms ----
// TODO (M3): getSection(floor, type)                 validates, returns lot[floor - 1][type]
// TODO (M3): viewAvailability(floor, type)           linear search → { free: [..], total }
// TODO (M3): findByPlate(plateNo)                    linear search over all 42 slots
// TODO (M3): issueTicket(input, staffId)             validate → full? → occupied? → plate? → DB first → array
// TODO (M3): releaseSlot(ticketNo, staffId)          linear search → DB first → clear index

// ---- Startup + map ----
// TODO (M3): loadFromDb()   place every ACTIVE ticket at lot[floor - 1][type][slot - 1]
// TODO (M3): getMap()       → [{ floor: 1, MOTORCYCLE: [...], ELECTRIC: [...], CAR: [...] }, ...]

module.exports = { FLOORS, TYPES, CAPACITY, lot };
