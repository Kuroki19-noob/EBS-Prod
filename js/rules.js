// rules.js: pure logic. It returns { ok, error } and never calls alert() or touches the page.
function borrow(db, equipmentId, userId, quantity) {
  const item = db.equipments.find(equipment => equipment.id === equipmentId);
  if (!item) return { ok: false, error: 'Equipment not found' };
  if (!Number.isInteger(quantity) || quantity < 1) return { ok: false, error: 'Quantity must be 1 or more' };
  if (quantity > item.available) return { ok: false, error: 'Not enough stock' };
  if (db.borrows.some(borrowed => borrowed.equipmentId === equipmentId && borrowed.userId === userId && borrowed.status === 'borrowed'))
    return { ok: false, error: 'You already borrowed this item' };

  item.available -= quantity;
  db.borrows.push({ id: crypto.randomUUID(), equipmentId, userId, quantity,
                    status: 'borrowed', borrowedAt: Date.now() });
  return { ok: true };
}

function giveBack(db, borrowId) {
  const record = db.borrows.find(borrowed => borrowed.id === borrowId);
  if (!record || record.status !== 'borrowed') return { ok: false, error: 'Nothing to return' };
  db.equipments.find(equipment => equipment.id === record.equipmentId).available += record.quantity;
  record.status = 'returned';
  record.returnedAt = Date.now();
  return { ok: true };
}

// every action follows the same loop: load -> change -> save -> redraw
const db = load();
const result = borrow(db, id, userId, 1);
if (result.ok) { save(db); render(db); } else { showMessage(result.error); }