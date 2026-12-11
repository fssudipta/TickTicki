import { sql } from "../config/db.js";
import axios from "axios";
import EmailService from "../utils/emailService.js";

// SSL ecommerce sandbox API configuration
const SSL_API_CONFIG = {
    baseURL: process.env.SSL_API_URL || 'https://sandbox.sslcommerz.com',
    storeId: process.env.SSL_STORE_ID,
    storePassword: process.env.SSL_STORE_PASSWORD,
    sandbox: process.env.NODE_ENV !== 'production'
};

// Test SSL configuration (no auth required)
export const testSSLConfig = async (req, res) => {
    try {
        const config = {
            baseURL: SSL_API_CONFIG.baseURL,
            storeId: SSL_API_CONFIG.storeId ? 'CONFIGURED' : 'NOT_CONFIGURED',
            storePassword: SSL_API_CONFIG.storePassword ? 'CONFIGURED' : 'NOT_CONFIGURED',
            sandbox: SSL_API_CONFIG.sandbox
        };
        
        res.json({
            success: true,
            message: 'SSL Configuration Status',
            config: config,
            env: {
                NODE_ENV: process.env.NODE_ENV,
                SSL_API_URL: process.env.SSL_API_URL ? 'SET' : 'NOT_SET',
                SSL_STORE_ID: process.env.SSL_STORE_ID ? 'SET' : 'NOT_SET',
                SSL_STORE_PASSWORD: process.env.SSL_STORE_PASSWORD ? 'SET' : 'NOT_SET'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Initialize SSL payment
export const initializePayment = async (req, res) => {
    const { bookingId, amount, currency = 'BDT' } = req.body;
    
    // Check if user is authenticated
    if (!req.user || !req.user.userId) {
        return res.status(401).json({ 
            error: "Authentication required. Please log in to proceed with payment." 
        });
    }
    
    const userId = req.user.userId;

    try {
        // Verify booking exists and belongs to user
        const [booking] = await sql`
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

        if (!booking) {
            return res.status(404).json({ error: "Booking not found or does not belong to you" });
        }

        if (booking.status !== 'pending') {
            return res.status(400).json({ error: `Booking is already ${booking.status}` });
        }

        // Check payment timeout using database time to avoid timezone issues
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

        // Check if SSL credentials are configured
        if (!SSL_API_CONFIG.storeId || !SSL_API_CONFIG.storePassword) {
            return res.status(500).json({ 
                error: "Payment gateway not configured. Please contact support." 
            });
        }

        // Prepare SSL payment data
        const paymentData = {
            store_id: SSL_API_CONFIG.storeId,
            store_passwd: SSL_API_CONFIG.storePassword,
            total_amount: amount,
            currency: currency,
            tran_id: `TICK_${bookingId}_${Date.now()}`,
            product_category: "transportation",
            product_name: `${booking.vehicle_type} Ticket - ${booking.start_location} to ${booking.end_location}`,
            product_profile: "general", // Transportation tickets fall under travel
            cus_name: booking.name,
            cus_email: booking.email,
            cus_add1: "Bangladesh",
            cus_city: "Dhaka",
            cus_postcode: "1000",
            cus_country: "Bangladesh",
            cus_phone: booking.contact_number,
            ship_name: booking.name,
            ship_add1: "Bangladesh",
            ship_city: "Dhaka",
            ship_postcode: "1000",
            ship_country: "Bangladesh",
            shipping_method: "NO", // No physical shipping for tickets
            value_a: bookingId.toString(), // Booking ID
            value_b: booking.vehicle_type,
            value_c: booking.registration_number,
            value_d: `${booking.start_location} to ${booking.end_location}`,
            success_url: `https://web-production-8c008.up.railway.app/api/payments/success`,
            fail_url: `https://web-production-8c008.up.railway.app/api/payments/fail`,
            cancel_url: `https://web-production-8c008.up.railway.app/api/payments/cancel`,
            ipn_url: `https://web-production-8c008.up.railway.app/api/payments/ipn`,
            multi_card_name: "",
            multi_card_number: "",
            multi_card_amount: "",
            multi_card_expiry: "",
            emi_option: 0,
            emi_max_inst_option: 0,
            emi_selected_inst: 0,
            emi_allow_only: 0
        };



        const response = await axios.post(
            `${SSL_API_CONFIG.baseURL}/gwprocess/v4/api.php`,
            paymentData,
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                timeout: 30000 // 30 second timeout
            }
        );

        if (response.data.status === 'VALID' || response.data.status === 'SUCCESS') {
            // Store payment session
            await sql`
                INSERT INTO PaymentSessions (
                    booking_id, 
                    transaction_id, 
                    amount, 
                    currency, 
                    session_data,
                    status
                ) VALUES (
                    ${bookingId},
                    ${paymentData.tran_id},
                    ${amount},
                    ${currency},
                    ${JSON.stringify(response.data)},
                    'initiated'
                )
            `;

            res.json({
                success: true,
                payment_url: response.data.GatewayPageURL,
                transaction_id: paymentData.tran_id,
                session_id: response.data.sessionkey
            });
        } else {
            throw new Error(response.data.failedreason || response.data.error || 'Payment initialization failed');
        }

    } catch (error) {
        // Check if it's an SSL API error
        if (error.response) {
            if (error.response.data && error.response.data.failedreason) {
                return res.status(500).json({ 
                    error: error.response.data.failedreason 
                });
            } else if (error.response.data && error.response.data.error) {
                return res.status(500).json({ 
                    error: error.response.data.error 
                });
            } else {
                return res.status(500).json({ 
                    error: `SSL API Error: ${error.response.status} - ${error.response.statusText}` 
                });
            }
        } else if (error.request) {
            return res.status(500).json({ 
                error: "Network error - unable to connect to payment gateway" 
            });
        } else {
            return res.status(500).json({ 
                error: error.message || 'Failed to initialize payment' 
            });
        }
    }
};

// Payment success callback
export const paymentSuccess = async (req, res) => {
    const { tran_id, val_id, amount, store_amount, currency, bank_tran_id, status, tran_date } = req.body;

    console.log('=== Payment Success Callback ===');
    console.log('Request body:', req.body);
    console.log('Transaction ID:', tran_id);
    console.log('Validation ID:', val_id);
    console.log('Amount:', amount);
    console.log('Status from SSL:', status);

    try {
        // Check if payment is already valid from SSL callback
        if (status === 'VALID') {
            // Get booking ID from transaction ID
            const bookingId = tran_id.split('_')[1];
            console.log('Extracted booking ID:', bookingId);
            
            // Check if booking exists and is still pending
            const [booking] = await sql`
                SELECT booking_id, status, created_at
                FROM Bookings 
                WHERE booking_id = ${parseInt(bookingId)}
            `;

            if (!booking) {
                throw new Error('Booking not found');
            }

            if (booking.status !== 'pending') {
                console.log(`Booking ${bookingId} is already ${booking.status}, skipping confirmation`);
                // Still redirect to success but don't update booking
                const frontendUrl = process.env.FRONTEND_URL || 'https://tick-ticki2.vercel.app';
                const redirectUrl = `${frontendUrl}/?view=confirmation&booking_id=${bookingId}&transaction_id=${tran_id}&status=success`;
                res.redirect(redirectUrl);
                return;
            }
            
            // Update payment session
            console.log('Updating payment session...');
            const sessionUpdate = await sql`
                UPDATE PaymentSessions 
                SET status = 'completed',
                    validation_id = ${val_id},
                    bank_transaction_id = ${bank_tran_id},
                    completed_at = CURRENT_TIMESTAMP
                WHERE transaction_id = ${tran_id}
                RETURNING session_id
            `;
            console.log('Payment session updated:', sessionUpdate);

            // Create payment record
            console.log('Creating payment record...');
            const paymentInsert = await sql`
                INSERT INTO Payments (
                    booking_id,
                    payment_method,
                    status,
                    amount,
                    payment_time,
                    transaction_id
                ) VALUES (
                    ${parseInt(bookingId)},
                    'card',
                    'completed',
                    ${parseFloat(amount)},
                    CURRENT_TIMESTAMP,
                    ${tran_id}
                )
                RETURNING payment_id
            `;
            console.log('Payment record created:', paymentInsert);

            // Confirm booking
            console.log('Confirming booking...');
            const bookingUpdate = await sql`
                UPDATE Bookings 
                SET status = 'confirmed'
                WHERE booking_id = ${parseInt(bookingId)}
                RETURNING booking_id, status
            `;
            console.log('Booking confirmed:', bookingUpdate);

            // === Send confirmation email with PDF ticket ===
            try {
              // Fetch user info
              const [user] = await sql`SELECT u.email, u.name FROM Users u JOIN Bookings b ON u.user_id = b.user_id WHERE b.booking_id = ${bookingId}`;
              // Fetch booking details
              const [bookingDetails] = await sql`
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
              // Fetch tickets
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
              // Prepare tickets for email (array)
              const ticketsForEmail = Array.isArray(tickets) ? tickets : (tickets ? [tickets] : []);
              // Send email
              const emailService = new EmailService();
              console.log('[DEBUG] About to send confirmation email to:', user?.email, 'bookingId:', bookingId);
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

            // Redirect to frontend with success parameters
            const frontendUrl = process.env.FRONTEND_URL || 'https://tick-ticki2.vercel.app';
            const redirectUrl = `${frontendUrl}/?view=confirmation&booking_id=${bookingId}&transaction_id=${tran_id}&status=success`;
            
            console.log('Redirecting to frontend confirmation:', redirectUrl);
            res.redirect(redirectUrl);
        } else {
            console.log('Payment status not VALID:', status);
            throw new Error('Payment verification failed - status not valid');
        }

    } catch (error) {
        console.error('Payment success error:', error);
        console.error('Error stack:', error.stack);
        
        // Redirect to frontend with error
        const frontendUrl = process.env.FRONTEND_URL || 'https://tick-ticki2.vercel.app';
        const redirectUrl = `${frontendUrl}/payment/fail?error=${encodeURIComponent(error.message)}`;
        
        console.log('Redirecting to frontend with error:', redirectUrl);
        res.redirect(redirectUrl);
    }
};

// Payment failure callback
export const paymentFail = async (req, res) => {
    const { tran_id, error } = req.body;

    console.log('Payment fail callback received:', req.body);

    try {
        // Update payment session
        await sql`
            UPDATE PaymentSessions 
            SET status = 'failed',
                error_message = ${error || 'Payment failed'},
                completed_at = CURRENT_TIMESTAMP
            WHERE transaction_id = ${tran_id}
        `;

        // Get booking ID and cancel booking
        const bookingId = tran_id.split('_')[1];
        
        await sql`
            UPDATE Bookings 
            SET status = 'cancelled',
                deleted_at = CURRENT_TIMESTAMP
            WHERE booking_id = ${parseInt(bookingId)}
        `;

        // Delete associated tickets
        await sql`
            DELETE FROM Tickets 
            WHERE booking_id = ${parseInt(bookingId)}
        `;

        // Redirect to frontend with failure
        const frontendUrl = process.env.FRONTEND_URL || 'https://tick-ticki2.vercel.app';
        const redirectUrl = `${frontendUrl}/payment/fail?booking_id=${bookingId}&transaction_id=${tran_id}&error=${encodeURIComponent(error || 'Payment failed')}`;
        
        console.log('Redirecting to frontend (fail):', redirectUrl);
        res.redirect(redirectUrl);

    } catch (error) {
        console.error('Payment fail error:', error);
        
        // Redirect to frontend with error
        const frontendUrl = process.env.FRONTEND_URL || 'https://tick-ticki2.vercel.app';
        const redirectUrl = `${frontendUrl}/payment/fail?error=${encodeURIComponent(error.message)}`;
        
        res.redirect(redirectUrl);
    }
};



// IPN (Instant Payment Notification) handler
export const paymentIPN = async (req, res) => {
    const { tran_id, val_id, amount, store_amount, currency, bank_tran_id, status, tran_date } = req.body;

    try {
        // Verify IPN with SSL
        const verificationData = {
            store_id: SSL_API_CONFIG.storeId,
            store_passwd: SSL_API_CONFIG.storePassword,
            val_id: val_id,
            tran_id: tran_id
        };

        const response = await axios.post(
            `${SSL_API_CONFIG.baseURL}/validator/api/validationserverAPI.php`,
            verificationData
        );

        if (response.data.status === 'VALID') {
            // Process successful payment
            const bookingId = tran_id.split('_')[1];
            
            // Check if booking exists and is still pending
            const [booking] = await sql`
                SELECT booking_id, status
                FROM Bookings 
                WHERE booking_id = ${parseInt(bookingId)}
            `;

            if (!booking) {
                console.log(`IPN: Booking ${bookingId} not found`);
                res.status(400).send('Booking not found');
                return;
            }

            if (booking.status !== 'pending') {
                console.log(`IPN: Booking ${bookingId} is already ${booking.status}, skipping confirmation`);
                res.status(200).send('OK');
                return;
            }
            
            // Update payment and booking status
            await sql`
                UPDATE PaymentSessions 
                SET status = 'completed',
                    validation_id = ${val_id},
                    bank_transaction_id = ${bank_tran_id},
                    completed_at = CURRENT_TIMESTAMP
                WHERE transaction_id = ${tran_id}
            `;

            await sql`
                UPDATE Bookings 
                SET status = 'confirmed'
                WHERE booking_id = ${parseInt(bookingId)}
            `;

            res.status(200).send('OK');
        } else {
            res.status(400).send('Invalid IPN');
        }

    } catch (error) {
        console.error('IPN error:', error);
        res.status(500).send('IPN Error');
    }
};

// Get payment status
export const getPaymentStatus = async (req, res) => {
    const { bookingId } = req.params;
    const userId = req.user.userId;

    try {
        const [payment] = await sql`
            SELECT ps.*, p.status as payment_status, p.amount, p.payment_time
            FROM PaymentSessions ps
            LEFT JOIN Payments p ON ps.booking_id = p.booking_id
            WHERE ps.booking_id = ${bookingId} AND ps.booking_id IN (
                SELECT booking_id FROM Bookings WHERE user_id = ${userId}
            )
        `;

        if (!payment) {
            return res.status(404).json({ error: "Payment not found" });
        }

        res.json({
            success: true,
            payment: {
                transaction_id: payment.transaction_id,
                status: payment.status,
                amount: payment.amount,
                currency: payment.currency,
                payment_time: payment.payment_time,
                payment_status: payment.payment_status
            }
        });

    } catch (error) {
        console.error('Get payment status error:', error);
        res.status(500).json({ 
            error: error.message || 'Failed to get payment status' 
        });
    }
}; 