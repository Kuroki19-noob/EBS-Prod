// store.js: the only file that touches localStorage
const KEY = 'ebs';
const load = () => JSON.parse(localStorage.getItem(KEY)) || { equipments: [], borrows: [] };
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));

function freshDb() {
  return structuredClone({ equipments: sampleEquipments, borrows: sampleBorrows });
}

function resetToSample() {
  const db = freshDb();
  save(db);                 // your save() that writes to localStorage
  return db;
}
