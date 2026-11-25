# WaterBill design

## Architecture

Browser → app (Node.js + Express, stateless, one or more copies) → database (MySQL or PostgreSQL; SQLite on a laptop and in tests).

The app keeps nothing in memory between requests, so it can run as several copies behind a load balancer.

## Stack decision (ADR 1)

- **Decision:** Node.js 22 with Express 5, EJS templates and the Knex query builder.
- **Why:** one language for the server and the little browser JavaScript; Knex lets the same code run on SQLite, MySQL and PostgreSQL by changing `DATABASE_URL`.
- **Consequences:** no build step for the front end; migrations are written in JavaScript.

## Database

```mermaid
erDiagram
    CUSTOMERS ||--o{ BILLS : "receives"
    CUSTOMERS {
        bigint id PK
        string account_no UK
        string name
        string address
        string status
    }
    BILLS {
        bigint id PK
        bigint customer_id FK
        string period
        int previous_reading
        int current_reading
        int consumption
        decimal amount
        string status
        date due_date
        datetime paid_at
    }
```

| Design decision | Why |
|---|---|
| One customer has many bills | `bills.customer_id` points to `customers.id`. |
| The reading is stored in the bill | The bill keeps the readings it was computed from, so it can always be checked. |
| `amount` is stored, not calculated each time | Old bills keep the amount actually charged if the rate changes. |
| `amount` is DECIMAL(10,2), not FLOAT | Money must be exact to the centavo. |
| Unique on `(customer_id, period)` | The database refuses a second bill for the same month (R6). |
| Index on `(status, due_date)` | Keeps the dashboard and the overdue job fast (N2). |

## Routes

| Method | URL | Action |
|---|---|---|
| GET | `/` | The dashboard: totals and overdue bills |
| GET | `/customers` | List and search customers |
| POST | `/customers` | Add a customer |
| GET | `/customers/{id}` | One customer and their bills |
| POST | `/customers/{id}/bills` | Enter a reading and create the bill |
| POST | `/bills/{id}/pay` | Mark a bill paid |
| GET | `/health` | Health check for load balancers, Kubernetes and monitors |
| GET | `/metrics` | Numbers for monitoring (Module 11) |
