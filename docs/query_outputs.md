# Tripster: SQL queries with their outputs

Outputs from running `database/3_queries.sql` on the sample data, in order.

## Q1. Show all users

```sql
SELECT * FROM users;
```

| user_id | name | email | phone | city |
|---|---|---|---|---|
| 1 | Aarav Sharma | aarav(SELECT example FROM temp.vars).com | 9810000001 | Delhi |
| 2 | Priya Das | priya(SELECT example FROM temp.vars).com | 9830000002 | Kolkata |
| 3 | Rohan Mehta | rohan(SELECT example FROM temp.vars).com | 9820000003 | Mumbai |
| 4 | Sneha Iyer | sneha(SELECT example FROM temp.vars).com | 9840000004 | Chennai |
| 5 | Vikram Singh | vikram(SELECT example FROM temp.vars).com | 9829000005 | Jaipur |
| 6 | Ananya Roy | ananya(SELECT example FROM temp.vars).com | 9831000006 | Kolkata |
| 7 | Kabir Khan | kabir(SELECT example FROM temp.vars).com | 9811000007 | Delhi |
| 8 | Meera Nair | meera(SELECT example FROM temp.vars).com | 9847000008 | Kochi |

## Q2. Users who live in Kolkata (WHERE)

```sql
SELECT name, email FROM users WHERE city = 'Kolkata';
```

| name | email |
|---|---|
| Priya Das | priya(SELECT example FROM temp.vars).com |
| Ananya Roy | ananya(SELECT example FROM temp.vars).com |

## Q3. All trips, nearest start date first (ORDER BY)

```sql
SELECT trip_name, start_date, end_date, status FROM trips ORDER BY start_date;
```

| trip_name | start_date | end_date | status |
|---|---|---|---|
| Himachal Trip | 2026-05-10 | 2026-05-15 | Completed |
| Goa Beach Trip | 2026-10-02 | 2026-10-05 | Completed |
| Rajasthan Tour | 2027-01-20 | 2027-01-25 | Planned |
| Rishikesh Weekend | 2027-02-14 | 2027-02-16 | Planned |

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

## Q5. Trips that are still being planned

```sql
SELECT trip_name, start_date FROM trips WHERE status = 'Planned';
```

| trip_name | start_date |
|---|---|
| Rajasthan Tour | 2027-01-20 |
| Rishikesh Weekend | 2027-02-14 |

## Q6. How many users are registered (COUNT)

```sql
SELECT COUNT(*) AS total_users FROM users;
```

| total_users |
|---|
| 8 |

## Q7. Smallest, biggest and average expense (MIN, MAX, AVG)

```sql
SELECT MIN(amount) AS smallest, MAX(amount) AS biggest, ROUND(AVG(amount), 2) AS average
FROM expenses;
```

| smallest | biggest | average |
|---|---|---|
| 1600 | 12000 | 5427.27 |

## Q8. Overall expenditure of each trip (SUM + GROUP BY)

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

## Q9. Trips with more than 2 accepted members (HAVING)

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

## Q10. Total booking cost for each booking type (Hotel, Train, ...)

```sql
SELECT booking_type, COUNT(*) AS bookings, SUM(cost) AS total_cost
FROM bookings
GROUP BY booking_type;
```

| booking_type | bookings | total_cost |
|---|---|---|
| Bus | 1 | 1600 |
| Cab | 1 | 4000 |
| Flight | 1 | 9000 |
| Hotel | 4 | 32000 |
| Train | 2 | 5400 |

## Q11. One user in many trips: all trips of Aarav (INNER JOIN)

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

## Q12. One trip, many destinations: places in each trip

```sql
SELECT DISTINCT t.trip_name, d.name AS destination, d.state
FROM itinerary i
JOIN trips t ON t.trip_id = i.trip_id
JOIN destinations d ON d.destination_id = i.destination_id
ORDER BY t.trip_name;
```

| trip_name | destination | state |
|---|---|---|
| Goa Beach Trip | Goa | Goa |
| Himachal Trip | Shimla | Himachal Pradesh |
| Himachal Trip | Manali | Himachal Pradesh |
| Rajasthan Tour | Jaipur | Rajasthan |
| Rajasthan Tour | Udaipur | Rajasthan |
| Rishikesh Weekend | Rishikesh | Uttarakhand |

## Q13. Day-by-day itinerary of the Himachal Trip

```sql
SELECT i.visit_date, d.name AS place, i.activity
FROM itinerary i
JOIN destinations d ON d.destination_id = i.destination_id
WHERE i.trip_id = 1
ORDER BY i.visit_date;
```

| visit_date | place | activity |
|---|---|---|
| 2026-05-10 | Shimla | Mall Road walk |
| 2026-05-11 | Shimla | Kufri visit |
| 2026-05-12 | Manali | Solang Valley |
| 2026-05-13 | Manali | Rohtang Pass |
| 2026-05-14 | Manali | Old Manali cafes |

## Q14. Who paid each expense, and for which trip

```sql
SELECT t.trip_name, e.description, u.name AS paid_by, e.amount
FROM expenses e
JOIN trips t ON t.trip_id = e.trip_id
JOIN users u ON u.user_id = e.paid_by
ORDER BY t.trip_name;
```

| trip_name | description | paid_by | amount |
|---|---|---|---|
| Goa Beach Trip | Flight tickets | Rohan Mehta | 9000 |
| Goa Beach Trip | Sea Breeze Resort | Ananya Roy | 12000 |
| Goa Beach Trip | Scuba diving | Aarav Sharma | 4500 |
| Himachal Trip | Train tickets | Aarav Sharma | 2400 |
| Himachal Trip | Hotel Snow View | Priya Das | 6000 |
| Himachal Trip | Manali Heights hotel | Aarav Sharma | 9000 |
| Himachal Trip | Cab Shimla to Manali | Rohan Mehta | 4000 |
| Himachal Trip | Food and snacks | Sneha Iyer | 3200 |
| Rajasthan Tour | Train tickets | Aarav Sharma | 3000 |
| Rajasthan Tour | Hotel advance | Vikram Singh | 5000 |
| Rishikesh Weekend | Bus tickets | Kabir Khan | 1600 |

## Q15. Expense shared by many members: each member's share of every Himachal expense

```sql
SELECT e.description, e.amount, u.name AS member, s.share_amount
FROM expense_shares s
JOIN expenses e ON e.expense_id = s.expense_id
JOIN users u ON u.user_id = s.user_id
WHERE e.trip_id = 1;
```

| description | amount | member | share_amount |
|---|---|---|---|
| Train tickets | 2400 | Aarav Sharma | 600 |
| Train tickets | 2400 | Priya Das | 600 |
| Train tickets | 2400 | Rohan Mehta | 600 |
| Train tickets | 2400 | Sneha Iyer | 600 |
| Hotel Snow View | 6000 | Aarav Sharma | 1500 |
| Hotel Snow View | 6000 | Priya Das | 1500 |
| Hotel Snow View | 6000 | Rohan Mehta | 1500 |
| Hotel Snow View | 6000 | Sneha Iyer | 1500 |
| Manali Heights hotel | 9000 | Aarav Sharma | 2250 |
| Manali Heights hotel | 9000 | Priya Das | 2250 |
| Manali Heights hotel | 9000 | Rohan Mehta | 2250 |
| Manali Heights hotel | 9000 | Sneha Iyer | 2250 |
| Cab Shimla to Manali | 4000 | Aarav Sharma | 1000 |
| Cab Shimla to Manali | 4000 | Priya Das | 1000 |
| Cab Shimla to Manali | 4000 | Rohan Mehta | 1000 |
| Cab Shimla to Manali | 4000 | Sneha Iyer | 1000 |
| Food and snacks | 3200 | Aarav Sharma | 800 |
| Food and snacks | 3200 | Priya Das | 800 |
| Food and snacks | 3200 | Rohan Mehta | 800 |
| Food and snacks | 3200 | Sneha Iyer | 800 |

## Q16. All hotel bookings with the trip name

```sql
SELECT t.trip_name, b.provider, b.details, b.cost
FROM bookings b
JOIN trips t ON t.trip_id = b.trip_id
WHERE b.booking_type = 'Hotel';
```

| trip_name | provider | details | cost |
|---|---|---|---|
| Himachal Trip | Hotel Snow View | Shimla, 2 rooms, 2 nights | 6000 |
| Himachal Trip | Manali Heights | Manali, 2 rooms, 3 nights | 9000 |
| Goa Beach Trip | Sea Breeze Resort | Goa, 2 rooms, 3 nights | 12000 |
| Rajasthan Tour | Pink City Inn | Jaipur, 1 room, 3 nights | 5000 |

## Q17. Every user and how many trips they joined, including users with 0 (LEFT JOIN)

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

## Q18. Pending invitations: who has not answered yet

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

## Q19. Travel history of Aarav: completed trips with his rating and review

```sql
SELECT t.trip_name, t.start_date, m.rating, m.review
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
WHERE m.user_id = 1 AND t.status = 'Completed';
```

| trip_name | start_date | rating | review |
|---|---|---|---|
| Himachal Trip | 2026-05-10 | 5 | Amazing mountains and snow! |
| Goa Beach Trip | 2026-10-02 | 4 | Scuba diving was fun |

## Q20. Average rating of each trip

```sql
SELECT t.trip_name, AVG(m.rating) AS avg_rating
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
WHERE m.rating IS NOT NULL
GROUP BY t.trip_name;
```

| trip_name | avg_rating |
|---|---|
| Goa Beach Trip | 4.666666666666667 |
| Himachal Trip | 4.5 |

## Q21. Expenses bigger than the average expense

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

## Q22. Users who have never paid for anything

```sql
SELECT name FROM users
WHERE user_id NOT IN (SELECT paid_by FROM expenses);
```

| name |
|---|
| Meera Nair |

## Q23. Who paid, how much each member owes, and the pending balance (Himachal Trip)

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

## Q24. Meera accepts the Rajasthan Tour invitation (UPDATE)

```sql
UPDATE trip_members SET invite_status = 'Accepted'
WHERE trip_id = 3 AND user_id = 8;
```

*Done: 1 row(s) changed.*

## Q25. Remove declined invitations (DELETE)

```sql
DELETE FROM trip_members WHERE invite_status = 'Declined';
```

*Done: 1 row(s) changed.*

## T1. Add a new expense AND its shares together.

```sql
--     If any step fails, ROLLBACK undoes everything, so we never have
--     an expense without shares (all or nothing).
START TRANSACTION;
INSERT INTO expenses (trip_id, paid_by, description, amount, expense_date)
VALUES (3, 5, 'Dinner at Chokhi Dhani', 1800, '2027-01-21');
SET @new_id = LAST_INSERT_ID();
INSERT INTO expense_shares (expense_id, user_id, share_amount) VALUES
(@new_id, 5, 600), (@new_id, 1, 600), (@new_id, 8, 600);
COMMIT;
```

*Done: 3 row(s) changed.*

## T2. ROLLBACK example: delete all payments, then undo it

```sql
START TRANSACTION;
DELETE FROM payments;
ROLLBACK;
SELECT COUNT(*) AS payments_still_there FROM payments;
```

| payments_still_there |
|---|
| 4 |
