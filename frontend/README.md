# Evently frontend

Evently is a responsive event-discovery and ticket-booking UI built with React, Vite, Tailwind CSS, React Router, and Lucide icons. It is a frontend-only preview: the screens use static mock data and do not call the backend or process real accounts, bookings, or payments.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` for a production build and `npm run lint` to check the source.

## Structure

- `src/components/` — shared navigation, cards, buttons, forms, badges, dialogs, and dashboard components
- `src/pages/` — discovery, event details, login/register, bookings, and admin screens
- `src/api/` — mock data access functions; replace these with backend requests when integrating
- `src/db/` — static event, booking, category, and dashboard data
- `src/utils/` — shared display formatting helpers
- `src/App.jsx` — client-side route setup

All booking, authentication, and admin actions are demonstrations backed by local component state only.
