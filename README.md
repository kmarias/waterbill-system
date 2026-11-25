# WaterBill

WaterBill is a simple water billing system for a barangay water association. Clerks add customers and enter monthly meter readings, the app computes each bill, and cashiers mark bills as paid. It is the example system of the IT14L *DevOps for Web Systems* course.

**Stack:** Node.js 22, Express 5, EJS, Knex; SQLite on a laptop, MySQL or PostgreSQL in production.

This repository is **version 1**, the state at the end of Project Step 3 (Module 3). It is the starting point for Module 4 onwards: Docker and Compose (4), tests and CI (5), releases (6), cloud (7), Kubernetes and Hostinger (8), servers and the overdue job (9), infrastructure as code (10) and monitoring (11).

## Run it

```console
$ npm install
$ npm run migrate
Ran: 20261121000000_create_customers_and_bills.js
$ npm run seed
Seeded 3 customers
$ npm run dev
WaterBill listening on port 3000
```

Open http://localhost:3000. To use other settings, copy `.env.example` to `.env` and edit it.

| Setting | Default | Meaning |
|---|---|---|
| `DATABASE_URL` | `sqlite://./dev.sqlite3` | Which database to use (`mysql://...` or `postgres://...` also work) |
| `STAFF_PASSWORD` | empty (login off) | Password for every page except `/health`; the user name is `staff` |
| `PORT` | `3000` | The port the app listens on |

## The billing rule

A minimum charge of ₱150.00 covers the first 10 m³; each m³ above 10 costs ₱20.00. Bills are due 15 days after they are created, and each customer gets at most one bill per month. See [docs/requirements.md](docs/requirements.md) and [docs/design.md](docs/design.md).

## Project layout

```
src/billing.js      the billing rule (no database or web code)
src/app.js          routes, staff password, health check
src/server.js       starts the app on PORT
src/db.js           the shared database connection
src/migrate.js      npm run migrate
src/seed.js         npm run seed: three sample customers
knexfile.js         reads DATABASE_URL
migrations/         the customers and bills tables
views/              EJS pages
public/             style.css and reading-preview.js
```
