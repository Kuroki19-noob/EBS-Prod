/* =====================================================================
   borrowed.js - the "Borrowed" feature in one file

   Put it in /assets/js/ so both /user/ and /admin/ pages can load it.
   It is plain JavaScript (no import/export), same style as app.js.

   How it maps to CRUD:
     Create  ->  borrowItem()
     Read    ->  getBorrowed(), getMyBorrowed(), renderBorrowed()
     Update  ->  returnItem()
     Delete  ->  removeBorrowed()

   The file has three layers. Each layer only uses the one above it
   in this file:
     1. STORAGE  the only code that touches localStorage
     2. RULES    what is allowed (an item can't be borrowed twice)
     3. SCREEN   draws the list and listens for clicks

   Later, when you add a real backend, only layer 1 has to change.
   Admin pages can call getBorrowed() to see everyone's records,
   including the returned ones.
   ===================================================================== */

const BORROWED_KEY = "borrowedItems";


/* ---------- 1. STORAGE ---------- */

function getBorrowed() {
  try {
    return JSON.parse(localStorage.getItem(BORROWED_KEY)) || [];
  } catch (error) {
    return []; // saved data was broken, so start with an empty list
  }
}

function saveBorrowed(list) {
  localStorage.setItem(BORROWED_KEY, JSON.stringify(list));
}

// Who is logged in? If your login saves something different,
// this is the ONE place to change.
function currentBorrower() {
  return (
    sessionStorage.getItem("borrower") ||
    sessionStorage.getItem("account") ||
    "user"
  );
}

function borrowItem(item, borrower = currentBorrower()) {
  const equipmentId = item.id ?? item.name;
  const list = getBorrowed();

  list.push({
    id: window.crypto?.randomUUID?.() || String(Date.now()) + Math.random(),
    equipmentId,
    name: item.name,
    category: item.category || "",
    image: item.image || "",
    borrower,
    borrowedAt: new Date().toISOString(),
    status: "borrowed",
  });

  saveBorrowed(list);
  return true;
}

// READ: what this person has right now
function getMyBorrowed(borrower = currentBorrower()) {
  return getBorrowed().filter(
    (record) => record.borrower === borrower && record.status === "borrowed"
  );
}

// UPDATE: mark one record as returned (the record stays, so reports keep history)
function returnItem(recordId) {
  const list = getBorrowed();
  const record = list.find((r) => String(r.id) === String(recordId));
  if (!record) return false;

  record.status = "returned";
  record.returnedAt = new Date().toISOString();
  saveBorrowed(list);
  return true;
}

// DELETE: remove a record completely (for example, admin cleanup)
function removeBorrowed(recordId) {
  saveBorrowed(getBorrowed().filter((r) => String(r.id) !== String(recordId)));
}


/* ---------- 3. SCREEN ---------- */

// Text from your data goes into HTML, so make it safe first.
function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Draw the Borrowed list inside the element with this id.
// Swap "borrowed-card" for one of your own card classes to reuse your styling.
function renderBorrowed(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const items = getMyBorrowed();

  if (items.length === 0) {
    container.innerHTML =
      '<p class="borrowed-empty">Nothing borrowed yet. Borrow equipment and it will show up here.</p>';
    return;
  }

  container.innerHTML = items
  .map(
    (r) => `
      <article class="equipment-card borrowed-card">
        ${
          r.image
            ? `<img class="equipment-card__image" src="${escapeHTML(r.image)}" alt="${escapeHTML(r.name)}">`
            : `<div class="equipment-card__placeholder">No image</div>`
        }
        <div class="equipment-card__content">
          <h3 class="equipment-card__title">${escapeHTML(r.name)}</h3>
          <p class="equipment-card__meta">${escapeHTML(r.category || "")}</p>
          <p>Borrowed on ${new Date(r.borrowedAt).toLocaleDateString()}</p>
          <div class="equipment-card__actions">
            <button class="equipment-button" data-id="${escapeHTML(r.id)}">Return</button>
          </div>
        </div>
      </article>`
  )
  .join("");
}

// Call this once on the page that has the Borrowed section.
function setupBorrowedPage(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // One listener handles every Return button, even ones drawn later.
  container.addEventListener("click", (event) => {
    const button = event.target.closest(".return-btn");
    if (!button) return;

    returnItem(button.dataset.id);
    renderBorrowed(containerId); // redraw so the card disappears
  });

  renderBorrowed(containerId);
  
}

 const restoreBtn = document.getElementById('restore-btn');
if (restoreBtn) {
  restoreBtn.addEventListener('click', () => {
    if (!confirm('Restore all equipment to the original sample data? Borrow records and edits will be lost.')) return;
    const db = resetToSample();
    render(db);             // the same function that draws your cards or table on page load
  });
}

