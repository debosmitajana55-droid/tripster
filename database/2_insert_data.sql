-- =============================================================
-- TRIPSTER  File 2: sample data
-- =============================================================
USE tripster;

INSERT INTO users (name, email, phone, city) VALUES
('Aarav Sharma', 'aarav@example.com', '9810000001', 'Delhi'),
('Priya Das',    'priya@example.com', '9830000002', 'Kolkata'),
('Rohan Mehta',  'rohan@example.com', '9820000003', 'Mumbai'),
('Sneha Iyer',   'sneha@example.com', '9840000004', 'Chennai'),
('Vikram Singh', 'vikram@example.com','9829000005', 'Jaipur'),
('Ananya Roy',   'ananya@example.com','9831000006', 'Kolkata'),
('Kabir Khan',   'kabir@example.com', '9811000007', 'Delhi'),
('Meera Nair',   'meera@example.com', '9847000008', 'Kochi');

INSERT INTO destinations (name, state) VALUES
('Shimla', 'Himachal Pradesh'),
('Manali', 'Himachal Pradesh'),
('Goa', 'Goa'),
('Jaipur', 'Rajasthan'),
('Udaipur', 'Rajasthan'),
('Rishikesh', 'Uttarakhand'),
('Darjeeling', 'West Bengal');

INSERT INTO trips (trip_name, created_by, start_date, end_date, status) VALUES
('Himachal Trip',     1, '2026-05-10', '2026-05-15', 'Completed'),
('Goa Beach Trip',    3, '2026-10-02', '2026-10-05', 'Completed'),
('Rajasthan Tour',    5, '2027-01-20', '2027-01-25', 'Planned'),
('Rishikesh Weekend', 7, '2027-02-14', '2027-02-16', 'Planned');

-- Aarav (user 1) is in 3 trips: one user, many trips
INSERT INTO trip_members (trip_id, user_id, invite_status, rating, review) VALUES
(1, 1, 'Accepted', 5, 'Amazing mountains and snow!'),
(1, 2, 'Accepted', 4, 'Great trip, very cold nights'),
(1, 3, 'Accepted', 5, 'Solang Valley was the best'),
(1, 4, 'Accepted', 4, 'Loved the food in Manali'),
(2, 3, 'Accepted', 5, 'Best beach holiday'),
(2, 1, 'Accepted', 4, 'Scuba diving was fun'),
(2, 6, 'Accepted', 5, 'Beautiful sunsets'),
(2, 7, 'Declined', NULL, NULL),
(3, 5, 'Accepted', NULL, NULL),
(3, 1, 'Accepted', NULL, NULL),
(3, 8, 'Invited',  NULL, NULL),
(3, 2, 'Invited',  NULL, NULL),
(4, 7, 'Accepted', NULL, NULL),
(4, 4, 'Accepted', NULL, NULL),
(4, 6, 'Invited',  NULL, NULL);

-- Himachal Trip has 2 destinations, Rajasthan Tour has 2: one trip, many destinations
INSERT INTO itinerary (trip_id, destination_id, visit_date, activity) VALUES
(1, 1, '2026-05-10', 'Mall Road walk'),
(1, 1, '2026-05-11', 'Kufri visit'),
(1, 2, '2026-05-12', 'Solang Valley'),
(1, 2, '2026-05-13', 'Rohtang Pass'),
(1, 2, '2026-05-14', 'Old Manali cafes'),
(2, 3, '2026-10-02', 'Baga Beach'),
(2, 3, '2026-10-03', 'Fort Aguada'),
(2, 3, '2026-10-04', 'Scuba diving'),
(3, 4, '2027-01-20', 'Amber Fort'),
(3, 4, '2027-01-21', 'Hawa Mahal'),
(3, 5, '2027-01-23', 'Lake Pichola boat ride'),
(4, 6, '2027-02-14', 'River rafting'),
(4, 6, '2027-02-15', 'Ganga Aarti');

INSERT INTO bookings (trip_id, booking_type, provider, details, booking_date, cost, booked_by) VALUES
(1, 'Train', 'Kalka Shimla Express', 'Delhi to Shimla, 4 seats', '2026-05-10', 2400, 1),
(1, 'Hotel', 'Hotel Snow View',      'Shimla, 2 rooms, 2 nights', '2026-05-10', 6000, 2),
(1, 'Hotel', 'Manali Heights',       'Manali, 2 rooms, 3 nights', '2026-05-12', 9000, 1),
(1, 'Cab',   'Himachal Cabs',        'Shimla to Manali',          '2026-05-12', 4000, 3),
(2, 'Flight','IndiGo',               'Mumbai to Goa, 3 seats',    '2026-10-02', 9000, 3),
(2, 'Hotel', 'Sea Breeze Resort',    'Goa, 2 rooms, 3 nights',    '2026-10-02', 12000, 6),
(3, 'Train', 'Ajmer Shatabdi',       'Delhi to Jaipur, 2 seats',  '2027-01-20', 3000, 1),
(3, 'Hotel', 'Pink City Inn',        'Jaipur, 1 room, 3 nights',  '2027-01-20', 5000, 5),
(4, 'Bus',   'Zingbus',              'Delhi to Rishikesh, 2 seats','2027-02-14', 1600, 7);

-- Who paid what (expense_id 1 to 11)
INSERT INTO expenses (trip_id, paid_by, description, amount, expense_date) VALUES
(1, 1, 'Train tickets',          2400, '2026-05-10'),
(1, 2, 'Hotel Snow View',        6000, '2026-05-10'),
(1, 1, 'Manali Heights hotel',   9000, '2026-05-12'),
(1, 3, 'Cab Shimla to Manali',   4000, '2026-05-12'),
(1, 4, 'Food and snacks',        3200, '2026-05-14'),
(2, 3, 'Flight tickets',         9000, '2026-10-02'),
(2, 6, 'Sea Breeze Resort',     12000, '2026-10-02'),
(2, 1, 'Scuba diving',           4500, '2026-10-04'),
(3, 1, 'Train tickets',          3000, '2027-01-10'),
(3, 5, 'Hotel advance',          5000, '2027-01-10'),
(4, 7, 'Bus tickets',            1600, '2027-02-01');

-- Each expense is split equally between the accepted members of that trip
INSERT INTO expense_shares (expense_id, user_id, share_amount) VALUES
(1, 1, 600),  (1, 2, 600),  (1, 3, 600),  (1, 4, 600),
(2, 1, 1500), (2, 2, 1500), (2, 3, 1500), (2, 4, 1500),
(3, 1, 2250), (3, 2, 2250), (3, 3, 2250), (3, 4, 2250),
(4, 1, 1000), (4, 2, 1000), (4, 3, 1000), (4, 4, 1000),
(5, 1, 800),  (5, 2, 800),  (5, 3, 800),  (5, 4, 800),
(6, 3, 3000), (6, 1, 3000), (6, 6, 3000),
(7, 3, 4000), (7, 1, 4000), (7, 6, 4000),
(8, 3, 1500), (8, 1, 1500), (8, 6, 1500),
(9, 5, 1500), (9, 1, 1500),
(10, 5, 2500), (10, 1, 2500),
(11, 7, 800), (11, 4, 800);

-- Members paying each other back
INSERT INTO payments (trip_id, paid_by, paid_to, amount, payment_date) VALUES
(1, 3, 1, 2150, '2026-05-16'),
(1, 2, 1, 150,  '2026-05-16'),
(1, 4, 1, 2000, '2026-05-18'),
(2, 1, 6, 3500, '2026-10-06');
