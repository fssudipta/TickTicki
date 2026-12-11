import { sql } from '../config/db.js';

export const getFeedbacks = async (req, res) => {
    try {
        const feedbacks = await sql`
            SELECT id, name, email, rating, message, created_at
            FROM Feedbacks
            ORDER BY created_at DESC
        `;

        res.status(200).json({
            success: true,
            feedbacks
        });
    } catch (error) {
        console.error('Get feedbacks error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

export const addFeedback = async (req, res) => {
    try {
        const { rating, message } = req.body;
        const userId = req.user.userId; // Assuming user ID is available from authentication middleware

        // Fetch user details to get name and email
        const user = await sql`SELECT name, email FROM Users WHERE user_id = ${userId}`;

        if (user.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const { name, email } = user[0];

        const newFeedback = await sql`
            INSERT INTO Feedbacks (user_id, name, email, rating, message)
            VALUES (${userId}, ${name}, ${email}, ${rating}, ${message})
            RETURNING id, user_id, name, email, rating, message, created_at
        `;

        res.status(201).json({ success: true, feedback: newFeedback[0] });
    } catch (error) {
        console.error('Add feedback error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

export const getMyFeedbacks = async (req, res) => {
    try {
        const userId = req.user.userId;
        const feedbacks = await sql`
            SELECT id, name, email, rating, message, created_at
            FROM Feedbacks
            WHERE user_id = ${userId}
            ORDER BY created_at DESC
        `;

        res.status(200).json({
            success: true,
            feedbacks
        });
    } catch (error) {
        console.error('Get my feedbacks error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};