# Project documentation and learning guide

## What the project does

EBS-Prod is a front-end practice project for an equipment borrowing system. The admin equipment page can create, read, update, and delete equipment records. The user borrowing page reads the same records and lets a visitor borrow one available unit.

At this stage, the browser's `localStorage` is the data store. Data is saved only in the current browser on the current device. It is not a server database, does not synchronize between people, and must not be used to protect real equipment or personal information.

## Run it

1. Download or clone the repository.
2. Open the repository folder in your editor.
3. Start a local web server from the repository root (for example, VS Code Live Server).
4. Visit `/admin/equipments/` to manage the equipment or `/user/borrow/` to view and borrow it.
5. Use the same browser and origin for both pages so they share the same `localStorage`.

Opening a page directly as `file://` can break the root-relative URLs used for CSS, images, and scripts.

## Where to look

- `admin/equipments/index.html` — admin form and equipment-card container.
- `user/borrow/index.html` — user equipment-card container.
- `assets/js/equipment-store.js` — the data model and all localStorage reads/writes.
- `assets/js/equipment-admin.js` — admin form, card rendering, edit and delete interactions.
- `assets/js/equipment-cards.js` — user card rendering and borrow interaction.
- `assets/css/equipment.css` — shared layout and card styles.
- `assets/js/app.js` — existing navigation and page greeting behavior.

## How the logic works

### 1. Data is separate from the page

Each equipment record has an `id`, `name`, `category`, `total`, `available`, and optional `image` URL. JavaScript stores records as objects, for example:

```js
{
  id: "sample-rake",
  name: "Rake",
  category: "Garden tools",
  total: 3,
  available: 2,
  image: "/assets/images/eqimg.jpg"
}
```

The `id` identifies a record even if its name changes. `total` is how many units exist; `available` is how many can still be borrowed. The difference (`total - available`) is currently borrowed.

### 2. One store owns the data

`equipment-store.js` exposes a small API: `getAll`, `create`, `update`, `remove`, and `borrow`. The admin and user scripts call this API rather than maintaining separate copies of the equipment list. On the first visit it creates sample records. Later reads load the saved JSON from `localStorage`.

### 3. A page renders from the data

The page starts with an empty container. A render function reads the records, creates the necessary HTML elements, fills in their text, and places them in the container. When data changes, the script reads it again and renders the cards again. This is the key connection: **data → render function → cards on screen**.

The scripts use `textContent` for names and categories so that text entered into the form is displayed as text, not interpreted as HTML.

### 4. CRUD flow

- **Create:** submit the form with no record being edited → validate the fields → add a record → save → render again.
- **Read:** load records from the store → render one card per record.
- **Update:** click Edit → copy that record into the form → submit → update that record by its stable `id` → save → render again.
- **Delete:** click Delete and confirm → remove the record by `id` → save → render again.

A useful way to learn this is to follow one button from its event listener to the store method, then to the render call.

### 5. Borrow flow

The user page disables Borrow when `available` is zero. When clicked, it asks the store to reduce `available` by one, saves the changed records, and renders again. The store checks availability too; a disabled button alone is not enough to protect the data.

## Flaws and important limitations to understand

1. **The old documentation file was not documentation.** It contained disconnected HTML fragments and sample object snippets, with no explanation of where they belonged or what called them. It has been replaced with a beginner-oriented map and flow.
2. **The old equipment data was hard-coded in a page script.** That made it easy for the admin and user pages to show different data. Both pages now use one store module.
3. **The previous table render used `Object.values(...).forEach((item, key) => ...)`.** The second callback argument is an array index, not an object key. That could make `data-key` refer to the wrong record. The current version uses stable record IDs.
4. **Availability was duplicated as strings such as `True` and `False`.** It could get out of sync with quantity. The current UI derives available/unavailable status from the numeric `available` value instead.
5. **A render should not be the data model.** Rebuilding cards from the store after a change is predictable; changing random text directly in the DOM is not persistent and can leave the display inconsistent.
6. **localStorage is not a backend or an authorization system.** Anyone using the same browser can edit its stored data, and each user has a separate copy. A real shared system needs a server API, a database, authentication, and server-side authorization/validation.
7. **Existing login/role UI is not proof of security.** Hiding a link or storing a role in browser storage cannot prevent someone from loading a page or changing browser data. Do not treat this static prototype as secure.

## Beginner learning sequence

1. Learn `const`, objects, arrays, functions, and `if` statements.
2. Learn DOM selection (`getElementById`), event listeners, and form submission.
3. Trace `getAll()` → `renderEquipmentCards()` to see how data becomes a card.
4. Trace Create, then Read, Update, and Delete one at a time.
5. Use the browser developer tools: inspect the Console, Elements, and Application/Storage panels.
6. Change one thing at a time and test empty names, zero availability, refresh, edit, and delete.
7. After the front end is clear, learn `fetch`, HTTP methods, a backend API, and a database.

## Manual test checklist

- The first visit shows sample equipment on both pages.
- Add an equipment item; it appears on the admin page and user page.
- Refresh and confirm it remains in that browser.
- Edit its name, category, and total; confirm the card changes.
- Lower the total below the quantity already borrowed; the update should be rejected.
- Borrow an item; its available count falls by one on the user page.
- Borrow the last unit; the button becomes disabled.
- Delete an item; it disappears from the admin and user pages.
- Try an empty name and invalid/non-negative quantity values.

For formal requirements and future work, see [specs.md](specs.md).
