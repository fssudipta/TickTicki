# TickTicki — E-Ticketing Platform

A full-stack ticket-booking system for **train, bus and plane** journeys, built as our
**CSE 216 (Database Sessional)** project at BUET. Users search schedules, pick seats,
pay through a payment gateway and receive a PDF ticket by email. Admins manage refunds,
notices and feedback, and see booking reports.

The project's focus is the database: a normalised PostgreSQL schema whose triggers and
functions enforce the booking rules.

> **Status:** course project, complete (2025). Payments run against the **SSLCommerz
> sandbox**, so no real money moves.

---

## Team

| Name | Student ID |
|---|---|
| Shahriar Alam Patwary | 2205062 |
| Fatima Sad Sudipta | 2205063 |

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React (Create React App), Tailwind CSS, Axios, lucide-react icons |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL on Neon (`@neondatabase/serverless`), PL/pgSQL triggers and functions |
| Payments | SSLCommerz sandbox (init, success / fail callbacks, IPN, refunds) |
| Tickets | Puppeteer (HTML → PDF), `qrcode`, Nodemailer |
| Security | bcrypt, JWT access + refresh tokens, Helmet (CSP), CORS allow-list, Arcjet (rate limiting, bot detection, attack shield) |

## Architecture

```
 React frontend ──HTTPS──▶ Express API (/api/*) ──SQL──▶ PostgreSQL (Neon)
                               │                        tables · triggers · functions
                               ├──▶ SSLCommerz sandbox   (payment + refund)
                               ├──▶ Puppeteer + qrcode   (PDF ticket)
                               └──▶ Nodemailer           (ticket email)
```

## Features

### Passengers

- **Sign up and log in**, with validation (11-digit phone number, NID format) and a
  profile they can edit.
- **Search schedules** by route and date for trains, buses and planes, then choose a
  ticket class. Each class has its own price multiplier.
- **Pick seats** from a seat layout.
- **Booking with a 5-minute payment window.** A new booking is *pending*. It becomes
  *confirmed* once payment succeeds, and is *cancelled* automatically if the window runs
  out. Pending tickets show a live timer and a "continue payment" button.
- **Pay through SSLCommerz** (sandbox). On success the user gets a **PDF ticket with a QR
  code**, both on screen and by email.
- **My Tickets:** confirmed, pending and cancelled bookings, with refund requests for
  eligible tickets.
- **Feedback** to the admins, and a notice panel for announcements.

### Admins

- Dashboard: total bookings and revenue, recent bookings
- Approve or reject refund requests
- Post and delete notices
- Read user feedback
- Monthly booking and revenue report

## Database design

`backend/schema.sql` creates **18 tables**, among them `Users`, `Admins`, `Vehicles`,
`Routes`, `Stops`, `ScheduleVehicles`, `TicketClasses`, `ClassCapacity`, `SeatLayouts`,
`Bookings`, `Tickets`, `SeatReservations`, `Payments`, `PaymentSessions`, `Refunds`,
`Notices`, `Feedbacks` and `AdminActionLogs`. It also adds indexes on the most-queried
columns (user email and NID, booking status, payment and transaction IDs).

Business rules are enforced in the database by PL/pgSQL triggers:

| Trigger | Table | Rule |
|---|---|---|
| `trg_validate_stop_sequence` | `Tickets` | the origin stop must come before the destination on the route |
| `trg_update_class_capacity` | `Tickets` | keeps the seat count for each class up to date |
| `trg_validate_booking_id` | `SeatReservations` | a seat can only be reserved against an existing booking |
| `trg_validate_refund_amount` | `Refunds` | a refund cannot exceed the amount paid |
| `trg_cancel_booking_on_refund_approval` | `Refunds` | approving a refund cancels its booking |
| `trg_log_admin_notice` | `Notices` | records admin notice actions in `AdminActionLogs` |
| `trg_log_admin_refund` | `Refunds` | records admin refund decisions in `AdminActionLogs` |

## API overview

All routes are under `/api`:

| Prefix | Purpose |
|---|---|
| `/auth` | sign up, log in, admin log in, refresh token, log out, profile |
| `/tickets` | schedule search, ticket classes and seats for a schedule |
| `/bookings` | create, cancel, check status, user's tickets, ticket and PDF download, refund request, expired-booking cleanup |
| `/payments` | start payment, continue payment, confirm, SSLCommerz success / fail / IPN callbacks |
| `/feedback` | submit and list feedback |
| `/notices` | list notices |
| `/admin` | stats, recent bookings, pending refunds, approve / reject refund, notices, monthly report |

## Running it locally

Prerequisites: Node.js 18+, a PostgreSQL database (the code uses Neon's serverless
driver), and SSLCommerz sandbox credentials.

**1. Database.** Run `backend/schema.sql`, then load the sample data:

```bash
node backend/scripts/complete-population.js
```

See `backend/scripts/README.md` for the individual population scripts.

**2. Backend.** Create a `.env` in the project root with these variables:

| Variable | For |
|---|---|
| `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | database connection |
| `JWT_SECRET`, `REFRESH_SECRET` | access and refresh tokens |
| `SSL_STORE_ID`, `SSL_STORE_PASSWORD`, `SSL_API_URL` | SSLCommerz sandbox payments |
| `SSLC_STORE_ID`, `SSLC_STORE_PASS` | SSLCommerz refunds (same store credentials, read under different names) |
| `EMAIL_SERVICE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`, `EMAIL_FROM_NAME` | ticket emails (Gmail) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | ticket emails through any other SMTP server |
| `ARCJET_KEY` | rate limiting and bot protection |
| `FRONTEND_URL`, `PORT` | CORS origin and server port (default 3000) |

Then, from the project root:

```bash
npm install && npm run dev
```

**3. Frontend.** Set `REACT_APP_BACKEND_URL` (for example `http://localhost:3000`) in
`frontend/.env`, then:

```bash
cd frontend && npm install && npm start
```

`create-test-admin.js` in `backend/` creates a sample admin account for local testing.

## Further documentation

| File | Topic |
|---|---|
| `BOOKING_FLOW.md` | seat selection → booking → payment → confirmation |
| `PENDING_TICKETS_FEATURE.md` | pending bookings, the countdown timer and continuing payment |
| `EXPIRED_BOOKINGS_CLEANUP.md` | how unpaid bookings are cancelled |
| `SSL_PAYMENT_SETUP.md` | setting up the SSLCommerz sandbox |
| `PAYMENT_VALIDATION_FIX.md` | a payment-confirmation bug and its fix |
| `SECURITY_IMPROVEMENTS.md` | tokens, headers and other hardening |

## Limitations

- **Sandbox payments only.** It has not been tested against live SSLCommerz.
- **No route or price management in the app.** Routes, schedules and prices come from
  the population scripts. The earlier README listed these as admin features, but no
  screen or API for them exists.
- **Ratings aren't saved.** The rating form only logs to the browser console.
- **Tokens are stored in `localStorage`** on the frontend. The backend can read a token
  from a cookie, but never sets one; httpOnly cookies would be safer.
- **Fallback JWT secrets.** If `JWT_SECRET` or `REFRESH_SECRET` is missing, the code
  falls back to placeholder strings. Always set both.
- **Sample data** covers schedules from 10 July to 10 August 2025 only.
- The CORS allow-list in `backend/server.js` hard-codes the original Vercel deployment.
  Change it, or set `FRONTEND_URL`, when deploying elsewhere.

## Origin

This repository is a copy of the team's working repository,
[chikara9099/TickTicki2](https://github.com/chikara9099/TickTicki2).
