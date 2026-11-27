# PlateShare - Smart Food Waste & Donation Management System
SE1001 - Introduction to Software Engineering, FAST-NUCES, Fall 2026

## How to run
Just open `index.html` in a browser (or use the VS Code "Live Server" extension). No installation or backend needed.
Data is stored in the browser's localStorage. To reset all data, clear site data for the page.

## Demo accounts
| Role  | Email                  | Password |
|-------|------------------------|----------|
| Admin | admin@plateshare.com   | admin123 |
| Donor | donor@plateshare.com   | donor123 |

Two pending users (Hope NGO, Sara Ahmed) are pre-loaded so the admin can try Approve/Reject.
Donors are approved automatically at registration and go straight to their dashboard. NGO and Driver accounts register as *pending* and can log in only after the admin verifies them.

## Features
- Register with role selection, Login (shows an "awaiting approval" message to pending users)
- Donor: dashboard stats, add / edit / delete listing, my listings with status filter, listing details with status timeline
- Admin: dashboard, pending requests, approve / reject users, manage users (search + role/status filters)
- Form validation (empty fields, email format, password length, quantity > 0, expiry in the future, pickup before expiry)
- Role-based access: a donor cannot open admin pages and vice versa

## Folder structure
```
index.html          Landing page
pages/              All other screens
css/                style.css (shared), auth.css, donor.css, admin.css
js/                 storage.js, validation.js, ui.js, main.js, auth.js, donor.js, admin.js
```

## Notes
- Passwords are stored in plain text in localStorage because this is a front-end-only demo. A real system would hash them on a server.
- NGO and Driver dashboards belong to the second member's modules and are not included in this build.
