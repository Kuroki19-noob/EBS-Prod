# EBS-Prod

A small Equipment Borrowing System project for practicing front-end CRUD with HTML, CSS, and JavaScript.

## Run the project

Serve the repository from its root directory (for example, with the VS Code Live Server extension). Do not open the HTML files directly with `file://`, because the pages use root-relative asset paths such as `/assets/css/style.css`.

- Guest landing page: `/guest/dashboard/`
- Admin equipment CRUD: `/admin/equipments/`
- Borrow equipment: `/user/borrow/`

The current demo stores equipment in the browser's `localStorage`. It is only saved in that browser and is not shared with other users or devices. This is a learning prototype, not a secure multi-user application. Read [documentation.md](documentation.md) for how the code works and [specs.md](specs.md) for the intended behavior and next steps.
