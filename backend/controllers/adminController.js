import { sql } from '../config/db.js';

export const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await sql`SELECT COUNT(*) FROM Users`;
        const totalBookings = await sql`SELECT COUNT(*) FROM Bookings`;
        const pendingRefunds = await sql`SELECT COUNT(*) FROM Refunds WHERE status = 'pending'`;
        const activeNotices = await sql`SELECT COUNT(*) FROM Notices WHERE is_active = true`;

        res.status(200).json({
            success: true,
            stats: {
                totalUsers: totalUsers[0].count,
                totalBookings: totalBookings[0].count,
                pendingRefunds: pendingRefunds[0].count,
                activeNotices: activeNotices[0].count
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

export const getRecentBookings = async (req, res) => {
    try {
        const recentBookings = await sql`
            SELECT b.booking_id, u.name as user, r.start_location as origin, r.end_location as destination, b.created_at as booking_date, b.status
            FROM Bookings b
            JOIN Users u ON b.user_id = u.user_id
            JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
            JOIN Routes r ON sv.route_id = r.route_id
            ORDER BY b.created_at DESC
            LIMIT 5
        `;
        res.status(200).json({ success: true, bookings: recentBookings });
    } catch (error) {
        console.error('Get recent bookings error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

export const getPendingRefunds = async (req, res) => {
    try {
        const pendingRefunds = await sql`
            SELECT 
                r.refund_id,
                b.booking_id,
                u.name as user,
                rt.start_location as origin,
                rt.end_location as destination,
                r.amount as refund_amount,
                r.requested_at as request_date
            FROM 
                Refunds r
            JOIN 
                Bookings b ON r.booking_id = b.booking_id
            JOIN 
                Users u ON b.user_id = u.user_id
            JOIN 
                ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
            JOIN 
                Routes rt ON sv.route_id = rt.route_id
            WHERE 
                r.status = 'pending'
            ORDER BY 
                r.requested_at ASC
        `;
        res.status(200).json({ success: true, refunds: pendingRefunds });
    } catch (error) {
        console.error('Get pending refunds error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

export const getMonthlyReport = async (req, res) => {
    try {
        // Get current month boundaries
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        // Total revenue (completed payments)
        const [{ total_revenue }] = await sql`
            SELECT COALESCE(SUM(amount),0) AS total_revenue
            FROM Payments
            WHERE status = 'completed'
              AND payment_time >= ${startOfMonth}
              AND payment_time <= ${endOfMonth}
        `;

        // Total bookings
        const [{ total_bookings }] = await sql`
            SELECT COUNT(*) AS total_bookings
            FROM Bookings
            WHERE created_at >= ${startOfMonth}
              AND created_at <= ${endOfMonth}
        `;

        // Average rating and feedbacks for the month
        let averageRating = 0;
        let feedbacks = [];
        let feedbackCount = 0;
        try {
            const [{ avg_rating }] = await sql`
                SELECT COALESCE(ROUND(AVG(rating),2),0) AS avg_rating
                FROM Feedbacks
                WHERE created_at >= ${startOfMonth}
                  AND created_at <= ${endOfMonth}
            `;
            averageRating = avg_rating || 0;
            feedbacks = await sql`
                SELECT id, name, email, rating, message, created_at
                FROM Feedbacks
                WHERE created_at >= ${startOfMonth}
                  AND created_at <= ${endOfMonth}
                ORDER BY created_at DESC
            `;
            const [{ count }] = await sql`
                SELECT COUNT(*)::int AS count
                FROM Feedbacks
                WHERE created_at >= ${startOfMonth}
                  AND created_at <= ${endOfMonth}
            `;
            feedbackCount = count || 0;
        } catch {}

        // Most popular routes by booking count
        let popularRoutes = [];
        try {
            popularRoutes = await sql`
                SELECT CONCAT(r.start_location, ' → ', r.end_location) AS route, COUNT(*) AS booking_count
                FROM Bookings b
                JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
                JOIN Routes r ON sv.route_id = r.route_id
                WHERE b.created_at >= ${startOfMonth} AND b.created_at <= ${endOfMonth}
                GROUP BY r.start_location, r.end_location
                ORDER BY booking_count DESC
                LIMIT 5
            `;
        } catch {}

        // Top booked vehicles by trip count
        let topVehicles = [];
        try {
            topVehicles = await sql`
                SELECT v.type AS vehicle_type, v.registration_number, COUNT(*) AS count
                FROM Bookings b
                JOIN ScheduleVehicles sv ON b.schedule_vehicle_id = sv.schedule_vehicle_id
                JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id
                WHERE b.created_at >= ${startOfMonth} AND b.created_at <= ${endOfMonth}
                GROUP BY v.type, v.registration_number
                ORDER BY count DESC
                LIMIT 5
            `;
        } catch {}

        // Booking status summary
        const statusSummaryRaw = await sql`
            SELECT status, COUNT(*) AS count
            FROM Bookings
            WHERE created_at >= ${startOfMonth}
              AND created_at <= ${endOfMonth}
            GROUP BY status
        `;
        const statusSummary = {};
        statusSummaryRaw.forEach(row => statusSummary[row.status] = Number(row.count));

        res.json({
            period: `${startOfMonth.toISOString().slice(0,7)}`,
            generatedAt: new Date().toISOString(),
            totalRevenue: Number(total_revenue) || 0,
            totalBookings: Number(total_bookings) || 0,
            averageRating: averageRating || 0,
            feedbackCount: feedbackCount || 0,
            feedbacks: feedbacks || [],
            popularRoutes: popularRoutes || [],
            topVehicles: topVehicles || [],
            statusSummary: statusSummary || {}
        });
    } catch (error) {
        console.error('Get monthly report error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

export const addNotice = async (req, res) => {
    try {
        const { route, message } = req.body;
        const adminId = req.user.userId; // Get adminId from authenticated user
        const newNotice = await sql`
            INSERT INTO Notices (admin_id, route, message, is_active)
            VALUES (${adminId}, ${route}, ${message}, true)
            RETURNING *
        `;
        res.status(201).json({ success: true, notice: newNotice[0] });
    } catch (error) {
        console.error('Add notice error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

export const deleteNotice = async (req, res) => {
    try {
        const { id } = req.params;
        await sql`
            UPDATE Notices SET is_active = false WHERE notice_id = ${id}
        `;
        res.status(200).json({ success: true, message: 'Notice deactivated' });
    } catch (error) {
        console.error('Deactivate notice error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

export const approveRefund = async (req, res) => {
    try {
        const { id } = req.params;
        const adminId = req.user.userId;
        await sql`
            UPDATE Refunds SET status = 'processed', admin_id = ${adminId} WHERE refund_id = ${id}
        `;
        const [updatedRefund] = await sql`SELECT * FROM Refunds WHERE refund_id = ${id}`;
        return res.status(200).json({ success: true, refund: updatedRefund });
    } catch (error) {
        console.error('Approve refund error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

export const rejectRefund = async (req, res) => {
    try {
        const { id } = req.params;
        const adminId = req.user.userId;
        await sql`
            UPDATE Refunds SET status = 'failed', admin_id = ${adminId} WHERE refund_id = ${id}
        `;
        const [updatedRefund] = await sql`SELECT * FROM Refunds WHERE refund_id = ${id}`;
        res.status(200).json({ success: true, refund: updatedRefund });
    } catch (error) {
        console.error('Reject refund error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};