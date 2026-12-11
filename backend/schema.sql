-- =================================================================
--          DATABASE SCHEMA & MOCK DATA SCRIPT
-- =================================================================


-- =================================================================
--          SCHEMA CREATION
-- =================================================================

-- User & Admin Management
CREATE TABLE Users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    dob DATE NOT NULL,
    nid VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_users_email ON Users(email);
CREATE INDEX idx_users_nid ON Users(nid);

CREATE TABLE Admins (
    admin_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE AdminActionLogs (
    log_id SERIAL PRIMARY KEY,
    admin_id INT NOT NULL,
    entity_type TEXT NOT NULL CHECK (entity_type IN ('User', 'Booking', 'ScheduleVehicle', 'Vehicle', 'Route', 'Admin')),
    entity_id INT NOT NULL,
    action TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_admin_action_log_admin_id ON AdminActionLogs(admin_id);
CREATE INDEX idx_admin_action_log_entity ON AdminActionLogs(entity_type, entity_id);

CREATE TABLE Notices (
    notice_id SERIAL PRIMARY KEY,
    admin_id INT NOT NULL,
    route VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES Admins(admin_id)
);

-- Transportation Network
CREATE TABLE Vehicles (
    vehicle_id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL CHECK (type IN ('train', 'bus', 'plane')),
    passenger_capacity INT NOT NULL CHECK (passenger_capacity > 0),
    registration_number VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE Routes (
    route_id SERIAL PRIMARY KEY,
    start_location VARCHAR(255) NOT NULL,
    end_location VARCHAR(255) NOT NULL,
    description TEXT
);

CREATE TABLE Stops (
    stop_id SERIAL PRIMARY KEY,
    route_id INT NOT NULL,
    location VARCHAR(255) NOT NULL,
    sequence INT NOT NULL,
    arrival_time TIME,
    departure_time TIME
);
CREATE UNIQUE INDEX idx_stops_route_sequence ON Stops(route_id, sequence);

CREATE TABLE ScheduleVehicles (
    schedule_vehicle_id SERIAL PRIMARY KEY,
    route_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    date DATE NOT NULL,
    base_price NUMERIC(10, 2) NOT NULL CHECK (base_price >= 0),
    booked_passengers INT DEFAULT 0 NOT NULL CHECK (booked_passengers >= 0)
);
CREATE UNIQUE INDEX idx_schedule_vehicle_route_date_vehicle ON ScheduleVehicles(route_id, date, vehicle_id);

CREATE TABLE TicketClasses (
    class_id SERIAL PRIMARY KEY,
    vehicle_type VARCHAR(50) NOT NULL CHECK (vehicle_type IN ('train', 'bus', 'plane')),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price_multiplier NUMERIC(5, 2) NOT NULL CHECK (price_multiplier > 0)
);
CREATE UNIQUE INDEX idx_ticket_classes_type_name ON TicketClasses(vehicle_type, name);

CREATE TABLE ClassCapacity (
    class_capacity_id SERIAL PRIMARY KEY,
    schedule_vehicle_id INT NOT NULL,
    class_id INT NOT NULL,
    capacity INT NOT NULL CHECK (capacity > 0),
    booked_seats INT DEFAULT 0 NOT NULL CHECK (booked_seats >= 0)
);
CREATE UNIQUE INDEX idx_class_capacity_schedule_class ON ClassCapacity(schedule_vehicle_id, class_id);

CREATE TABLE SeatLayouts (
    seat_layout_id SERIAL PRIMARY KEY,
    vehicle_id INT NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    row_number INT NOT NULL,
    column_number INT NOT NULL,
    class_id INT NOT NULL
);
CREATE UNIQUE INDEX idx_seat_layout_vehicle_seat ON SeatLayouts(vehicle_id, seat_number);

-- Booking & Ticketing
CREATE TABLE Bookings (
    booking_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    schedule_vehicle_id INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);
CREATE INDEX idx_bookings_user_status ON Bookings(user_id, status);
CREATE INDEX idx_bookings_schedule_vehicle_id ON Bookings(schedule_vehicle_id);

CREATE TABLE Tickets (
    ticket_id SERIAL PRIMARY KEY,
    booking_id INT NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    class_id INT NOT NULL,
    origin_stop_id INT NOT NULL,
    destination_stop_id INT NOT NULL,
    final_price NUMERIC(10, 2) NOT NULL CHECK (final_price >= 0)
);
CREATE INDEX idx_tickets_booking_id ON Tickets(booking_id);

-- Payment & Refund
CREATE TABLE Payments (
    payment_id SERIAL PRIMARY KEY,
    booking_id INT NOT NULL,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'mobile', 'bank', 'card')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'refunded', 'failed')),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
    payment_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    transaction_id VARCHAR(100)
);
CREATE INDEX idx_payments_booking_id ON Payments(booking_id);

-- SSL Payment Sessions
CREATE TABLE PaymentSessions (
    session_id SERIAL PRIMARY KEY,
    booking_id INT NOT NULL,
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
    currency VARCHAR(3) DEFAULT 'BDT',
    session_data JSONB,
    status VARCHAR(20) NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated', 'completed', 'failed', 'cancelled')),
    validation_id VARCHAR(100),
    bank_transaction_id VARCHAR(100),
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);
CREATE INDEX idx_payment_sessions_booking_id ON PaymentSessions(booking_id);
CREATE INDEX idx_payment_sessions_transaction_id ON PaymentSessions(transaction_id);

CREATE TABLE refunds (
    refund_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    user_id INT NOT NULL,
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    status ENUM('pending', 'approved', 'rejected', 'automated') NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    reason TEXT,
    admin_id INT,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (admin_id) REFERENCES users(user_id)
);
CREATE INDEX idx_refunds_payment_id ON Refunds(payment_id);

-- Seat Reservation
CREATE TABLE SeatReservations (
    reservation_id SERIAL PRIMARY KEY,
    schedule_vehicle_id INT NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    user_id INT NOT NULL,
    booking_id INT,
    status VARCHAR(20) NOT NULL DEFAULT 'held' CHECK (status IN ('held', 'booked', 'expired')),
    reserved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);
CREATE UNIQUE INDEX idx_seat_reservations_vehicle_seat ON SeatReservations(schedule_vehicle_id, seat_number);

-- Feedback Table
CREATE TABLE Feedbacks (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(user_id)
);
-- =================================================================
--          FOREIGN KEY CONSTRAINTS
-- =================================================================

ALTER TABLE AdminActionLogs ADD CONSTRAINT fk_admin_action_logs_admin_id FOREIGN KEY (admin_id) REFERENCES Admins(admin_id);
ALTER TABLE Stops ADD CONSTRAINT fk_stops_route_id FOREIGN KEY (route_id) REFERENCES Routes(route_id);
ALTER TABLE ScheduleVehicles ADD CONSTRAINT fk_schedule_vehicles_route_id FOREIGN KEY (route_id) REFERENCES Routes(route_id);
ALTER TABLE ScheduleVehicles ADD CONSTRAINT fk_schedule_vehicles_vehicle_id FOREIGN KEY (vehicle_id) REFERENCES Vehicles(vehicle_id);
ALTER TABLE ClassCapacity ADD CONSTRAINT fk_class_capacity_schedule_vehicle_id FOREIGN KEY (schedule_vehicle_id) REFERENCES ScheduleVehicles(schedule_vehicle_id);
ALTER TABLE ClassCapacity ADD CONSTRAINT fk_class_capacity_class_id FOREIGN KEY (class_id) REFERENCES TicketClasses(class_id);
ALTER TABLE SeatLayouts ADD CONSTRAINT fk_seat_layouts_vehicle_id FOREIGN KEY (vehicle_id) REFERENCES Vehicles(vehicle_id);
ALTER TABLE SeatLayouts ADD CONSTRAINT fk_seat_layouts_class_id FOREIGN KEY (class_id) REFERENCES TicketClasses(class_id);
ALTER TABLE Bookings ADD CONSTRAINT fk_bookings_user_id FOREIGN KEY (user_id) REFERENCES Users(user_id);
ALTER TABLE Bookings ADD CONSTRAINT fk_bookings_schedule_vehicle_id FOREIGN KEY (schedule_vehicle_id) REFERENCES ScheduleVehicles(schedule_vehicle_id);
ALTER TABLE Tickets ADD CONSTRAINT fk_tickets_booking_id FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id) ON DELETE CASCADE;
ALTER TABLE Tickets ADD CONSTRAINT fk_tickets_class_id FOREIGN KEY (class_id) REFERENCES TicketClasses(class_id);
ALTER TABLE Tickets ADD CONSTRAINT fk_tickets_origin_stop_id FOREIGN KEY (origin_stop_id) REFERENCES Stops(stop_id);
ALTER TABLE Tickets ADD CONSTRAINT fk_tickets_destination_stop_id FOREIGN KEY (destination_stop_id) REFERENCES Stops(stop_id);
ALTER TABLE Payments ADD CONSTRAINT fk_payments_booking_id FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id) ON DELETE CASCADE;
ALTER TABLE Refunds ADD CONSTRAINT fk_refunds_payment_id FOREIGN KEY (payment_id) REFERENCES Payments(payment_id) ON DELETE CASCADE;
ALTER TABLE Refunds ADD CONSTRAINT fk_refunds_admin_id FOREIGN KEY (admin_id) REFERENCES Admins(admin_id);
ALTER TABLE SeatReservations ADD CONSTRAINT fk_seat_reservations_schedule_vehicle_id FOREIGN KEY (schedule_vehicle_id) REFERENCES ScheduleVehicles(schedule_vehicle_id);
ALTER TABLE SeatReservations ADD CONSTRAINT fk_seat_reservations_user_id FOREIGN KEY (user_id) REFERENCES Users(user_id);
ALTER TABLE SeatReservations ADD CONSTRAINT fk_seat_reservations_booking_id FOREIGN KEY (booking_id) REFERENCES Bookings(booking_id);

-- =================================================================
--          TRIGGERS
-- =================================================================

-- Trigger: Validate Stop Sequence
CREATE OR REPLACE FUNCTION validate_stop_sequence()
RETURNS TRIGGER AS $$
DECLARE
    origin_seq INT;
    dest_seq INT;
BEGIN
    SELECT sequence INTO origin_seq FROM Stops WHERE stop_id = NEW.origin_stop_id;
    SELECT sequence INTO dest_seq FROM Stops WHERE stop_id = NEW.destination_stop_id;

    IF origin_seq >= dest_seq THEN
        RAISE EXCEPTION 'Origin stop must come before destination stop';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_stop_sequence
BEFORE INSERT OR UPDATE ON Tickets
FOR EACH ROW EXECUTE FUNCTION validate_stop_sequence();

-- Trigger: Sync Class Capacity
CREATE OR REPLACE FUNCTION update_class_capacity()
RETURNS TRIGGER AS $$
DECLARE
    schedule_vehicle_id INT;
BEGIN
    -- Get schedule_vehicle_id from the booking
    SELECT b.schedule_vehicle_id INTO schedule_vehicle_id 
    FROM Bookings b 
    WHERE b.booking_id = NEW.booking_id;
    
    IF TG_OP = 'INSERT' THEN
        UPDATE ClassCapacity
        SET booked_seats = booked_seats + 1
        WHERE schedule_vehicle_id = schedule_vehicle_id AND class_id = NEW.class_id;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT b.schedule_vehicle_id INTO schedule_vehicle_id 
        FROM Bookings b 
        WHERE b.booking_id = OLD.booking_id;
        
        UPDATE ClassCapacity
        SET booked_seats = booked_seats - 1
        WHERE schedule_vehicle_id = schedule_vehicle_id AND class_id = OLD.class_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_class_capacity
AFTER INSERT OR DELETE ON Tickets
FOR EACH ROW EXECUTE FUNCTION update_class_capacity();

-- Trigger: Validate Refund Amount ≤ Payment Amount
CREATE OR REPLACE FUNCTION validate_refund_amount()
RETURNS TRIGGER AS $$
DECLARE
    payment_amt NUMERIC(10, 2);
BEGIN
    SELECT amount INTO payment_amt FROM Payments WHERE payment_id = NEW.payment_id;

    IF NEW.amount > payment_amt THEN
        RAISE EXCEPTION 'Refund amount cannot exceed payment amount';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_refund_amount
BEFORE INSERT OR UPDATE ON Refunds
FOR EACH ROW EXECUTE FUNCTION validate_refund_amount();

-- Trigger: Ensure Booking ID When Status = 'booked'
CREATE OR REPLACE FUNCTION validate_booking_id()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'booked' AND NEW.booking_id IS NULL THEN
        RAISE EXCEPTION 'booking_id must be set when status is "booked"';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_booking_id
BEFORE INSERT OR UPDATE ON SeatReservations
FOR EACH ROW EXECUTE FUNCTION validate_booking_id();

CREATE OR REPLACE FUNCTION cancel_booking_on_refund_approval()
RETURNS TRIGGER AS $$
  BEGIN
     IF NEW.status IN ('processed', 'automated') AND OLD.status NOT IN ('processed', 'automated') THEN
         UPDATE Bookings
         SET status = 'cancelled'
         WHERE booking_id = NEW.booking_id;
     END IF;
     RETURN NEW;
  END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_cancel_booking_on_refund_approval
AFTER UPDATE ON Refunds
FOR EACH ROW EXECUTE FUNCTION cancel_booking_on_refund_approval();

ALTER TABLE AdminActionLogs
DROP CONSTRAINT adminactionlogs_entity_type_check,
ADD CONSTRAINT adminactionlogs_entity_type_check CHECK (entity_type IN ('User', 'Booking', 'ScheduleVehicle', 'Vehicle', 'Route', 'Admin', 'Notice', 'Refund'));

CREATE OR REPLACE FUNCTION log_admin_notice_action()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO AdminActionLogs (admin_id, entity_type, entity_id, action)
  VALUES (
    NEW.admin_id,
    'Admin',        -- Or 'Notice' if you want to extend your CHECK constraint
    NEW.notice_id,
    'POST_NOTICE'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_log_admin_notice
AFTER INSERT ON Notices
FOR EACH ROW
EXECUTE FUNCTION log_admin_notice_action();

CREATE OR REPLACE FUNCTION log_admin_refund_action()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'processed' AND NEW.admin_id IS NOT NULL THEN
    INSERT INTO AdminActionLogs (admin_id, entity_type, entity_id, action)
    VALUES (
      NEW.admin_id,
      'Refund',     -- Or 'Refund' if you want to extend your CHECK constraint
      NEW.refund_id,
      'APPROVE_REFUND'
    );
  ELSIF (NEW.status = 'failed' OR NEW.status = 'rejected') AND NEW.admin_id IS NOT NULL THEN
    INSERT INTO AdminActionLogs (admin_id, entity_type, entity_id, action)
    VALUES (
      NEW.admin_id,
      'Refund',    -- Or 'Refund'
      NEW.refund_id,
      'REJECT_REFUND'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_log_admin_refund
AFTER UPDATE OF status, admin_id ON Refunds
FOR EACH ROW
WHEN (
  OLD.status IS DISTINCT FROM NEW.status
  OR OLD.admin_id IS DISTINCT FROM NEW.admin_id
)
EXECUTE FUNCTION log_admin_refund_action();