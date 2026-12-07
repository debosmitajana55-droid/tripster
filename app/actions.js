// =============================================================
// ALL the SQL the website uses, in one place.
// Each button on the website runs ONE of these by its name.
// The "?" marks are filled with the values the user typed
// (this is safe: it stops SQL injection).
// =============================================================

const ACTIONS = {
  // ---------- USERS ----------
  listUsers: `SELECT user_id, name, email, phone, city FROM users
              WHERE name LIKE ? OR city LIKE ? ORDER BY name`,
  addUser: `INSERT INTO users (name, email, phone, city) VALUES (?, ?, ?, ?)`,
  updateUser: `UPDATE users SET phone = ?, city = ? WHERE user_id = ?`,
  deleteUser: `DELETE FROM users WHERE user_id = ?`,
  travelHistory: `SELECT t.trip_name, t.start_date, t.status, m.invite_status, m.rating, m.review
                  FROM trip_members m JOIN trips t ON t.trip_id = m.trip_id
                  WHERE m.user_id = ? ORDER BY t.start_date`,

  // ---------- DESTINATIONS ----------
  listDestinations: `SELECT * FROM destinations ORDER BY name`,
  addDestination: `INSERT INTO destinations (name, state) VALUES (?, ?)`,

  // ---------- TRIPS ----------
  listTrips: `SELECT t.trip_id, t.trip_name, u.name AS created_by, t.start_date, t.end_date, t.status
              FROM trips t JOIN users u ON u.user_id = t.created_by
              WHERE t.status LIKE ? ORDER BY t.start_date`,
  addTrip: `INSERT INTO trips (trip_name, created_by, start_date, end_date) VALUES (?, ?, ?, ?)`,
  updateTripStatus: `UPDATE trips SET status = ? WHERE trip_id = ?`,
  deleteTrip: `DELETE FROM trips WHERE trip_id = ?`,

  // ---------- MEMBERS AND INVITATIONS ----------
  listMembers: `SELECT m.user_id, u.name, m.invite_status, m.rating, m.review
                FROM trip_members m JOIN users u ON u.user_id = m.user_id
                WHERE m.trip_id = ? ORDER BY u.name`,
  addMember: `INSERT INTO trip_members (trip_id, user_id, invite_status) VALUES (?, ?, ?)`,
  answerInvite: `UPDATE trip_members SET invite_status = ? WHERE trip_id = ? AND user_id = ?`,
  addReview: `UPDATE trip_members SET rating = ?, review = ? WHERE trip_id = ? AND user_id = ?`,

  // ---------- ITINERARY ----------
  listItinerary: `SELECT i.itinerary_id, i.visit_date, d.name AS place, i.activity
                  FROM itinerary i JOIN destinations d ON d.destination_id = i.destination_id
                  WHERE i.trip_id = ? ORDER BY i.visit_date`,
  addItinerary: `INSERT INTO itinerary (trip_id, destination_id, visit_date, activity) VALUES (?, ?, ?, ?)`,
  deleteItinerary: `DELETE FROM itinerary WHERE itinerary_id = ?`,

  // ---------- BOOKINGS (hotel + transport) ----------
  listBookings: `SELECT b.booking_id, b.booking_type, b.provider, b.details, b.booking_date, b.cost, u.name AS booked_by
                 FROM bookings b JOIN users u ON u.user_id = b.booked_by
                 WHERE b.trip_id = ? ORDER BY b.booking_date`,
  addBooking: `INSERT INTO bookings (trip_id, booking_type, provider, details, booking_date, cost, booked_by)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
  deleteBooking: `DELETE FROM bookings WHERE booking_id = ?`,

  // ---------- EXPENSES ----------
  listExpenses: `SELECT e.expense_id, e.expense_date, e.description, u.name AS paid_by, e.amount,
                        (SELECT COUNT(*) FROM expense_shares s WHERE s.expense_id = e.expense_id) AS shared_by
                 FROM expenses e JOIN users u ON u.user_id = e.paid_by
                 WHERE e.trip_id = ? ORDER BY e.expense_date`,
  // addExpense is a TRANSACTION: see addExpense() in server.js
  deleteExpense: `DELETE FROM expenses WHERE expense_id = ?`,

  // ---------- PAYMENTS AND BALANCES ----------
  listPayments: `SELECT p.payment_date, a.name AS paid_by, b.name AS paid_to, p.amount
                 FROM payments p JOIN users a ON a.user_id = p.paid_by JOIN users b ON b.user_id = p.paid_to
                 WHERE p.trip_id = ? ORDER BY p.payment_date`,
  addPayment: `INSERT INTO payments (trip_id, paid_by, paid_to, amount, payment_date) VALUES (?, ?, ?, ?, ?)`,
  // same as query Q23 in 3_queries.sql (the 4 "?" are the trip id)
  balances: `SELECT name, paid, share, sent, received, paid - share + sent - received AS balance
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

  // ---------- REPORTS ----------
  reportTripTotals: `SELECT t.trip_name, t.status, COUNT(e.expense_id) AS expenses, COALESCE(SUM(e.amount), 0) AS total_expenditure
                     FROM trips t LEFT JOIN expenses e ON e.trip_id = t.trip_id
                     GROUP BY t.trip_id, t.trip_name, t.status ORDER BY total_expenditure DESC`,
  reportTopPayers: `SELECT u.name, SUM(e.amount) AS total_paid FROM expenses e JOIN users u ON u.user_id = e.paid_by
                    GROUP BY u.user_id, u.name ORDER BY total_paid DESC`,
  reportDestinations: `SELECT d.name, d.state, COUNT(DISTINCT i.trip_id) AS trips
                       FROM destinations d LEFT JOIN itinerary i ON i.destination_id = d.destination_id
                       GROUP BY d.destination_id, d.name, d.state ORDER BY trips DESC, d.name`,
  reportRatings: `SELECT t.trip_name, ROUND(AVG(m.rating), 1) AS avg_rating, COUNT(m.rating) AS reviews
                  FROM trip_members m JOIN trips t ON t.trip_id = m.trip_id
                  WHERE m.rating IS NOT NULL GROUP BY t.trip_id, t.trip_name`,
};

// lets server.js (Node) and the live website (browser) both use this file
if (typeof module !== "undefined") module.exports = ACTIONS;
