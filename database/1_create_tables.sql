-- =============================================================
-- TRIPSTER: Friends' Trip Planner and Management System
-- File 1: create the database and its 9 tables (MySQL)
-- =============================================================

DROP DATABASE IF EXISTS tripster;
CREATE DATABASE tripster;
USE tripster;

-- 1. USERS: every person using the app (their profile)
CREATE TABLE users (
    user_id  INT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(50)  NOT NULL,
    email    VARCHAR(100) NOT NULL UNIQUE,
    phone    VARCHAR(15),
    city     VARCHAR(50)
);

-- 2. DESTINATIONS: places that can be visited
CREATE TABLE destinations (
    destination_id INT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(50) NOT NULL,
    state          VARCHAR(50) NOT NULL
);

-- 3. TRIPS: one row per trip
CREATE TABLE trips (
    trip_id    INT AUTO_INCREMENT PRIMARY KEY,
    trip_name  VARCHAR(100) NOT NULL,
    created_by INT  NOT NULL,
    start_date DATE NOT NULL,
    end_date   DATE NOT NULL,
    status     ENUM('Planned', 'Completed') NOT NULL DEFAULT 'Planned',
    FOREIGN KEY (created_by) REFERENCES users(user_id),
    CHECK (end_date >= start_date)
);

-- 4. TRIP_MEMBERS: who is invited to which trip, their answer,
--    and their review after the trip.
--    (links USERS and TRIPS: one user in many trips, one trip has many users)
CREATE TABLE trip_members (
    trip_id       INT NOT NULL,
    user_id       INT NOT NULL,
    invite_status ENUM('Invited', 'Accepted', 'Declined') NOT NULL DEFAULT 'Invited',
    rating        INT,
    review        VARCHAR(200),
    PRIMARY KEY (trip_id, user_id),
    FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    CHECK (rating BETWEEN 1 AND 5)
);

-- 5. ITINERARY: the travel schedule. Which place, on which day, doing what.
--    (links TRIPS and DESTINATIONS: one trip has many destinations)
CREATE TABLE itinerary (
    itinerary_id   INT AUTO_INCREMENT PRIMARY KEY,
    trip_id        INT  NOT NULL,
    destination_id INT  NOT NULL,
    visit_date     DATE NOT NULL,
    activity       VARCHAR(100) NOT NULL,
    FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE,
    FOREIGN KEY (destination_id) REFERENCES destinations(destination_id)
);

-- 6. BOOKINGS: hotel (accommodation) and transport (flight/train/bus/cab) bookings
CREATE TABLE bookings (
    booking_id   INT AUTO_INCREMENT PRIMARY KEY,
    trip_id      INT NOT NULL,
    booking_type ENUM('Hotel', 'Flight', 'Train', 'Bus', 'Cab') NOT NULL,
    provider     VARCHAR(100) NOT NULL,
    details      VARCHAR(100),
    booking_date DATE NOT NULL,
    cost         DECIMAL(10,2) NOT NULL,
    booked_by    INT NOT NULL,
    FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE,
    FOREIGN KEY (booked_by) REFERENCES users(user_id),
    CHECK (cost >= 0)
);

-- 7. EXPENSES: money spent on a trip, and WHO PAID it
CREATE TABLE expenses (
    expense_id   INT AUTO_INCREMENT PRIMARY KEY,
    trip_id      INT NOT NULL,
    paid_by      INT NOT NULL,
    description  VARCHAR(100) NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    expense_date DATE NOT NULL,
    FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE,
    FOREIGN KEY (paid_by) REFERENCES users(user_id),
    CHECK (amount > 0)
);

-- 8. EXPENSE_SHARES: how much of each expense each member must pay
--    (links EXPENSES and USERS: one expense is shared by many members)
CREATE TABLE expense_shares (
    expense_id   INT NOT NULL,
    user_id      INT NOT NULL,
    share_amount DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (expense_id, user_id),
    FOREIGN KEY (expense_id) REFERENCES expenses(expense_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    CHECK (share_amount >= 0)
);

-- 9. PAYMENTS: one member paying back another member
CREATE TABLE payments (
    payment_id   INT AUTO_INCREMENT PRIMARY KEY,
    trip_id      INT NOT NULL,
    paid_by      INT NOT NULL,
    paid_to      INT NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    FOREIGN KEY (trip_id) REFERENCES trips(trip_id) ON DELETE CASCADE,
    FOREIGN KEY (paid_by) REFERENCES users(user_id),
    FOREIGN KEY (paid_to) REFERENCES users(user_id),
    CHECK (amount > 0),
    CHECK (paid_by <> paid_to)
);
