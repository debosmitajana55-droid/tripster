// =============================================================
// ALL the SQL the website uses, in one place.
// Each button runs ONE of these, by its name.
// The "?" marks are filled with what the user typed
// (this keeps the database safe from SQL injection).
// =============================================================

const ACTIONS = {
  // ---------- TRIPS ----------
  listTrips: `SELECT t.trip_id, t.trip_name, t.start_date, t.end_date, t.status,
                (SELECT COUNT(*) FROM trip_members m WHERE m.trip_id = t.trip_id AND m.invite_status = 'Accepted') AS members,
                (SELECT COALESCE(SUM(amount), 0) FROM expenses e WHERE e.trip_id = t.trip_id) AS total_spent
              FROM trips t WHERE t.status LIKE ? ORDER BY t.start_date`,
  addTrip: `INSERT INTO trips (trip_name, created_by, start_date, end_date) VALUES (?, ?, ?, ?)`,
  addMember: `INSERT INTO trip_members (trip_id, user_id, invite_status) VALUES (?, ?, 'Accepted')`,
  updateTripStatus: `UPDATE trips SET status = ? WHERE trip_id = ?`,
  deleteTrip: `DELETE FROM trips WHERE trip_id = ?`,

  // ---------- ONE TRIP ----------
  listMembers: `SELECT m.user_id, u.name, m.invite_status FROM trip_members m
                JOIN users u ON u.user_id = m.user_id WHERE m.trip_id = ? ORDER BY u.name`,
  answerInvite: `UPDATE trip_members SET invite_status = ? WHERE trip_id = ? AND user_id = ?`,
  listItinerary: `SELECT i.visit_date, d.name AS place, i.activity FROM itinerary i
                  JOIN destinations d ON d.destination_id = i.destination_id
                  WHERE i.trip_id = ? ORDER BY i.visit_date`,
  listBookings: `SELECT booking_type, provider, details, cost FROM bookings
                 WHERE trip_id = ? ORDER BY booking_date`,
  listExpenses: `SELECT e.expense_id, e.expense_date, e.description, u.name AS paid_by, e.amount
                 FROM expenses e JOIN users u ON u.user_id = e.paid_by
                 WHERE e.trip_id = ? ORDER BY e.expense_date`,
  // "addExpense" is a TRANSACTION, written in server.js
  deleteExpense: `DELETE FROM expenses WHERE expense_id = ?`,
  listPayments: `SELECT a.name AS paid_by, b.name AS paid_to, p.amount FROM payments p
                 JOIN users a ON a.user_id = p.paid_by JOIN users b ON b.user_id = p.paid_to
                 WHERE p.trip_id = ?`,
  // same as query Q18: balance = paid - share + sent back - received back
  balances: `SELECT name, paid, share, paid - share + sent - received AS balance
             FROM (
               SELECT u.name,
                 (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE trip_id = m.trip_id AND paid_by = u.user_id) AS paid,
                 (SELECT COALESCE(SUM(s.share_amount), 0) FROM expense_shares s JOIN expenses e ON e.expense_id = s.expense_id
                   WHERE e.trip_id = m.trip_id AND s.user_id = u.user_id) AS share,
                 (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE trip_id = m.trip_id AND paid_by = u.user_id) AS sent,
                 (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE trip_id = m.trip_id AND paid_to = u.user_id) AS received
               FROM trip_members m JOIN users u ON u.user_id = m.user_id
               WHERE m.trip_id = ? AND m.invite_status = 'Accepted'
             ) AS money`,

  // ---------- USERS ----------
  listUsers: `SELECT user_id, name, email, phone, city FROM users
              WHERE name LIKE ? OR city LIKE ? ORDER BY name`,
  addUser: `INSERT INTO users (name, email, phone, city) VALUES (?, ?, ?, ?)`,
  updateUser: `UPDATE users SET phone = ?, city = ? WHERE user_id = ?`,
  deleteUser: `DELETE FROM users WHERE user_id = ?`,

  // ---------- REPORTS ----------
  reportCounts: `SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM trips) AS trips,
                        (SELECT COALESCE(SUM(amount), 0) FROM expenses) AS total_spent`,
  reportTripTotals: `SELECT t.trip_name, COALESCE(SUM(e.amount), 0) AS total_spent
                     FROM trips t LEFT JOIN expenses e ON e.trip_id = t.trip_id
                     GROUP BY t.trip_id, t.trip_name ORDER BY total_spent DESC`,
  reportTopPayers: `SELECT u.name, SUM(e.amount) AS total_paid FROM expenses e
                    JOIN users u ON u.user_id = e.paid_by
                    GROUP BY u.user_id, u.name ORDER BY total_paid DESC`,
  reportRatings: `SELECT t.trip_name, ROUND(AVG(m.rating), 1) AS rating FROM trip_members m
                  JOIN trips t ON t.trip_id = m.trip_id WHERE m.rating IS NOT NULL
                  GROUP BY t.trip_id, t.trip_name`,
};

// lets server.js (Node) and the live website (browser) both use this file
if (typeof module !== "undefined") module.exports = ACTIONS;
