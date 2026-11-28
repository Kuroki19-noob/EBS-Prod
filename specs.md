# EBS-Prod — Project specifications

## 1. Purpose

Build a beginner-friendly front-end practice project that demonstrates equipment inventory CRUD and displays equipment data as cards. The current implementation is a browser-only prototype.

## 2. Users and capabilities

### Admin (prototype role)

- View all equipment records.
- Add an equipment record with a name, category, total quantity, and optional image URL.
- Edit an existing record.
- Delete a record after confirmation.
- See the number of available and borrowed units.

### Borrower (prototype role)

- View the same equipment records as cards.
- See category and available quantity.
- Borrow one unit while at least one unit is available.
- See borrowing disabled when no units remain.

> Role labels are for page organization only. The current static site has no secure authentication or role authorization.

## 3. Equipment data

| Field | Type | Rules |
| --- | --- | --- |
| `id` | string | Stable identifier; generated when a record is created. |
| `name` | string | Required, trimmed, non-empty. |
| `category` | string | Required, trimmed, non-empty. |
| `total` | integer | Required; zero or greater. |
| `available` | integer | Zero or greater and no greater than `total`. |
| `image` | string | Optional image URL/path. |

Invariant: `0 <= available <= total`. Units currently borrowed are `total - available`. Editing total must not make it less than the number already borrowed.

## 4. Functional requirements

1. The store initializes sample records when no saved records exist.
2. Equipment changes are stored in browser `localStorage` and persist after refresh in the same browser and origin.
3. Both pages read records from the same store API; they must not contain independent hard-coded inventory lists.
4. The admin page supports Create, Read, Update, and Delete by stable ID.
5. The user page renders one card per record from current store data.
6. Borrowing decreases availability by exactly one and never allows availability below zero.
7. The UI rerenders after successful data changes and shows useful validation/error feedback.
8. User-entered text is inserted as text rather than parsed as HTML.
9. Empty states and zero-availability states are understandable and accessible.

## 5. Non-functional requirements

- Keep HTML structure, CSS presentation, and JavaScript behavior in separate files.
- Use readable names and small functions with one responsibility.
- Use semantic forms, labels, buttons, and live status feedback.
- Keep the layout usable on narrow screens.
- Avoid claiming that localStorage provides shared or secure persistence.

## 6. Out of scope for this prototype

- Shared inventory across devices or users.
- Real login, secure admin permissions, or personal account data.
- A backend API or database.
- Borrower identity, due dates, returns, and borrowing history.
- Production-grade image upload and image hosting.

## 7. Acceptance checks

- An admin can create, see, update, and delete an equipment item.
- The user page reflects the same saved items in the same browser.
- A refresh does not lose local demo data.
- An item with zero available quantity cannot be borrowed.
- Invalid values are rejected and do not corrupt the stored records.
- Decreasing total below the borrowed quantity is rejected.

## 8. Suggested next steps

1. Add a return flow and borrowing records that identify each loan.
2. Add automated tests for store validation and CRUD transitions.
3. Replace localStorage with a small API and database for shared data.
4. Add server-side authentication and authorization before allowing real admin operations.
5. Add accessible confirmation dialogs and richer form feedback.
