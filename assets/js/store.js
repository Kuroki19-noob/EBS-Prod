// store.js: the only file that touches localStorage
const KEY = 'ebs';
const load = () => JSON.parse(localStorage.getItem(KEY)) || { equipments: [], borrows: [] };
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));

