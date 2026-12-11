-- Fix the update_class_capacity trigger
-- Drop the existing trigger first
DROP TRIGGER IF EXISTS trg_update_class_capacity ON Tickets;

-- Drop the existing function
DROP FUNCTION IF EXISTS update_class_capacity();

-- Recreate the function with proper error handling
CREATE OR REPLACE FUNCTION update_class_capacity()
RETURNS TRIGGER AS $$
DECLARE
    schedule_vehicle_id INT;
BEGIN
    -- Get schedule_vehicle_id from the booking
    SELECT b.schedule_vehicle_id INTO schedule_vehicle_id 
    FROM Bookings b 
    WHERE b.booking_id = NEW.booking_id;
    
    IF schedule_vehicle_id IS NULL THEN
        RAISE EXCEPTION 'Could not find schedule_vehicle_id for booking_id: %', NEW.booking_id;
    END IF;
    
    IF TG_OP = 'INSERT' THEN
        UPDATE ClassCapacity
        SET booked_seats = booked_seats + 1
        WHERE ClassCapacity.schedule_vehicle_id = schedule_vehicle_id AND ClassCapacity.class_id = NEW.class_id;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT b.schedule_vehicle_id INTO schedule_vehicle_id 
        FROM Bookings b 
        WHERE b.booking_id = OLD.booking_id;
        
        IF schedule_vehicle_id IS NULL THEN
            RAISE EXCEPTION 'Could not find schedule_vehicle_id for booking_id: %', OLD.booking_id;
        END IF;
        
        UPDATE ClassCapacity
        SET booked_seats = booked_seats - 1
        WHERE ClassCapacity.schedule_vehicle_id = schedule_vehicle_id AND ClassCapacity.class_id = OLD.class_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
CREATE TRIGGER trg_update_class_capacity
AFTER INSERT OR DELETE ON Tickets
FOR EACH ROW EXECUTE FUNCTION update_class_capacity(); 