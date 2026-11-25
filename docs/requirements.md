# WaterBill requirements

## Users
- Clerk / meter reader: adds customers, enters monthly readings.
- Cashier: marks bills as paid.

## Business rules
| Rule | Detail |
|------|--------|
| R1 | Consumption = current reading - previous reading (m3) |
| R2 | Minimum charge ₱150.00 covers the first 10 m3 |
| R3 | Each m3 above 10 costs ₱20.00 |
| R4 | Due date = bill date + 15 days |
| R5 | Unpaid past the due date = overdue |
| R6 | At most one bill per customer per month |

Examples: 6 m3 = 150.00, 10 m3 = 150.00, 11 m3 = 170.00, 25 m3 = 450.00

## Functional (Must have)
- F1 Add and search customers.
- F2 Enter a reading; compute consumption and amount (R1-R3).
- F3 New bills get a due date and status unpaid.
- F4 Mark a bill paid; record the payment time.
- F5 Dashboard: customers, unpaid, overdue, collected this month.
- F6 Mark overdue bills automatically every night.

## Non-functional
- N1 Availability 99.5% per month.
- N2 95% of pages load in under 1 second.
- N3 Staff password, HTTPS, no secrets in Git, database not on the internet (RA 10173).
- N4 Daily database backup with a tested restore.
- N5 Deployed by the pipeline with no downtime; errors and slow pages alert the team.
