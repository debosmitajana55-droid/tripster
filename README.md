# 🧳 Tripster: Friends' Trip Planner and Management System

**DBMS Project 12** · Debosmita Jana · B.Tech CSE, 2nd year

🔗 **Live demo:** https://debosmitajana55-droid.github.io/tripster/

## 1. Project description and objectives

Tripster is a database for friends who plan trips together. Friends can create a trip, invite members,
choose destinations, make a day-by-day plan, record hotel and travel bookings, and **split expenses**.
The database then tells **who paid, how much each member owes, and the total cost of the trip**.

**Objectives**
- Design a relational database in **MySQL** with proper keys, relationships and constraints.
- Normalize all tables up to **3NF** so data is not repeated.
- Write **20 SQL queries** and **1 transaction**.
- Build a simple website connected to the database to add, view, update, delete, search and report.

## 2. Folder structure

```
tripster/
├── database/
│   ├── 1_create_tables.sql   ← creates the database and the 9 tables
│   ├── 2_insert_data.sql     ← sample data (8 users, 4 trips, ...)
│   └── 3_queries.sql         ← 20 queries + 1 transaction
├── docs/
│   ├── ER_diagram.png        ← ER diagram
│   └── query_outputs.md      ← every query with its output
├── app/                      ← the website (Node.js + Express + MySQL)
│   ├── server.js             ← connects to MySQL and runs the SQL
│   ├── actions.js            ← ALL the SQL the website uses, one name per button
│   ├── package.json
│   └── public/               ← index.html, style.css, script.js (the pages)
├── index.html + live/        ← live demo for GitHub Pages (runs the same SQL in the browser)
└── README.md
```

## 3. Tables (9)

| # | Table | What it stores | Primary key |
|---|---|---|---|
| 1 | `users` | profile of every person | user_id |
| 2 | `destinations` | places that can be visited | destination_id |
| 3 | `trips` | each trip: name, dates, status, who created it | trip_id |
| 4 | `trip_members` | who is in which trip, invitation status, rating and review | (trip_id, user_id) |
| 5 | `itinerary` | travel schedule: which place, which day, what activity | itinerary_id |
| 6 | `bookings` | hotel and transport bookings (Hotel, Flight, Train, Bus, Cab) | booking_id |
| 7 | `expenses` | money spent and **who paid** | expense_id |
| 8 | `expense_shares` | **how much each member owes** for each expense | (expense_id, user_id) |
| 9 | `payments` | a member paying back another member | payment_id |

**How the requirement is covered**

| Requirement | Table(s) |
|---|---|
| Users and their profiles | users |
| Trips and destinations | trips, destinations |
| Trip members and invitations | trip_members (invite_status) |
| Travel itineraries and activities | itinerary |
| Hotels and accommodation bookings | bookings (type = Hotel) |
| Transportation and travel bookings | bookings (type = Flight / Train / Bus / Cab) |
| Shared expenses and individual contributions | expenses, expense_shares |
| Payments and pending balances | payments + balance query (Q18) |
| Trip reviews and travel history | trip_members (rating, review) + Q16 |

## 4. Relationships

| Relationship | Type | How it is stored |
|---|---|---|
| A user takes part in many trips, a trip has many users | **Many-to-many** | `trip_members` table |
| A trip visits many destinations, a destination is in many trips | **Many-to-many** | `itinerary` table |
| An expense is shared by many members, a member shares many expenses | **Many-to-many** | `expense_shares` table |
| A user creates many trips | One-to-many | `trips.created_by` |
| A trip has many bookings / expenses / payments | One-to-many | `trip_id` in those tables |
| A user pays many expenses | One-to-many | `expenses.paid_by` |

There is no one-to-one relationship, because no two things in this system exist strictly in pairs.

**Constraints used:** PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE (email), DEFAULT, ENUM,
CHECK (end date ≥ start date, amount > 0, rating 1–5, a member cannot pay themselves),
ON DELETE CASCADE (deleting a trip deletes its members, plan, bookings, expenses and payments).

## 5. Normalization (up to 3NF)

- **1NF:** every column holds one value. Members of a trip are not stored as "Aarav, Priya, Rohan"
  in one cell; each member is a separate row in `trip_members`.
- **2NF:** in tables with a two-column key, every column depends on the **whole** key.
  In `trip_members (trip_id, user_id)`, invite_status and rating belong to that user **in that trip**.
  In `expense_shares (expense_id, user_id)`, share_amount belongs to that user **for that expense**.
- **3NF:** no column depends on another non-key column. The user's name is not stored in `expenses`;
  only `paid_by` (user_id) is stored and the name is found with a JOIN. The destination's state
  is stored only in `destinations`, not in `itinerary`.

**Functional dependencies (examples)**
- user_id → name, email, phone, city
- trip_id → trip_name, created_by, start_date, end_date, status
- (trip_id, user_id) → invite_status, rating, review
- expense_id → trip_id, paid_by, description, amount, expense_date
- (expense_id, user_id) → share_amount

This removes repeated data and prevents anomalies. For example, if a user changes city, it is updated in only one row.

## 6. SQL queries

`database/3_queries.sql` has **20 queries and 1 transaction**. The outputs are in `docs/query_outputs.md`.

| Type | Queries |
|---|---|
| SELECT, WHERE, ORDER BY, DISTINCT | Q1–Q4 |
| COUNT, SUM, AVG, MIN, MAX | Q5–Q7 |
| GROUP BY, HAVING | Q7–Q9, Q14 |
| INNER JOIN, LEFT JOIN, many tables | Q10–Q16 |
| Subqueries | Q17, Q18 |
| UPDATE, DELETE | Q19, Q20 |
| Transaction (START TRANSACTION … COMMIT) | T1 |

**Key questions the database answers:** one user in many trips (Q10), one trip with many destinations (Q11),
who paid (Q12), how much each member owes (Q13), pending balance (Q18), overall trip expenditure (Q7).

## 7. How to run on your computer

1. Install **MySQL Server**, **MySQL Workbench** and **Node.js**.
2. In MySQL Workbench, open and run `database/1_create_tables.sql`, then `2_insert_data.sql`.
3. Run the 20 queries in `3_queries.sql` one by one to see the outputs.
4. **ER diagram in Workbench:** *Database → Reverse Engineer →* choose `tripster` → Finish. Workbench draws the diagram from the tables.
5. Start the website:
   ```
   cd app
   npm install
   node server.js
   ```
   Change the MySQL password in `server.js` first if yours is not `root`. Then open http://localhost:3000.

## 8. Using the website (user journey)

1. **Trips page:** every trip is a card showing dates, members and money spent. Filter by Planned / Completed, or plan a new trip.
2. **Click a trip:** see **who owes whom** (for example "Sneha owes ₹950"), the expenses, members, itinerary and bookings.
3. **Add an expense:** it is split equally between the members, and the balances update at once. This is a **transaction**.
4. **Accept or decline** an invitation, change the trip status, delete an expense or the whole trip.
5. **Users page:** search by name or city, add, edit or delete a user.
6. **Reports page:** total users, trips and money spent; spending per trip; who paid the most; trip ratings.

*The live demo runs the same SQL files in the browser using SQLite (sql.js), because GitHub Pages cannot run a MySQL server.*
