# smart-bike-rental-precinct99
 “Smart Bike Rental App — GIU Software Engineering”
 Team name: Precinct99
## Team

| Name | Student ID | Role |
|---|---|---|
| Salma Sameh | 16008950 | Team leader |
| Abdelrahman Tarek | 16009292 | Member |
| Sama Khalil | 17006293 | Member |
| Yassin Omran | 16004436 | Member |
| Ziena Ewis | 16003305 | Member |
| Kirollos Sedarouse | 16002146 | Member |
| Ahmed Hossam | 16006332 | Member |
| Judy Adel | 16002314 | Member |
| Ali Azim | 16003412 | Member |
| Omar Sharaf | 16002472 | Member |

## ERD

Editable diagram: [Open the draw.io source](docs/erd.drawio)

![Smart Bike Rental database ERD](docs/erd.png)

## Traceability: Entities to User Stories

References use the finalized backlog in Section 3.5.4 of the
Milestone 1 document, "Final all.docx".

| Entity | Supporting user stories |
|---|---|
| users | US-001, US-002, US-003, US-011 |
| verification_codes | US-001, US-002 |
| staff_verifications | US-002 |
| bikes | US-003, US-005, US-006, US-015 |
| zones | US-012, US-014 |
| stations | US-005, US-010, US-017 |
| rentals | US-003, US-004, US-008, US-010 |
| wallets | US-004 |
| wallet_transactions | US-004, US-007, US-008 |
| subscription_plans | US-007 |
| user_subscriptions | US-004, US-007 |
| reservations | US-009 |
| emergency_reports | US-011 |
| safety_alerts | US-012, US-013, US-014, US-016, US-017 |
| bike_locations | US-005, US-012, US-013, US-017 |

## Database

- DBMS: PostgreSQL 18.7
- Database name: `smart_bike_rental`
- Database management tool: pgAdmin 4
- SQL scripts location: `schema/`

### Setup and execution order

Create an empty PostgreSQL database named `smart_bike_rental`.
Open pgAdmin's Query Tool connected to that database.

Run the complete scripts in this order:

1. `schema/01_create_tables.sql` — creates 15 tables, constraints,
   and indexes.
2. `schema/03_seed_data.sql` — inserts fictional sample data.
3. `schema/04_test_constraints.sql` — runs seven constraint tests.
   Expected output: PASS 1–7. The final ROLLBACK removes test reservations.

Run the creation and seed scripts once on an empty database.
They are not designed to be rerun on an already populated database.

## Backend Setup — Milestone 3

### Technologies Used

- Node.js — Backend runtime environment
- Express.js — REST API framework
- PostgreSQL — Relational database
- pg — PostgreSQL connection library
- dotenv — Environment variable management
- cors — Cross-Origin Resource Sharing
- bcrypt — Password hashing
- jsonwebtoken — Authentication tokens
- qrcode — QR code generation
- nodemon — Automatic server restart during development

### Prerequisites

Before running the backend, make sure the following are installed:

- Node.js and npm
- PostgreSQL
- pgAdmin 4
- Git

### Installation

Clone the repository and navigate to the project directory.

Install the required dependencies:

```bash
npm install
```

### Database Configuration

Create a local PostgreSQL database named `smart_bike_rental`.

Follow the database setup and SQL execution order described in the
Database section above.

Each team member should configure their own local PostgreSQL database
using the shared SQL scripts.

### Environment Variables

Create a `.env` file in the root directory using `.env.example`
as a template.

```env
PORT=3000
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/smart_bike_rental
JWT_SECRET=your_jwt_secret
DEVICE_KEY=your_device_key
```

Replace `YOUR_PASSWORD` with your local PostgreSQL password.
Adjust the username, hostname and port if your configuration differs.

Use secure values for `JWT_SECRET` and `DEVICE_KEY`.

The `.env` file contains sensitive information and must not be
committed to GitHub. The `.env.example` file provides a shared
configuration template without actual credentials.

### Backend Folder Structure

```text
src/
├── config/
│   └── db.js
├── controllers/
├── middleware/
├── routes/
│   └── index.js
├── services/
├── utils/
├── app.js
└── server.js
```

- `config/` — Database connection configuration.
- `controllers/` — HTTP request and response handling.
- `middleware/` — Authentication, authorization and request processing.
- `routes/` — API endpoint definitions.
- `services/` — Business logic and database queries.
- `utils/` — Shared helper functions.
- `app.js` — Express application and middleware configuration.
- `server.js` — Database connection verification and server startup.

### Running the Backend

Start the backend in development mode:

```bash
npm run dev
```

Alternatively, start the backend without nodemon:

```bash
npm start
```

Expected terminal output:

```text
API on :3000
```

The server executes a `SELECT NOW()` query to verify the PostgreSQL
connection before starting the Express application.

If the database connection fails, the server displays an error
and terminates.

### API Base URL

```text
http://localhost:3000/api
```

Individual API endpoints will be registered as their corresponding
features are implemented.

### Backend Verification

The following setup components have been successfully verified:

- PostgreSQL database creation and schema import.
- Sample data insertion.
- Database constraint testing.
- Node.js connection to PostgreSQL.
- Express server startup.
- Automatic server restart using nodemon.

A temporary health-check endpoint was also tested successfully
using a web browser and Postman, returning HTTP 200 OK.
This endpoint was removed after verification because it was
not part of the functional requirements.


## Authentication & Security (Task 2)

### Database change

Run `schema/05_add_password_hash.sql` once, after the scripts listed in the
Database section. It adds a nullable `password_hash` column to `users` and is
safe to run more than once.

For local Postman testing with the seeded rider and admin accounts, run
`schema/06_set_demo_passwords.sql` after loading the sample data and applying
`schema/05_add_password_hash.sql`. This script sets passwords for the demo
accounts in your local test database.

### Environment variables

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Secret used to sign and verify login tokens. |
| `DEVICE_KEY` | Key that devices send in the `x-device-key` header. |
| `EMAIL_MODE` | `dev` (default): the verification code is printed in the terminal and returned by the API. `smtp`: send real emails (needs `npm install nodemailer` and the `SMTP_*` and `MAIL_FROM` values from `.env.example`). Never use `dev` in production. |

Generate a secret with:

```bash
node -e "require('crypto').randomBytes(32).toString('hex')"
```

### Auth endpoints

| Method and URL | Auth | Success | Errors |
|---|---|---|---|
| `POST /api/auth/register` | None | 201, user created, code sent | 400 invalid input, 409 duplicate |
| `POST /api/auth/verify-email` | None | 200, email verified | 400 invalid or expired code, 409 already verified |
| `POST /api/auth/resend-code` | None | 200, new code sent | 400 missing email |
| `POST /api/auth/login` | None | 200, JWT valid for 1 hour | 401 invalid credentials, 403 email not verified |

Registration rules: students use `firstname.lastname@student.giu-uni.de`, staff
use `firstname.lastname@giu-uni.de`; passwords need at least 8 characters.
New accounts are always created with the `rider` role. Passwords are hashed
with bcrypt and verification codes are stored as bcrypt hashes that expire
after 10 minutes. Staff ID approval (`staff_verifications`) is not part of the
Milestone 3 endpoint list and is not implemented.

### Using the middleware in a route

```javascript
const { authenticate, authorize } = require('../middleware/auth');
const deviceAuth = require('../middleware/deviceAuth');

router.get('/', authenticate, ctrl.list);                       // any logged-in user
router.post('/', authenticate, authorize('admin'), ctrl.create); // admins only
router.post('/:id/location', deviceAuth, ctrl.reportLocation);   // devices only
```

Send tokens as `Authorization: Bearer <token>`. The logged-in user is available as
`req.user.id` and `req.user.role`. A missing, invalid or expired token returns
401, a wrong role returns 403, and a missing or wrong `x-device-key` returns 401.

## User Management

All three endpoints require a bearer token from login.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/users/me` | View the signed-in user's profile. |
| PATCH | `/api/users/me` | Update `full_name`, `phone_number`, or both. |
| GET | `/api/users/me/stats` | View completed ride totals, distance, CO₂ saved, and calories burned. |

After creating the base database tables, run `schema/05_users_module_columns.sql` to add `distance_km`, `co2_saved_g`, and `calories_burned` to the `rentals` table.

## Reports and Admin Statistics

All three endpoints require a bearer token from login. Only admins can list reports and view fleet statistics.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/reports` | Submit a damaged-bike report with `bike_id` and `description`. Returns `201 Created`. |
| GET | `/api/reports` | List reports with rider contact information. Admin only. |
| GET | `/api/admin/stats` | View bike counts by availability and report counts by status. Admin only. |

This module uses the existing `emergency_reports`, `users`, and `bikes` tables.

## Bike GPS Location

| Method | Endpoint | Authentication | Success response |
| --- | --- | --- | --- |
| POST | `/api/bikes/:id/location` | `x-device-key` header | `201 Created` with the saved location |
| GET | `/api/bikes/:id/location` | `Authorization: Bearer <token>` | `200 OK` with the latest saved location |

The POST body accepts numeric `latitude` and `longitude` values. Latitude must be between −90 and 90, and longitude must be between −180 and 180. Both ranges are inclusive.

For local testing, send a valid location for an existing bike, then use GET to confirm the same record is returned. An out-of-range latitude returns `400 Bad Request`. A missing device key on POST or an invalid bearer token on GET returns `401 Unauthorized`.
## Rentals

All three endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Body | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/api/bikes/:id/unlock` | `{ "qr_code": "DEMO-BIKE-001" }` | `201 Created`, rental started | 400 invalid ID or QR code / QR does not match the bike, 404 bike not found, 409 bike in maintenance, rented, reserved by someone else, or rider already has an active rental |
| POST | `/api/rentals/:id/end` | `{ "station_qr_code": "DEMO-STATION-002" }` | `200 OK`, completed rental with distance, CO₂, calories, duration and cost | 400 invalid ID or QR code, 403 not your rental (admins may end any), 404 rental or station not found, 409 already ended |
| GET | `/api/rentals/history?limit=50&offset=0` | — | `200 OK`, the rider's rides, newest first (an active ride shows `status: "active"`) | 400 invalid `limit` (1–100) or `offset` |

**QR codes.** A QR code must be 1–100 letters, digits, `-` or `_`. Unlocking
requires the scanned code to match the bike's `qr_code`; ending a ride requires
the code of an existing station.

**Statuses.** Unlocking sets the bike to `rented` and undocks it
(`current_station_id = NULL`). A `reserved` bike can only be unlocked by the
rider holding an active, unexpired reservation, which is then marked
`fulfilled`. Ending a ride sets the bike to `available` at the return station.
Both operations run in a transaction with row locks, so two riders cannot
unlock the same bike and one rider cannot start two rides.

**Calculations** (constants in `src/utils/rideMetrics.js`):

- Distance: the bike's path from its position at unlock, through the GPS
  readings sent to `POST /api/bikes/:id/location` during the ride, to the return
  station (haversine formula). Without GPS readings this is the straight line
  from start to return station.
- CO₂ saved: 120 g per km (average petrol car).
- Calories: 30 kcal per km.
- Duration: minutes rounded up. Cost: 1.00 per minute, minimum 1 minute
  (matches the seed data).

Requires `schema/05_users_module_columns.sql` (adds `distance_km`,
`co2_saved_g` and `calories_burned`, which `GET /api/users/me/stats` sums).
Wallet charging and subscription discounts are not applied here.

## Bikes and QR Codes

| Method | Endpoint | Access | Success |
| --- | --- | --- | --- |
| GET | `/api/bikes` | Signed-in user | `200 OK` with the bike list |
| POST | `/api/bikes` | Admin | `201 Created` with the new bike and its generated `qr_code` |
| PATCH | `/api/bikes/:id/status` | Admin | `200 OK` with the updated bike |
| GET | `/api/bikes/:id/qr` | Signed-in user | `200 OK` with a PNG encoding the bike’s stored `qr_code` |

To create a bike, send `battery_level` (an integer from 0 to 100) and
`zone_id`. The `current_station_id` field is optional.

To update a bike, send `bike_status` as `available`, `reserved`, `rented`,
or `maintenance`. A rider attempting to update the status receives
`403 Forbidden`.

## Stations

| Method | Endpoint | Access | Success |
| --- | --- | --- | --- |
| GET | `/api/stations` | Signed-in user | `200 OK` with the station list |
| POST | `/api/stations` | Admin | `201 Created` with the new station |
| GET | `/api/stations/:id/bikes` | Signed-in user | `200 OK` with the available bikes at that station |

To create a station, send `station_name`, a unique `qr_code`, numeric
`latitude` and `longitude`, and an existing `zone_id`.

An existing station with no available bikes returns `200 OK` with `[]`.
An unknown station returns `404 Not Found`.

## Milestone 3 backend verification

Run `schema/07_bike_lock_and_station_capacity.sql` after the existing schema
and rental metrics scripts. The migration initializes the lock state from open
rentals. Station capacity is optional. Existing stations have no configured
capacity unless one is assigned.

- `GET /api/bikes?bike_status=available` filters the bike list by status.
- `GET /api/stations` includes `available_bikes` and `capacity` for each station.
- `POST /api/stations` accepts an optional positive integer `capacity`.
- `GET /api/bikes/:id/lock-status` requires the `x-device-key` header and
  returns `lock_state` and a `lock` or `unlock` command.
- A rider's successful unlock returns `lock.command: UNLOCK`. Ending the
  rental locks the bike again. Returning to a full station returns HTTP 409.

| Endpoints | User stories |
| --- | --- |
| Auth registration, verification, and login | US-001, US-002 |
| Profile and rider stats | US-001, US-003 |
| Stations and available bikes | US-005, US-010, US-017 |
| Bike management and QR | US-003, US-005, US-006, US-015 |
| Unlock, lock status, rental end, and history | US-003, US-008, US-010 |
| GPS location | US-005, US-012, US-013, US-017 |
| Damage reports and fleet statistics | US-011 |

Import the [Milestone 3 Postman collection](postman/smart-bike-rental-milestone-3.postman_collection.json)
into Postman. Use a seeded development database with the demo passwords
configured, start the server with `EMAIL_MODE=dev`, and set the collection's
local `deviceKey` value to the server's `DEVICE_KEY`. The runner creates demo
records and saves the tokens and IDs it needs for later requests.

[View the Milestone 3 Postman documentation](https://documenter.getpostman.com/view/60704534/2sBYPxzWFT)

## Frontend — Milestone 4

A mobile-first React app that can be installed on a phone as a Progressive Web App (PWA).

| | Link |
| --- | --- |
| Website | https://smart-bike-rental-blush.vercel.app |
| API | https://smart-bike-rental-api-lime.vercel.app/api |

The live database contains fictional demo data only.

### Run it locally

Start the backend first (see Backend Setup), then in a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:5173. `VITE_API_URL` in `.env.local` is the address of the API.

The service worker runs only in the production build. To test the PWA locally:

```bash
npm run build
npm run preview
```

Open http://localhost:4173.

### Pages and user stories

| Page | Route | API calls | Access | User stories |
| --- | --- | --- | --- | --- |
| Register | `/register` | `POST /auth/register` | Public | US-001, US-002 |
| Verify email | `/verify-email` | `POST /auth/verify-email`, `POST /auth/resend-code` | Public | US-001, US-002 |
| Login | `/login` | `POST /auth/login` | Public | US-001, US-002 |
| Stations | `/stations` | `GET /stations`, `GET /stations/:id/bikes` | Logged in | US-005, US-010, US-017 |
| Bikes | `/bikes` | `GET /bikes`, `GET /bikes/:id/qr` | Logged in | US-003, US-005, US-006 |
| Unlock (QR) | `/unlock/:bikeId` | `POST /bikes/:id/unlock` | Logged in | US-003 |
| Active ride and summary | `/ride` | `GET /rentals/history`, `GET /bikes/:id/location`, `GET /stations`, `POST /rentals/:id/end` | Logged in | US-003, US-005, US-010 |
| History | `/history` | `GET /rentals/history` | Logged in | US-003, US-008 |
| Profile and stats | `/profile` | `GET /users/me`, `PATCH /users/me`, `GET /users/me/stats` | Logged in | US-001, US-003 |
| Report damage | `/report` | `GET /bikes`, `POST /reports` | Logged in | US-011 |
| Admin: stations | `/admin/stations` | `GET /stations`, `POST /stations` | Admin | US-005, US-010, US-017 |
| Admin: bikes | `/admin/bikes` | `GET /bikes`, `POST /bikes`, `PATCH /bikes/:id/status` | Admin | US-003, US-006, US-015 |
| Admin: reports | `/admin/reports` | `GET /reports` | Admin | US-011 |
| Admin: statistics | `/admin/stats` | `GET /admin/stats` | Admin | US-011 |
| Offline page | `/offline.html` | None | Public | US-021 |

### What works offline

| Feature | Online | Offline |
| --- | --- | --- |
| Open the app | Yes | Yes |
| Stations, bikes, history, profile | Yes | Last saved copy |
| Login, register, unlock, end ride, report, admin actions | Yes | No, the app shows a message |

Only `GET` answers are saved. The saved profile and ride history are deleted on logout.

### Deployment

The website and the API are two Vercel projects, and the database is on Neon.

| Command | Purpose |
| --- | --- |
| `node schema/load.js` | Create the tables and demo data in an empty online database |
| `node deploy/deploy-api.js` | Save the secrets and deploy the API (`--update` keeps the saved secrets) |
| `node deploy/deploy-web.js <api link>` | Deploy the website |
| `node scripts/simulate-ride.js <api link> [bike ID] [station number]` | Send GPS positions during a demo ride |

`frontend/vercel.json` sends every path to `index.html`, so a page can be opened or
reloaded directly. `CORS_ORIGIN` limits browser access to the API to the website above.

The live demo uses `EMAIL_MODE=dev`, which shows the verification code on the screen.
A real launch must use `EMAIL_MODE=smtp`.
