import { sql } from "../config/db.js";
import { generateTicketPdf } from "../utils/ticketPdfUtil.js";
import { renderTicketHtml } from "../utils/ticketPdfTemplate.js";
import { Buffer } from "buffer";
import EmailService from "../utils/emailService.js";

// POST /api/bookings/create
export const createBooking = async (req, res) => {
  const { scheduleId, selectedSeats } = req.body;
  const userId = req.user.userId;
  
  console.log('createBooking called with:', { scheduleId, selectedSeats, userId });
  console.log('req.user:', req.user);
  console.log('req.body:', req.body);
  
  if (!scheduleId || !selectedSeats) {
    return res.status(400).json({ error: "scheduleId and selectedSeats are required" });
  }
  
  if (!userId) {
    console.log('No userId found in JWT token');
    return res.status(400).json({ error: "User ID is required" });
  }

  try {
    // Create booking with pending status
    const [booking] = await sql`
      INSERT INTO Bookings (user_id, schedule_vehicle_id, status)
      VALUES (${userId}, ${scheduleId}, 'pending')
      RETURNING booking_id, created_at
    `;

    // Create tickets for each selected seat
    const tickets = [];
    for (const seatInfo of selectedSeats) {
      const { seatNumber, classId, price } = seatInfo;
      
      // Get route information for this schedule
      const [routeInfo] = await sql`
        SELECT r.route_id, r.start_location, r.end_location FROM ScheduleVehicles sv
        JOIN Routes r ON sv.route_id = r.route_id
        WHERE sv.schedule_vehicle_id = ${scheduleId}
      `;

      if (!routeInfo) {
        throw new Error(`Schedule ${scheduleId} not found`);
      }

      // Try to get stops first, but fall back to route endpoints if no stops exist
      let originStopId, destStopId;
      
      const originStops = await sql`
        SELECT stop_id FROM Stops 
        WHERE route_id = ${routeInfo.route_id} 
        ORDER BY sequence ASC 
        LIMIT 1
      `;

      const destStops = await sql`
        SELECT stop_id FROM Stops 
        WHERE route_id = ${routeInfo.route_id} 
        ORDER BY sequence DESC 
        LIMIT 1
      `;

      if (originStops.length > 0 && destStops.length > 0) {
        // Use actual stops if they exist
        originStopId = originStops[0].stop_id;
        destStopId = destStops[0].stop_id;
      } else {
        // Create temporary stops using route endpoints if no stops exist
        // First, create origin stop
        const [originStop] = await sql`
          INSERT INTO Stops (route_id, location, sequence, arrival_time, departure_time)
          VALUES (${routeInfo.route_id}, ${routeInfo.start_location}, 1, '00:00:00', '00:00:00')
          ON CONFLICT (route_id, sequence) DO UPDATE SET
            location = EXCLUDED.location
          RETURNING stop_id
        `;
        
        // Then, create destination stop
        const [destStop] = await sql`
          INSERT INTO Stops (route_id, location, sequence, arrival_time, departure_time)
          VALUES (${routeInfo.route_id}, ${routeInfo.end_location}, 2, '00:00:00', '00:00:00')
          ON CONFLICT (route_id, sequence) DO UPDATE SET
            location = EXCLUDED.location
          RETURNING stop_id
        `;
        
        originStopId = originStop.stop_id;
        destStopId = destStop.stop_id;
      }

      const [ticket] = await sql`
        INSERT INTO Tickets (booking_id, seat_number, class_id, origin_stop_id, destination_stop_id, final_price)
        VALUES (${booking.booking_id}, ${seatNumber}, ${classId}, ${originStopId}, ${destStopId}, ${price})
        RETURNING ticket_id
      `;

      tickets.push(ticket);
    }

    const result = {
      bookingId: booking.booking_id,
      createdAt: booking.created_at,
      tickets: tickets
    };

    res.status(201).json({
      success: true,
      bookingId: result.bookingId,
      createdAt: result.createdAt,
      message: "Booking created successfully with pending status"
    });

  } catch (err) {
    console.error("Error creating booking:", err); // Already present
    res.status(500).json({ error: err.message || "Failed to create booking", details: err.stack });
  }
};

// POST /api/bookings/confirm-payment
export const confirmPayment = async (req, res) => {
  const { bookingId } = req.body;
  
  if (!bookingId) {
    return res.status(400).json({ error: "bookingId is required" });
  }

  try {
    // Check if booking exists and is still pending
    const [booking] = await sql`
      SELECT booking_id, created_at, schedule_vehicle_id, user_id, status
      FROM Bookings 
      WHERE booking_id = ${bookingId}
    `;

    console.log('Payment confirmation attempt:', { bookingId, booking });

    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.status !== 'pending') {
      throw new Error(`Booking is already ${booking.status}`);
    }

    // Check booking age and timeout - using database time to avoid timezone issues
    const now = await sql`SELECT EXTRACT(EPOCH FROM CURRENT_TIMESTAMP) as now_epoch`;
    const bookingEpoch = await sql`SELECT EXTRACT(EPOCH FROM ${booking.created_at}::timestamp) as booking_epoch`;
    
    const currentEpoch = now[0].now_epoch;
    const bookingEpochTime = bookingEpoch[0].booking_epoch;
    const timeDiffSeconds = currentEpoch - bookingEpochTime;
    const timeDiffMinutes = timeDiffSeconds / 60;
    const timeDiffHours = timeDiffMinutes / 60;

    console.log('Time check:', { 
      timeDiffMinutes: timeDiffMinutes.toFixed(2),
      timeDiffHours: timeDiffHours.toFixed(2),
      timeDiffSeconds: timeDiffSeconds.toFixed(2),
      currentEpoch,
      bookingEpochTime,
      bookingCreatedAt: booking.created_at
    });

    // Check if booking is too old (more than 1 hour)
    if (timeDiffHours > 1) {
      console.log(`Booking ${bookingId} is too old (${timeDiffHours.toFixed(2)} hours)`);
      throw new Error("Booking is too old to confirm payment");
    }

    // Check if 5 minutes have passed since booking creation
    if (timeDiffMinutes > 5) {
        console.log(`Booking ${bookingId} timed out after ${timeDiffMinutes.toFixed(2)} minutes`);
        // Cancel the booking
        await sql`
          UPDATE Bookings 
          SET status = 'cancelled', deleted_at = CURRENT_TIMESTAMP
          WHERE booking_id = ${bookingId}
        `;

        // Delete associated tickets
        await sql`
          DELETE FROM Tickets WHERE booking_id = ${bookingId}
        `;

        throw new Error("Payment timeout - booking cancelled");
    }

    console.log(`Booking ${bookingId} is within time limit (${timeDiffMinutes.toFixed(2)} minutes)`);

    // CRITICAL FIX: Check SSL payment status before confirming
    const [paymentSession] = await sql`
      SELECT status, transaction_id, validation_id, bank_transaction_id
      FROM PaymentSessions 
      WHERE booking_id = ${bookingId}
      ORDER BY created_at DESC
      LIMIT 1
    `;

    if (!paymentSession) {
      throw new Error("No payment session found for this booking");
    }

    console.log('Payment session status:', paymentSession);

    // Only allow confirmation if SSL payment was successful
    if (paymentSession.status !== 'completed') {
      console.log(`Payment session status is '${paymentSession.status}', not 'completed'`);
      throw new Error(`Payment not completed. Current status: ${paymentSession.status}`);
    }

    // Verify that we have validation details from SSL
    if (!paymentSession.validation_id || !paymentSession.bank_transaction_id) {
      console.log('Missing SSL validation details');
      throw new Error("Payment validation incomplete - missing SSL verification details");
    }

    console.log('SSL payment verified successfully, proceeding with booking confirmation');

    // Create seat reservations for each ticket first
    const tickets = await sql`
      SELECT ticket_id, seat_number, class_id
      FROM Tickets 
      WHERE booking_id = ${bookingId}
    `;

    for (const ticket of tickets) {
      await sql`
        INSERT INTO SeatReservations (schedule_vehicle_id, seat_number, user_id, booking_id, status, expires_at)
        VALUES (${booking.schedule_vehicle_id}, ${ticket.seat_number}, ${booking.user_id}, ${bookingId}, 'booked', CURRENT_TIMESTAMP + INTERVAL '24 hours')
      `;
    }

    // Confirm the booking last (to avoid trigger issues)
    await sql`
      UPDATE Bookings 
      SET status = 'confirmed'
      WHERE booking_id = ${bookingId}
    `;

    // Fetch user email, booking, and ticket details for email
    const [user] = await sql`
      SELECT u.email, u.name FROM Users u JOIN Bookings b ON u.user_id = b.user_id WHERE b.booking_id = ${bookingId}
    `;
    const [bookingDetails] = await sql`
      SELECT 
        b.booking_id, b.status, b.created_at, b.schedule_vehicle_id, b.user_id,
        sv.date, v.type as vehicle_type, v.registration_number,
        r.start_location, r.end_location
      FROM Bookings b
      JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      WHERE b.booking_id = ${bookingId}
    `;
    const ticketsForEmail = await sql`
      SELECT 
        t.ticket_id, t.seat_number, t.final_price, tc.name as class_name, 
        r.start_location as origin, r.end_location as destination
      FROM Tickets t
      JOIN TicketClasses tc ON t.class_id = tc.class_id
      JOIN Bookings b ON t.booking_id = b.booking_id
      JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      WHERE t.booking_id = ${bookingId}
    `;
    // Send confirmation email with PDF (do not block confirmation on error)
    try {
      console.log('[DEBUG] About to send confirmation email to:', user.email, 'for bookingId:', bookingId);
      const emailService = new EmailService();
      await emailService.testConnection();
      await emailService.sendConfirmationEmail({
        to: user.email,
        subject: `Your TickTicki Ticket - Booking #${bookingId}`,
        booking: bookingDetails,
        tickets: ticketsForEmail
      });
      console.log('[DEBUG] Confirmation email send attempted for', user.email, 'bookingId:', bookingId);
    } catch (emailErr) {
      console.error('[DEBUG] Failed to send confirmation email:', emailErr);
    }

    const result = {
      bookingId: booking.booking_id,
      status: 'confirmed',
      tickets: tickets
    };

    res.status(200).json({
      success: true,
      bookingId: result.bookingId,
      status: result.status,
      message: "Payment confirmed and booking status updated"
    });

  } catch (err) {
    console.error("Error confirming payment:", err);
    if (err.message.includes("Payment timeout")) {
      res.status(408).json({ error: err.message });
    } else if (err.message.includes("Payment not completed") || err.message.includes("No payment session") || err.message.includes("Payment validation incomplete")) {
      res.status(400).json({ error: err.message });
    } else {
      res.status(500).json({ error: err.message || "Failed to confirm payment" });
    }
  }
};

// GET /api/bookings/:bookingId/ticket
export const getTicketDetails = async (req, res) => {
  const { bookingId } = req.params;
  
  try {
    const [booking] = await sql`
    SELECT 
      b.booking_id,
      b.status,
      b.created_at,
      u.name as user_name,
      u.email,
      sv.date,
      v.type as vehicle_type,
      v.registration_number,
      r.start_location,
      r.end_location,
      (sv.base_price * tc.price_multiplier) as ticket_price
    FROM Bookings b
    JOIN Users u ON b.user_id = u.user_id
    JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
    JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id
    JOIN Routes r ON sv.route_id = r.route_id
    JOIN Tickets t ON b.booking_id = t.booking_id
    JOIN TicketClasses tc ON t.class_id = tc.class_id
    WHERE b.booking_id = ${bookingId}
    LIMIT 1
  `;

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    console.log(`Fetching tickets for bookingId: ${bookingId}`);
    const tickets = await sql`
      SELECT 
        t.ticket_id,
        t.seat_number,
        t.final_price,
        tc.name as class_name,
        r.start_location as origin,
        r.end_location as destination
      FROM Tickets t
      JOIN TicketClasses tc ON t.class_id = tc.class_id
      JOIN Bookings b ON t.booking_id = b.booking_id
      JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      WHERE t.booking_id = ${bookingId}
    `;
    console.log(`Found ${tickets.length} tickets for bookingId ${bookingId}:`, tickets);

    res.status(200).json({
      booking: booking,
      tickets: tickets
    });

  } catch (err) {
    console.error("Error fetching ticket details:", err);
    res.status(500).json({ error: "Failed to fetch ticket details" });
  }
};

// GET /api/tickets/user
export const getUserTickets = async (req, res) => {
  const userId = req.user.userId;
  
  console.log('=== getUserTickets Debug ===');
  console.log('getUserTickets called with userId:', userId);
  console.log('req.user:', req.user);
  console.log('req.headers:', req.headers);
  console.log('req.cookies:', req.cookies);
  
  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }
  
  try {
    // Find user by ID from JWT token
    const [user] = await sql`
      SELECT user_id, name, email FROM Users WHERE user_id = ${parseInt(userId)}
    `;

    if (!user) {
      console.log('User not found by ID:', userId);
      return res.status(404).json({ error: "User not found" });
    }

    console.log('Found user:', user);

    // First, update expired pending bookings to cancelled status
    console.log('Checking for expired pending bookings...');
    const expiredBookings = await sql`
      UPDATE Bookings 
      SET status = 'cancelled'
      WHERE user_id = ${user.user_id} 
        AND status = 'pending' 
        AND created_at < (CURRENT_TIMESTAMP - INTERVAL '5 minutes')
      RETURNING booking_id, created_at
    `;
    
    if (expiredBookings.length > 0) {
      console.log(`Updated ${expiredBookings.length} expired pending bookings to cancelled status`);
      expiredBookings.forEach(booking => {
        console.log(`  - Booking ${booking.booking_id} created at ${booking.created_at} is now cancelled`);
      });
    }

    // Get all tickets with booking information (excluding newly cancelled ones)
    const tickets = await sql`
      SELECT 
        t.ticket_id as id,
        b.booking_id,
        b.status,
        b.created_at AT TIME ZONE 'UTC' as booking_date,
        sv.date,
        v.type as vehicle_type,
        v.registration_number,
        r.start_location as from_location,
        r.end_location as to_location,
        tc.name as class_name,
        t.seat_number,
        t.final_price as price,
        (cc.capacity - cc.booked_seats) as seats_left,
        r.start_location || ' → ' || r.end_location as route,
        COALESCE(s.departure_time, '08:00:00') as departure,
        EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - b.created_at)) / 60 as minutes_since_booking
      FROM Tickets t
      JOIN Bookings b ON t.booking_id = b.booking_id
      JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      JOIN TicketClasses tc ON t.class_id = tc.class_id
      JOIN ClassCapacity cc ON cc.schedule_vehicle_id = sv.schedule_vehicle_id AND cc.class_id = t.class_id
      LEFT JOIN Stops s ON s.route_id = r.route_id AND s.sequence = 1
      WHERE b.user_id = ${user.user_id}
      ORDER BY b.created_at DESC
    `;

    console.log('Found tickets:', tickets.length);

    // Filter out pending tickets older than 5 minutes (for display purposes)
    const filteredTickets = tickets.filter(ticket => {
      console.log('Filtering ticket:', ticket); // Log each ticket being filtered
      if (ticket.status === 'pending') {
        const minutesSinceBooking = parseFloat(ticket.minutes_since_booking) || 0;
        console.log(`Ticket ${ticket.id} (booking ${ticket.booking_id}): ${minutesSinceBooking.toFixed(2)} minutes since booking`);
        
        if (minutesSinceBooking > 5) {
          console.log(`Removing expired pending ticket ${ticket.id} from display`);
          return false;
        }
      }
      return true;
    });

    console.log('Filtered tickets:', filteredTickets.length);

    // Remove the minutes_since_booking field from the response
    const cleanedTickets = filteredTickets.map(ticket => {
      console.log('Mapping ticket:', ticket); // Log each ticket being mapped
      const { minutes_since_booking, ...cleanedTicket } = ticket;
      return cleanedTicket;
    });

    res.status(200).json(cleanedTickets);

  } catch (err) {
    console.error("Error fetching user tickets:", err);
    res.status(500).json({ error: "Failed to fetch user tickets" });
  }
};

// POST /api/bookings/continue-payment
export const continuePayment = async (req, res) => {
  const { bookingId } = req.body;
  const userId = req.user.userId;
  
  if (!bookingId) {
    return res.status(400).json({ error: "bookingId is required" });
  }

  try {
    // Check if booking exists and belongs to user
    const [booking] = await sql`
      SELECT booking_id, status, created_at, schedule_vehicle_id
      FROM Bookings 
      WHERE booking_id = ${parseInt(bookingId)} AND user_id = ${userId}
    `;

    if (!booking) {
      return res.status(404).json({ error: "Booking not found or does not belong to you" });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ error: `Booking is already ${booking.status}` });
    }

    // Check if booking is within 5-minute window
    const [timeCheck] = await sql`
      SELECT 
        EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - created_at)) / 60 AS minutes_since_booking
      FROM Bookings 
      WHERE booking_id = ${bookingId}
    `;

    const timeDiff = parseFloat(timeCheck.minutes_since_booking) || 0;

    if (timeDiff > 5) {
      return res.status(408).json({ error: "Payment timeout - booking expired" });
    }

    // Get booking details for payment
    const [bookingDetails] = await sql`
      SELECT b.booking_id, b.status, b.created_at, 
             u.name, u.email, u.contact_number,
             sv.date,
             v.registration_number, v.type AS vehicle_type,
             r.start_location, r.end_location,
             COALESCE(
                 (SELECT departure_time FROM Stops 
                  WHERE route_id = sv.route_id 
                  ORDER BY sequence ASC 
                  LIMIT 1), 
                 '08:00:00'
             ) AS departure_time
      FROM Bookings b
      JOIN Users u ON b.user_id = u.user_id
      JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      WHERE b.booking_id = ${bookingId} AND b.user_id = ${userId}
    `;

    // Calculate total amount
    const [tickets] = await sql`
      SELECT SUM(final_price) as total_amount
      FROM Tickets 
      WHERE booking_id = ${bookingId}
    `;

    const totalAmount = tickets.total_amount || 0;

    res.json({
      success: true,
      booking: bookingDetails,
      amount: totalAmount,
      timeRemaining: Math.max(0, 5 - timeDiff),
      message: "Payment can be continued"
    });

  } catch (error) {
    console.error('Continue payment error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to continue payment' 
    });
  }
};

// Cleanup expired pending bookings for all users
export const cleanupExpiredBookings = async () => {
  try {
    console.log('=== Cleanup Expired Bookings ===');
    
    // Update expired pending bookings to cancelled status
    const expiredBookings = await sql`
      UPDATE Bookings 
      SET status = 'cancelled'
      WHERE status = 'pending' 
        AND created_at < (CURRENT_TIMESTAMP - INTERVAL '5 minutes')
      RETURNING booking_id, user_id, created_at
    `;
    
    if (expiredBookings.length > 0) {
      console.log(`Updated ${expiredBookings.length} expired pending bookings to cancelled status`);
      expiredBookings.forEach(booking => {
        console.log(`  - Booking ${booking.booking_id} for user ${booking.user_id} created at ${booking.created_at} is now cancelled`);
      });
    } else {
      console.log('No expired pending bookings found');
    }
    
    return expiredBookings.length;
  } catch (err) {
    console.error("Error cleaning up expired bookings:", err);
    throw err;
  }
};

// Request a refund
export const requestRefund = async (req, res) => {
    const { bookingId } = req.params;
    const { reason } = req.body;
    const userId = req.user.userId;

    console.log('Requesting refund for bookingId:', bookingId, 'by userId:', userId, 'with reason:', reason);

    try {
        const [booking] = await sql`SELECT * FROM Bookings WHERE booking_id = ${bookingId} AND user_id = ${userId}`;

        if (!booking) {
            console.log('Booking not found or does not belong to user.');
            return res.status(404).json({ message: 'Booking not found' });
        }
        console.log('Booking found:', booking);

        // Fetch payment_id for the booking
        const [payment] = await sql`SELECT payment_id FROM Payments WHERE booking_id = ${bookingId} AND status = 'completed'`;

        if (!payment) {
            console.log('No completed payment found for this booking.');
            return res.status(400).json({ message: 'No completed payment found for this booking to refund.' });
        }
        const paymentId = payment.payment_id;
        console.log('Found paymentId:', paymentId);
        console.log('Attempting to insert refund with paymentId:', paymentId);

        // Calculate total amount from tickets associated with the booking
        const [totalAmountResult] = await sql`SELECT SUM(final_price) as total_amount FROM Tickets WHERE booking_id = ${bookingId}`;
        const totalAmount = totalAmountResult ? totalAmountResult.total_amount : 0;
        console.log('Total amount for refund:', totalAmount);

        // Implement the hybrid refund logic here
        // Fetch schedule vehicle details to get the departure date
        const [scheduleVehicle] = await sql`SELECT date FROM ScheduleVehicles WHERE schedule_vehicle_id = ${booking.schedule_vehicle_id}`;

        if (!scheduleVehicle) {
            console.log('Schedule vehicle not found for this booking.');
            return res.status(404).json({ message: 'Schedule vehicle not found for this booking' });
        }
        console.log('Schedule vehicle found:', scheduleVehicle);

        const departureTime = new Date(scheduleVehicle.date);
        const now = new Date();
        const timeDiff = departureTime.getTime() - now.getTime();
        const daysBeforeDeparture = timeDiff / (1000 * 3600 * 24);
        console.log('Days before departure:', daysBeforeDeparture);

        let status = 'pending';
        if (daysBeforeDeparture > 7) { // Automatic refund if more than 7 days before departure
            status = 'automated';
        }
        console.log('Refund status determined:', status);
        console.log('Attempting to insert refund with status:', status);

        const [result] = await sql`INSERT INTO Refunds (booking_id, user_id, payment_id, status, amount, reason) VALUES (${bookingId}, ${userId}, ${paymentId}, ${status}, ${totalAmount}, ${reason}) RETURNING refund_id`;
        console.log('Refund request inserted. Result:', result);

        res.status(201).json({ message: 'Refund request submitted successfully', refundId: result.refund_id, status });

    } catch (error) {
        console.error('Request refund error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get pending refunds (for admin)
export const getPendingRefunds = async (req, res) => {
    try {
        const refunds = await sql`SELECT r.*, u.name as username, sv.date as departure_date FROM Refunds r JOIN Users u ON r.user_id = u.user_id JOIN Bookings b ON r.booking_id = b.booking_id JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id WHERE r.status = 'pending' ORDER BY r.requested_at DESC`;
        res.json(refunds);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Approve a refund (for admin)
export const approveRefund = async (req, res) => {
    const { refundId } = req.params;
    const adminId = req.user.userId;

    try {
        await sql`UPDATE Refunds SET status = 'approved', admin_id = ${adminId} WHERE refund_id = ${refundId}`;
        res.json({ message: 'Refund approved' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Reject a refund (for admin)
export const rejectRefund = async (req, res) => {
    const { refundId } = req.params;
    const adminId = req.user.userId;

    try {
        await sql`UPDATE Refunds SET status = 'rejected', admin_id = ${adminId} WHERE refund_id = ${refundId}`;
        res.json({ message: 'Refund rejected' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// GET /api/bookings/:bookingId/ticket/pdf
export const getTicketPdf = async (req, res) => {
  const { bookingId } = req.params;
  try {
    // Reuse logic from getTicketDetails
    const [booking] = await sql`
      SELECT 
        b.booking_id,
        b.status,
        b.created_at,
        u.name as user_name,
        u.email,
        sv.date,
        v.type as vehicle_type,
        v.registration_number,
        r.start_location,
        r.end_location
      FROM Bookings b
      JOIN Users u ON b.user_id = u.user_id
      JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      WHERE b.booking_id = ${bookingId}
      LIMIT 1
    `;
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    const tickets = await sql`
      SELECT 
        t.ticket_id,
        t.seat_number,
        t.final_price,
        tc.name as class_name,
        r.start_location as origin,
        r.end_location as destination
      FROM Tickets t
      JOIN TicketClasses tc ON t.class_id = tc.class_id
      JOIN Bookings b ON t.booking_id = b.booking_id
      JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
      JOIN Routes r ON sv.route_id = r.route_id
      WHERE t.booking_id = ${bookingId}
    `;
    // Generate PDF using backend utility (handles QR, template, etc)
    const pdfBuffer = await generateTicketPdf(booking, tickets || []);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="ticket-${bookingId}.pdf"`,
      'Content-Length': pdfBuffer.length
    });
    res.send(pdfBuffer);
  } catch (err) {
    console.error("Error generating ticket PDF:", err);
    res.status(500).json({ error: "Failed to generate ticket PDF" });
  }
};
 