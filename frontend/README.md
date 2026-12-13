# Evently frontend

The React/Vite frontend uses the Express API for event discovery, authentication, bookings, and admin event management.

## Run locally

1. Start the backend by following the setup instructions in the repository [README](../README.md).
2. From this directory, install dependencies and start Vite:

   ```sh
   npm install
   npm run dev
   ```

3. The API defaults to `http://localhost:5000/api`. To use another backend URL, create a frontend `.env` file:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

Use `npm run build` for a production build and `npm run lint` to check the source.

## Features

- Public upcoming-event listing, search and filters, and event details.
- Account registration/login, persisted bearer-token sessions, and current-user restoration.
- Authenticated ticket booking, personal booking history, and booking cancellation.
- Admin-only event listing, creation, updates, deletion, adding seats, and booking reports/CSV exports.

Admin routes are role-gated in the UI and every privileged request is independently authorized by the backend. Event posters, newsletter subscriptions, payments, and password reset are not provided by the current backend API.

## Structure

- `src/api/api.js` — API client, response formatting, and bearer-token handling
- `src/context/AuthContext.jsx` — authenticated user/session lifecycle
- `src/components/` — one module per shared component; `index.jsx` re-exports them for grouped imports
- `src/pages/` — event discovery/details, authentication, bookings, and admin screens
- `src/db/categories.js` — backend-supported event categories
- `src/utils/` — shared display formatting helpers
- `src/App.jsx` — routes and protected-page boundaries
