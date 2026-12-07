-- =============================================================
-- TRIPSTER  File 3: 20 SQL queries + 1 transaction
-- =============================================================
USE tripster;

-- Q1. Show all users (SELECT)
SELECT * FROM users;

-- Q2. Users who live in Kolkata (WHERE)
SELECT name, email FROM users WHERE city = 'Kolkata';

-- Q3. All trips, earliest first (ORDER BY)
SELECT trip_name, start_date, status FROM trips ORDER BY start_date;

-- Q4. Different states we have destinations in (DISTINCT)
SELECT DISTINCT state FROM destinations;

-- Q5. How many users are registered (COUNT)
SELECT COUNT(*) AS total_users FROM users;

-- Q6. Smallest, biggest and average expense (MIN, MAX, AVG)
SELECT MIN(amount) AS smallest, MAX(amount) AS biggest, AVG(amount) AS average
FROM expenses;

-- Q7. Overall expenditure of each trip (SUM + GROUP BY)
SELECT trip_id, SUM(amount) AS total_expenditure
FROM expenses
GROUP BY trip_id;

-- Q8. Trips with more than 2 accepted members (GROUP BY + HAVING)
SELECT trip_id, COUNT(*) AS members
FROM trip_members
WHERE invite_status = 'Accepted'
GROUP BY trip_id
HAVING COUNT(*) > 2;

-- Q9. Total cost of each booking type: hotel and transport (GROUP BY)
SELECT booking_type, SUM(cost) AS total_cost
FROM bookings
GROUP BY booking_type;

-- Q10. One user in many trips: all trips of Aarav (INNER JOIN, 3 tables)
SELECT u.name, t.trip_name, m.invite_status
FROM trip_members m
JOIN users u ON u.user_id = m.user_id
JOIN trips t ON t.trip_id = m.trip_id
WHERE u.name = 'Aarav Sharma';

-- Q11. One trip, many destinations: the places in each trip (JOIN)
SELECT DISTINCT t.trip_name, d.name AS destination
FROM itinerary i
JOIN trips t ON t.trip_id = i.trip_id
JOIN destinations d ON d.destination_id = i.destination_id;

-- Q12. Who paid each expense (JOIN)
SELECT t.trip_name, e.description, u.name AS paid_by, e.amount
FROM expenses e
JOIN trips t ON t.trip_id = e.trip_id
JOIN users u ON u.user_id = e.paid_by;

-- Q13. Expense shared by many members: each member's share in the Himachal Trip (JOIN)
SELECT e.description, u.name AS member, s.share_amount
FROM expense_shares s
JOIN expenses e ON e.expense_id = s.expense_id
JOIN users u ON u.user_id = s.user_id
WHERE e.trip_id = 1;

-- Q14. Every user and how many trips they joined, including users with 0 (LEFT JOIN)
SELECT u.name, COUNT(m.trip_id) AS trips_joined
FROM users u
LEFT JOIN trip_members m ON m.user_id = u.user_id AND m.invite_status = 'Accepted'
GROUP BY u.user_id, u.name;

-- Q15. Pending invitations: who has not answered yet (JOIN + WHERE)
SELECT t.trip_name, u.name
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
JOIN users u ON u.user_id = m.user_id
WHERE m.invite_status = 'Invited';

-- Q16. Travel history of Aarav with his ratings and reviews (JOIN)
SELECT t.trip_name, t.start_date, t.status, m.rating, m.review
FROM trip_members m
JOIN trips t ON t.trip_id = m.trip_id
WHERE m.user_id = 1;

-- Q17. Expenses bigger than the average expense (SUBQUERY)
SELECT description, amount FROM expenses
WHERE amount > (SELECT AVG(amount) FROM expenses);

-- Q18. Pending balance of each member of the Himachal Trip (SUBQUERIES)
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

-- Q19. Meera accepts the Rajasthan Tour invitation (UPDATE)
UPDATE trip_members SET invite_status = 'Accepted'
WHERE trip_id = 3 AND user_id = 8;

-- Q20. Remove declined invitations (DELETE)
DELETE FROM trip_members WHERE invite_status = 'Declined';

-- T1. TRANSACTION: add a new expense AND its shares together.
--     COMMIT saves everything. If any step fails, ROLLBACK undoes everything,
--     so there is never an expense without shares (all or nothing).
START TRANSACTION;
INSERT INTO expenses (trip_id, paid_by, description, amount, expense_date)
VALUES (3, 5, 'Dinner at Chokhi Dhani', 1800, '2027-01-21');
SET @new_id = LAST_INSERT_ID();
INSERT INTO expense_shares (expense_id, user_id, share_amount) VALUES
(@new_id, 5, 600), (@new_id, 1, 600), (@new_id, 8, 600);
COMMIT;
