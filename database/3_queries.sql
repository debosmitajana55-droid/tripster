-- =============================================================
-- TRIPSTER  File 3: 25 SQL queries + 1 transaction
-- =============================================================
USE tripster;

-- ---------- A. Basic SELECT, WHERE, ORDER BY, DISTINCT ----------

-- Q1. Show all users
SELECT * FROM users;

-- Q2. Users who live in Kolkata (WHERE)
SELECT name, email FROM users WHERE city = 'Kolkata';

-- Q3. All trips, nearest start date first (ORDER BY)
SELECT trip_name, start_date, end_date, status FROM trips ORDER BY start_date;

-- Q4. Different states we have destinations in (DISTINCT)
SELECT DISTINCT state FROM destinations;

-- Q5. Trips that are still being planned
SELECT trip_name, start_date FROM trips WHERE status = 'Planned';

-- ---------- B. Aggregate functions ----------

-- Q6. How many users are registered (COUNT)
SELECT COUNT(*) AS total_users FROM users;

-- Q7. Smallest, biggest and average expense (MIN, MAX, AVG)
SELECT MIN(amount) AS smallest, MAX(amount) AS biggest, ROUND(AVG(amount), 2) AS average
FROM expenses;

-- ---------- C. GROUP BY and HAVING ----------

-- Q8. Overall expenditure of each trip (SUM + GROUP BY)
SELECT trip_id, SUM(amount) AS total_expenditure
FROM expenses
GROUP BY trip_id;

-- Q9. Trips with more than 2 accepted members (HAVING)
SELECT trip_id, COUNT(*) AS members
FROM trip_members
WHERE invite_status = 'Accepted'
GROUP BY trip_id
HAVING COUNT(*) > 2;

-- Q10. Total booking cost for each booking type (Hotel, Train, ...)
SELECT booking_type, COUNT(*) AS bookings, SUM(cost) AS total_cost
FROM bookings
GROUP BY booking_type;

-- ---------- D. JOINS (queries on many related tables) ----------

-- Q11. One user in many trips: all trips of Aarav (INNER JOIN)
SELECT u.name, t.trip_name, m.invite_status
FROM trip_members m
JOIN users u ON u.user_id = m.user_id
JOIN trips t ON t.trip_id = m.trip_id
WHERE u.name = 'Aarav Sharma';

-- Q12. One trip, many destinations: places in each trip
SELECT DISTINCT t.trip_name, d.name AS destination, d.state
FROM itinerary i
JOIN trips t ON t.trip_id = i.trip_id
JOIN destinations d ON d.destination_id = i.destination_id
ORDER BY t.trip_name;

-- Q13. Day-by-day itinerary of the Himachal Trip
SELECT i.visit_date, d.name AS place, i.activity
FROM itinerary i
JOIN destinations d ON d.destination_id = i.destination_id
WHERE i.trip_id = 1
ORDER BY i.visit_date;

-- Q14. Who paid each expense, and for which trip
SELECT t.trip_name, e.description, u.name AS paid_by, e.amount
FROM expenses e
JOIN trips t ON t.trip_id = e.trip_id
JOIN users u ON u.user_id = e.paid_by
ORDER BY t.trip_name;

-- Q15. Expense shared by many members: each member's share of every Himachal expense
SELECT e.description, e.amount, u.name AS member, s.share_amount
FROM expense_shares s
JOIN expenses e ON e.expense_id = s.expense_id
JOIN users u ON u.user_id = s.user_id
WHERE e.trip_id = 1;

-- Q16. All hotel bookings with the trip name
SELECT t.trip_name, b.provider, b.details, b.cost
FROM bookings b
JOIN trips t ON t.trip_id = b.trip_id
WHERE b.booking_type = 'Hotel';

-- Q17. Every user and how many trips they joined, including users with 0 (LEFT JOIN)
SELECT u.name, COUNT(m.trip_id) AS trips_joined
FROM users u
LEFT JOIN trip_members m ON m.user_id = u.user_id AND m.invite_status = 'Accepted'
GROUP BY u.user_id, u.name;

-- Q18. Pending invitations: who has not answered yet
SELECT t.trip_name, u.name
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
JOIN users u ON u.user_id = m.user_id
WHERE m.invite_status = 'Invited';

-- Q19. Travel history of Aarav: completed trips with his rating and review
SELECT t.trip_name, t.start_date, m.rating, m.review
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
WHERE m.user_id = 1 AND t.status = 'Completed';

-- Q20. Average rating of each trip
SELECT t.trip_name, AVG(m.rating) AS avg_rating
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
WHERE m.rating IS NOT NULL
GROUP BY t.trip_name;

-- ---------- E. Subqueries ----------

-- Q21. Expenses bigger than the average expense
SELECT description, amount FROM expenses
WHERE amount > (SELECT AVG(amount) FROM expenses);

-- Q22. Users who have never paid for anything
SELECT name FROM users
WHERE user_id NOT IN (SELECT paid_by FROM expenses);

-- Q23. Who paid, how much each member owes, and the pending balance (Himachal Trip)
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

-- ---------- F. UPDATE and DELETE ----------

-- Q24. Meera accepts the Rajasthan Tour invitation (UPDATE)
UPDATE trip_members SET invite_status = 'Accepted'
WHERE trip_id = 3 AND user_id = 8;

-- Q25. Remove declined invitations (DELETE)
DELETE FROM trip_members WHERE invite_status = 'Declined';

-- ---------- G. TRANSACTION ----------
-- T1. Add a new expense AND its shares together.
--     If any step fails, ROLLBACK undoes everything, so we never have
--     an expense without shares (all or nothing).
START TRANSACTION;
INSERT INTO expenses (trip_id, paid_by, description, amount, expense_date)
VALUES (3, 5, 'Dinner at Chokhi Dhani', 1800, '2027-01-21');
SET @new_id = LAST_INSERT_ID();
INSERT INTO expense_shares (expense_id, user_id, share_amount) VALUES
(@new_id, 5, 600), (@new_id, 1, 600), (@new_id, 8, 600);
COMMIT;

-- T2. ROLLBACK example: delete all payments, then undo it
START TRANSACTION;
DELETE FROM payments;
ROLLBACK;
SELECT COUNT(*) AS payments_still_there FROM payments;
