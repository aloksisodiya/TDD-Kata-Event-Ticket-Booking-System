# Event Ticket Booking System

Evently is a full-stack event discovery and ticket booking application. Visitors can browse and search upcoming events, view event details, create an account, and book tickets. Signed-in users can review and cancel their bookings. Administrators can manage events and review booking activity.

The project is split into:

- **Frontend:** React 19, Vite, React Router, Lucide icons, and Tailwind CSS tooling.
- **Backend:** Express 5 REST API with MongoDB/Mongoose persistence and JWT-based authentication.
- **Authorization:** User routes require a valid bearer token; event management and admin booking reports additionally require the `admin` role. Authorization is enforced by the API, not only by frontend route guards.

## Application screenshots

### Event discovery

![Evently event discovery and event listing](./frontend/public/screenshots/evently-home.png)

### Event details and ticket booking

![Evently event details and booking panel](./frontend/public/screenshots/evently-event-details.png)

### Sign in

![Evently sign-in page](./frontend/public/screenshots/evently-login.png)

## Features

- Browse upcoming events and search/filter by name, venue, category, date, and ticket price.
- View event details and current seat availability.
- Register, sign in, restore authenticated sessions, and sign out.
- Book available tickets and view/cancel personal bookings.
- Admin dashboard with event creation, editing, deletion, and seat inventory updates.
- Admin booking reports and CSV exports.
- MongoDB transactions for booking and cancellation inventory changes.

Payments, event image/description uploads, newsletter subscriptions, and password reset are not part of the current API.

## Requirements

- Node.js `20.19+` or `22.12+` (Vite 8 requirement).
- npm.
- MongoDB configured as a **replica set**. Ticket bookings and cancellations use MongoDB transactions, which require a replica set. MongoDB Atlas clusters are replica sets; a local MongoDB server must be initialized as one.

## Run locally

Run the backend and frontend in separate terminals.

### 1. Configure MongoDB

Use either MongoDB Atlas or a local MongoDB replica set named `rs0`.

For a local Windows development database, create a data directory and start `mongod` in a terminal:

```powershell
New-Item -ItemType Directory -Force C:\data\evently
mongod --replSet rs0 --dbpath C:\data\evently
```

In another terminal, initialize the replica set once:

```powershell
mongosh --eval "rs.initiate()"
```

For Atlas, use the connection string supplied by Atlas and ensure the database user and network access rules are configured. Percent-encode reserved characters in the connection-string password.

An Atlas URI generally has this form; use the exact URI provided for your cluster:

```text
mongodb+srv://<database-user>:<url-encoded-password>@<cluster-host>/evently
```

### 2. Configure and start the backend

In PowerShell:

```powershell
Set-Location backend
Copy-Item .env.sample .env
```

Edit `backend/.env` and set:

| Variable | Description |
| --- | --- |
| `PORT` | API port; defaults to `5000`. |
| `MONGO_URI` | MongoDB replica-set connection string. The sample is for local `rs0`. |
| `JWT_SECRET` | A long, random secret used to sign authentication tokens. |
| `FRONTEND_ORIGIN` | Exact frontend origin allowed by CORS; defaults to `http://localhost:5173`. |
| `ADMIN_EMAIL` | Email for the initial seeded administrator account. |
| `ADMIN_PASSWORD` | Password for the initial seeded administrator account. |

To generate a random JWT secret locally, run this from PowerShell and copy the output into `JWT_SECRET`:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Keep `.env` private and do not commit real credentials. Install dependencies, seed the administrator once, then start the API:

```powershell
npm install
npm run seed:admin
npm run dev
```

The API is available at `http://localhost:5000/api`. The seed script creates an account named **System admin** with the `admin` role if `ADMIN_EMAIL` does not already exist. If the account already exists, the script leaves its name, role, and password unchanged.

### 3. Configure and start the frontend

In a second PowerShell terminal:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (by default, `http://localhost:5173`). The frontend API base defaults to `http://localhost:5000/api`.

To use a different backend URL, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart Vite after changing frontend environment variables. When changing the frontend host or port, update `FRONTEND_ORIGIN` in `backend/.env` to match it exactly; for example, `localhost` and `127.0.0.1` are different origins.

## Validation commands

Run these from the `frontend` directory:

```powershell
npm run lint
npm run build
```

## API overview

All routes are prefixed with `/api`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create a user account. |
| `POST` | `/auth/login` | Public | Sign in and receive a JWT. |
| `GET` | `/auth/me` | Authenticated | Get the current account and role. |
| `GET` | `/events` | Public | List upcoming events. |
| `GET` | `/events/search` | Public | Search/filter upcoming events. |
| `GET` | `/events/:id` | Public | Get event details. |
| `GET` | `/events/admin` | Admin | List events for administration. |
| `POST` | `/events` | Admin | Create an event. |
| `PUT` / `DELETE` | `/events/:id` | Admin | Update or delete an event. |
| `POST` | `/events/:id/add-seats` | Admin | Increase event seat inventory. |
| `POST` | `/events/:id/book` | Authenticated | Book tickets. |
| `GET` | `/bookings/me` | Authenticated | List the signed-in user’s bookings. |
| `POST` | `/bookings/:id/cancel` | Authenticated owner | Cancel an owned booking. |
| `GET` | `/bookings/admin` | Admin | List bookings across users. |

Authenticated API calls use `Authorization: Bearer <token>`.

## Project layout

```text
backend/
  src/
    config/       MongoDB connection
    controller/   HTTP request handlers
    middleware/   Authentication, authorization, and error handling
    models/       Mongoose schemas
    routes/       API route definitions
    services/     Business logic
    scripts/      Administrator seed script
frontend/
  src/
    api/          Backend API client and response formatting
    components/   Reusable UI components (one component per file)
    context/      Authentication state and hooks
    pages/        Event, auth, booking, and admin screens
    utils/        Formatting helpers
  public/
    screenshots/  README application screenshots
prompts/
  AI_Chat_History.md  AI assistance conversation record
```

## Troubleshooting

- **`JWT_SECRET must be set`:** Check that `backend/.env` exists and contains a non-empty `JWT_SECRET`.
- **MongoDB transaction/replica-set errors:** Initialize the local server as replica set `rs0`, or connect to a replica-set-enabled Atlas cluster.
- **MongoDB authentication or connection errors:** Verify `MONGO_URI`, Atlas database credentials, password URL encoding, and Atlas network access.
- **CORS errors:** Set `FRONTEND_ORIGIN` to the exact origin displayed by Vite, then restart the backend.
- **Admin cannot open admin pages:** Confirm the account has the `admin` role. Public registration creates regular users; the seed script creates the initial admin account only if its email is new.

## My AI Usage

I used GitHub Copilot as an AI coding assistant during development to help inspect the existing application, connect frontend screens to the backend API, implement authentication and role-protected flows, split reusable components into separate files, improve typography, troubleshoot configuration, and draft project documentation. I reviewed and adapted the suggestions to the project, and checked frontend changes with the lint and production-build commands.

The conversation record is available in [`prompts/AI_Chat_History.md`](./prompts/AI_Chat_History.md).
