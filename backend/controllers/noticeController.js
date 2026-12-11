import { sql } from '../config/db.js';

export const getNotices = async (req, res) => {
    try {
        const notices = await sql`SELECT notice_id as id, route, message, TO_CHAR(created_at, 'YYYY-MM-DD HH12:MI AM') as date FROM Notices WHERE is_active = true ORDER BY created_at DESC`;
        res.status(200).json({ success: true, notices });
    } catch (error) {
        console.error('Error fetching notices:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};