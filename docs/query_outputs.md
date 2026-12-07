# Tripster: SQL queries with their outputs

Outputs of the 20 queries and the transaction in `database/3_queries.sql`, run in order on the sample data.

## Q1. Show all users (SELECT)

```sql
SELECT * FROM users;
```

| user_id | name | email | phone | city |
|---|---|---|---|---|
| 1 | Aarav Sharma | aarav@example.com | 9810000001 | Delhi |
| 2 | Priya Das | priya@example.com | 9830000002 | Kolkata |
| 3 | Rohan Mehta | rohan@example.com | 9820000003 | Mumbai |
| 4 | Sneha Iyer | sneha@example.com | 9840000004 | Chennai |
| 5 | Vikram Singh | vikram@example.com | 9829000005 | Jaipur |
| 6 | Ananya Roy | ananya@example.com | 9831000006 | Kolkata |
| 7 | Kabir Khan | kabir@example.com | 9811000007 | Delhi |
| 8 | Meera Nair | meera@example.com | 9847000008 | Kochi |

## Q2. Users who live in Kolkata (WHERE)

```sql
SELECT name, email FROM users WHERE city = 'Kolkata';
```

| name | email |
|---|---|
| Priya Das | priya@example.com |
| Ananya Roy | ananya@example.com |

## Q3. All trips, earliest first (ORDER BY)

```sql
SELECT trip_name, start_date, status FROM trips ORDER BY start_date;
```

| trip_name | start_date | status |
|---|---|---|
| Himachal Trip | 2026-05-10 | Completed |
| Goa Beach Trip | 2026-10-02 | Completed |
| Rajasthan Tour | 2027-01-20 | Planned |
| Rishikesh Weekend | 2027-02-14 | Planned |

## Q4. Different states we have destinations in (DISTINCT)

```sql
SELECT DISTINCT state FROM destinations;
```

| state |
|---|
| Himachal Pradesh |
| Goa |
| Rajasthan |
| Uttarakhand |
| West Bengal |

## Q5. How many users are registered (COUNT)

```sql
SELECT COUNT(*) AS total_users FROM users;
```

| total_users |
|---|
| 8 |

## Q6. Smallest, biggest and average expense (MIN, MAX, AVG)

```sql
SELECT MIN(amount) AS smallest, MAX(amount) AS biggest, AVG(amount) AS average
FROM expenses;
```

| smallest | biggest | average |
|---|---|---|
| 1600 | 12000 | 5427.272727272727 |

## Q7. Overall expenditure of each trip (SUM + GROUP BY)

```sql
SELECT trip_id, SUM(amount) AS total_expenditure
FROM expenses
GROUP BY trip_id;
```

| trip_id | total_expenditure |
|---|---|
| 1 | 24600 |
| 2 | 25500 |
| 3 | 8000 |
| 4 | 1600 |

## Q8. Trips with more than 2 accepted members (GROUP BY + HAVING)

```sql
SELECT trip_id, COUNT(*) AS members
FROM trip_members
WHERE invite_status = 'Accepted'
GROUP BY trip_id
HAVING COUNT(*) > 2;
```

| trip_id | members |
|---|---|
| 1 | 4 |
| 2 | 3 |

## Q9. Total cost of each booking type: hotel and transport (GROUP BY)

```sql
SELECT booking_type, SUM(cost) AS total_cost
FROM bookings
GROUP BY booking_type;
```

| booking_type | total_cost |
|---|---|
| Bus | 1600 |
| Cab | 4000 |
| Flight | 9000 |
| Hotel | 32000 |
| Train | 5400 |

## Q10. One user in many trips: all trips of Aarav (INNER JOIN, 3 tables)

```sql
SELECT u.name, t.trip_name, m.invite_status
FROM trip_members m
JOIN users u ON u.user_id = m.user_id
JOIN trips t ON t.trip_id = m.trip_id
WHERE u.name = 'Aarav Sharma';
```

| name | trip_name | invite_status |
|---|---|---|
| Aarav Sharma | Himachal Trip | Accepted |
| Aarav Sharma | Goa Beach Trip | Accepted |
| Aarav Sharma | Rajasthan Tour | Accepted |

## Q11. One trip, many destinations: the places in each trip (JOIN)

```sql
SELECT DISTINCT t.trip_name, d.name AS destination
FROM itinerary i
JOIN trips t ON t.trip_id = i.trip_id
JOIN destinations d ON d.destination_id = i.destination_id;
```

| trip_name | destination |
|---|---|
| Himachal Trip | Shimla |
| Himachal Trip | Manali |
| Goa Beach Trip | Goa |
| Rajasthan Tour | Jaipur |
| Rajasthan Tour | Udaipur |
| Rishikesh Weekend | Rishikesh |

## Q12. Who paid each expense (JOIN)

```sql
SELECT t.trip_name, e.description, u.name AS paid_by, e.amount
FROM expenses e
JOIN trips t ON t.trip_id = e.trip_id
JOIN users u ON u.user_id = e.paid_by;
```

| trip_name | description | paid_by | amount |
|---|---|---|---|
| Himachal Trip | Train tickets | Aarav Sharma | 2400 |
| Himachal Trip | Hotel Snow View | Priya Das | 6000 |
| Himachal Trip | Manali Heights hotel | Aarav Sharma | 9000 |
| Himachal Trip | Cab Shimla to Manali | Rohan Mehta | 4000 |
| Himachal Trip | Food and snacks | Sneha Iyer | 3200 |
| Goa Beach Trip | Flight tickets | Rohan Mehta | 9000 |
| Goa Beach Trip | Sea Breeze Resort | Ananya Roy | 12000 |
| Goa Beach Trip | Scuba diving | Aarav Sharma | 4500 |
| Rajasthan Tour | Train tickets | Aarav Sharma | 3000 |
| Rajasthan Tour | Hotel advance | Vikram Singh | 5000 |
| Rishikesh Weekend | Bus tickets | Kabir Khan | 1600 |

## Q13. Expense shared by many members: each member's share in the Himachal Trip (JOIN)

```sql
SELECT e.description, u.name AS member, s.share_amount
FROM expense_shares s
JOIN expenses e ON e.expense_id = s.expense_id
JOIN users u ON u.user_id = s.user_id
WHERE e.trip_id = 1;
```

| description | member | share_amount |
|---|---|---|
| Train tickets | Aarav Sharma | 600 |
| Train tickets | Priya Das | 600 |
| Train tickets | Rohan Mehta | 600 |
| Train tickets | Sneha Iyer | 600 |
| Hotel Snow View | Aarav Sharma | 1500 |
| Hotel Snow View | Priya Das | 1500 |
| Hotel Snow View | Rohan Mehta | 1500 |
| Hotel Snow View | Sneha Iyer | 1500 |
| Manali Heights hotel | Aarav Sharma | 2250 |
| Manali Heights hotel | Priya Das | 2250 |
| Manali Heights hotel | Rohan Mehta | 2250 |
| Manali Heights hotel | Sneha Iyer | 2250 |
| Cab Shimla to Manali | Aarav Sharma | 1000 |
| Cab Shimla to Manali | Priya Das | 1000 |
| Cab Shimla to Manali | Rohan Mehta | 1000 |
| Cab Shimla to Manali | Sneha Iyer | 1000 |
| Food and snacks | Aarav Sharma | 800 |
| Food and snacks | Priya Das | 800 |
| Food and snacks | Rohan Mehta | 800 |
| Food and snacks | Sneha Iyer | 800 |

## Q14. Every user and how many trips they joined, including users with 0 (LEFT JOIN)

```sql
SELECT u.name, COUNT(m.trip_id) AS trips_joined
FROM users u
LEFT JOIN trip_members m ON m.user_id = u.user_id AND m.invite_status = 'Accepted'
GROUP BY u.user_id, u.name;
```

| name | trips_joined |
|---|---|
| Aarav Sharma | 3 |
| Priya Das | 1 |
| Rohan Mehta | 2 |
| Sneha Iyer | 2 |
| Vikram Singh | 1 |
| Ananya Roy | 1 |
| Kabir Khan | 1 |
| Meera Nair | 0 |

## Q15. Pending invitations: who has not answered yet (JOIN + WHERE)

```sql
SELECT t.trip_name, u.name
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
JOIN users u ON u.user_id = m.user_id
WHERE m.invite_status = 'Invited';
```

| trip_name | name |
|---|---|
| Rajasthan Tour | Meera Nair |
| Rajasthan Tour | Priya Das |
| Rishikesh Weekend | Ananya Roy |

## Q16. Travel history of Aarav with his ratings and reviews (JOIN)

```sql
SELECT t.trip_name, t.start_date, t.status, m.rating, m.review
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
WHERE m.user_id = 1;
```

| trip_name | start_date | status | rating | review |
|---|---|---|---|---|
| Himachal Trip | 2026-05-10 | Completed | 5 | Amazing mountains and snow! |
| Goa Beach Trip | 2026-10-02 | Completed | 4 | Scuba diving was fun |
| Rajasthan Tour | 2027-01-20 | Planned | NULL | NULL |

## Q17. Expenses bigger than the average expense (SUBQUERY)

```sql
SELECT description, amount FROM expenses
WHERE amount > (SELECT AVG(amount) FROM expenses);
```

| description | amount |
|---|---|
| Hotel Snow View | 6000 |
| Manali Heights hotel | 9000 |
| Flight tickets | 9000 |
| Sea Breeze Resort | 12000 |

## Q18. Pending balance of each member of the Himachal Trip (SUBQUERIES)

```sql
--      balance = paid - share + sent back - received back
--      positive = will get money back, negative = still has to pay
SELECT name, paid, share, sent, received,
       paid - share + sent - received AS balance
FROM (
    SELECT u.name,
       (SELECT COALESCE(SUM(amount), 0) FROM expenses
         WHERE trip_id = 1 AND paid_by = u.user_id) AS paid,
       (SELECT COALESCE(SUM(s.share_amount), 0) FROM expense_shares s
         JOIN expenses e ON e.expense_id = s.expense_id
         WHERE e.trip_id = 1 AND s.user_id = u.user_id) AS share,
       (SELECT COALESCE(SUM(amount), 0) FROM payments
         WHERE trip_id = 1 AND paid_by = u.user_id) AS sent,
       (SELECT COALESCE(SUM(amount), 0) FROM payments
         WHERE trip_id = 1 AND paid_to = u.user_id) AS received
    FROM users u
    WHERE u.user_id IN (SELECT user_id FROM trip_members
                         WHERE trip_id = 1 AND invite_status = 'Accepted')
) AS money;
```

| name | paid | share | sent | received | balance |
|---|---|---|---|---|---|
| Aarav Sharma | 11400 | 6150 | 0 | 4300 | 950 |
| Priya Das | 6000 | 6150 | 150 | 0 | 0 |
| Rohan Mehta | 4000 | 6150 | 2150 | 0 | 0 |
| Sneha Iyer | 3200 | 6150 | 2000 | 0 | -950 |

## Q19. Meera accepts the Rajasthan Tour invitation (UPDATE)

```sql
UPDATE trip_members SET invite_status = 'Accepted'
WHERE trip_id = 3 AND user_id = 8;
```

*Done: 1 row(s) changed.*

## Q20. Remove declined invitations (DELETE)

```sql
DELETE FROM trip_members WHERE invite_status = 'Declined';
```

*Done: 1 row(s) changed.*

## T1. TRANSACTION: add a new expense AND its shares together.

```sql
--     COMMIT saves everything. If any step fails, ROLLBACK undoes everything,
--     so there is never an expense without shares (all or nothing).
START TRANSACTION;
INSERT INTO expenses (trip_id, paid_by, description, amount, expense_date)
VALUES (3, 5, 'Dinner at Chokhi Dhani', 1800, '2027-01-21');
SET @new_id = LAST_INSERT_ID();
INSERT INTO expense_shares (expense_id, user_id, share_amount) VALUES
(@new_id, 5, 600), (@new_id, 1, 600), (@new_id, 8, 600);
COMMIT;
```

*Done: 3 row(s) changed.*
