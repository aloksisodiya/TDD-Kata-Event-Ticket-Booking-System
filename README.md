# TDD Kata: Event Ticket Booking System

Evently is a React frontend integrated with an Express, MongoDB, and JWT-authenticated API.

## Backend setup

1. Install backend dependencies:

   ```sh
   cd backend
   npm install
   ```

2. Copy `.env.sample` to `.env` and set `MONGO_URI`, a strong `JWT_SECRET`, and admin credentials. The local frontend origin and port have development defaults.
3. Use a MongoDB replica set; ticket booking and cancellation use transactions. For local MongoDB, start it with replica-set name `rs0` and initialize the replica set before running the API.
4. Start the API and create the administrator account:

   ```sh
   npm run seed:admin
   npm run dev
   ```

The API listens on port `5000` by default. `FRONTEND_ORIGIN` can be set for a deployed frontend.

## Frontend setup

Follow [frontend/README.md](frontend/README.md). The default API base is `http://localhost:5000/api`; set `VITE_API_URL` to override it.

## API capabilities

- `POST /api/auth/register`, `POST /api/auth/login`, and authenticated `GET /api/auth/me`
- `GET /api/events`, `GET /api/events/search`, and `GET /api/events/:id`
- Admin-only event list/create/update/delete/add-seats endpoints
- Authenticated event booking, personal bookings, and cancellation
- Admin-only booking reports

Payments, newsletter subscriptions, event posters/descriptions, and password reset are outside the current API.
