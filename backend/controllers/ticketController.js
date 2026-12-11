import { sql } from "../config/db.js";

// GET /api/tickets/search?from=...&to=...&date=...&vehicle=...
export const searchTickets = async (req, res) => {
  const { from, to, date, vehicle } = req.query;
  if (!from || !to || !date || !vehicle) {
    return res.status(400).json({ error: "All search parameters (from, to, date, vehicle) are required." });
  }
  try {
    const results = await sql`
      SELECT
        sv.schedule_vehicle_id AS id,
        v.type AS vehicle,
        r.start_location || ' → ' || r.end_location AS route,
        sv.date,
        tc.name AS class,
        (sv.base_price * tc.price_multiplier) AS price,
        (cc.capacity - cc.booked_seats) AS seats_left,
        COALESCE(
          (SELECT departure_time FROM Stops 
           WHERE route_id = sv.route_id 
           ORDER BY sequence ASC 
           LIMIT 1), 
          '08:00:00'
        ) AS departure,
        COALESCE(
          (SELECT arrival_time FROM Stops 
           WHERE route_id = sv.route_id 
           ORDER BY sequence DESC 
           LIMIT 1), 
          '18:00:00'
        ) AS arrival,
        r.start_location AS from_location,
        r.end_location AS to_location
      FROM ScheduleVehicles sv
      JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      JOIN ClassCapacity cc ON cc.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN TicketClasses tc ON cc.class_id = tc.class_id
      WHERE
        LOWER(r.start_location) LIKE LOWER(${`%${from || ''}%`})
        AND LOWER(r.end_location) LIKE LOWER(${`%${to || ''}%`})
        AND sv.date = ${date}
        AND v.type = ${vehicle}
        AND (cc.capacity - cc.booked_seats) > 0
      ORDER BY sv.date, v.type, tc.name
      LIMIT 20;
    `;
    res.status(200).json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to search tickets" });
  }
};

// GET /api/tickets/schedule/:id/classes
export const getScheduleClasses = async (req, res) => {
  const { id } = req.params;
  try {
    // Get all classes for this schedule with available seats
    const classes = await sql`
      SELECT
        tc.class_id,
        tc.name,
        tc.price_multiplier,
        (sv.base_price * tc.price_multiplier) AS price,
        (cc.capacity - cc.booked_seats) AS seats_left
      FROM ClassCapacity cc
      JOIN TicketClasses tc ON cc.class_id = tc.class_id
      JOIN ScheduleVehicles sv ON cc.schedule_vehicle_id = sv.schedule_vehicle_id
      WHERE cc.schedule_vehicle_id = ${id}
        AND (cc.capacity - cc.booked_seats) > 0
    `;
    // For each class, get all seats and their status (available/booked)
    const classIds = classes.map(c => c.class_id);
    const classIdsInt = classIds.map(Number);
    console.log('getScheduleClasses:', { scheduleId: id, classIds, classIdsInt });
    let seatsByClass = {};
    if (classIdsInt.length === 0) {
      // No classes found, return empty result
      const result = classes.map(cls => ({ ...cls, seats: [] }));
      return res.json(result);
    }
    const seats = await sql`
      SELECT s.class_id, s.seat_number,
        CASE WHEN EXISTS (
          SELECT 1 FROM Tickets t
          WHERE t.class_id = s.class_id
            AND t.seat_number = s.seat_number
            AND t.booking_id IN (
              SELECT booking_id FROM Bookings WHERE schedule_vehicle_id = ${id} AND status IN ('pending', 'confirmed')
            )
        ) THEN 'booked' ELSE 'available' END AS status
      FROM SeatLayouts s
      WHERE s.class_id = ANY(${classIdsInt})
        AND s.vehicle_id = (SELECT vehicle_id FROM ScheduleVehicles WHERE schedule_vehicle_id = ${id})
      ORDER BY s.class_id, s.seat_number
    `;
    seatsByClass = seats.reduce((acc, row) => {
      acc[row.class_id] = acc[row.class_id] || [];
      acc[row.class_id].push({ seat_number: row.seat_number, status: row.status });
      return acc;
    }, {});
    // Attach seats (with status) to each class
    const result = classes.map(cls => ({
      ...cls,
      seats: seatsByClass[cls.class_id] || []
    }));
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch classes/seats" });
  }
};

// GET /api/bookings/tickets/user
export const getUserTickets = async (req, res) => {
  try {
    const userId = req.user.userId; // Assuming userId is populated by auth middleware
    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID not found in request." });
    }

    const userTickets = await sql`
      SELECT
        t.ticket_id AS id,
        t.booking_id,
        t.seat_number,
        t.price,
        b.status,
        b.booking_date,
        sv.date,
        sv.base_price,
        v.type AS vehicle_type,
        r.start_location AS from_location,
        r.end_location AS to_location,
        tc.name AS class_name,
        tc.price_multiplier,
        COALESCE(
          (SELECT departure_time FROM Stops
           WHERE route_id = sv.route_id
           ORDER BY sequence ASC
           LIMIT 1),
          '00:00:00'
        ) AS departure,
        COALESCE(
          (SELECT arrival_time FROM Stops
           WHERE route_id = sv.route_id
           ORDER BY sequence DESC
           LIMIT 1),
          '00:00:00'
        ) AS arrival
      FROM Tickets t
      JOIN Bookings b ON t.booking_id = b.booking_id
      JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      JOIN TicketClasses tc ON t.class_id = tc.class_id
      WHERE b.user_id = ${userId}
      ORDER BY b.booking_date DESC;
    `;

    res.status(200).json(userTickets);
  } catch (err) {
    console.error("Error fetching user tickets:", err);
    res.status(500).json({ success: false, message: "Failed to fetch user tickets." });
  }
};
