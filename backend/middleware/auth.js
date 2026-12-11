import jwt from 'jsonwebtoken';
import { sql } from '../config/db.js';

export const authenticateToken = (req, res, next) => {
    console.log('=== authenticateToken Debug ===');
    
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    console.log('Token found:', token ? 'YES' : 'NO');
    if (token) {
        console.log('Token preview:', token.substring(0, 20) + '...');
    }

    if (!token) {
        console.log('No token found - returning 401');
        return res.status(401).json({
            success: false,
            message: 'Access token required'
        });
    }

    try {
        console.log('Attempting to verify token...');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        console.log('Token verified successfully:', decoded);
        req.user = decoded;
        next();
    } catch (error) {
        console.log('Token verification failed:', error.message);
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired',
                code: 'TOKEN_EXPIRED'
            });
        }
        return res.status(403).json({
            success: false,
            message: 'Invalid token'
        });
    }
};

// Optional authentication middleware - doesn't fail if no token provided
export const optionalAuth = (req, res, next) => {
    const token = req.cookies?.accessToken || (req.headers['authorization'] && req.headers['authorization'].split(' ')[1]);

    if (!token) {
        req.user = null;
        return next();
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        req.user = decoded;
        next();
    } catch (error) {
        req.user = null;
        next();
    }
};

// Middleware to check if user is authenticated and refresh token if needed
export const authenticateWithRefresh = async (req, res, next) => {
    console.log('--- authenticateWithRefresh Debug ---');
    const authHeader = req.headers['authorization'];
    const accessToken = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    const refreshToken = req.body?.refreshToken; // Expect refresh token in body for refresh endpoint

    console.log('Access Token present:', !!accessToken);
    console.log('Refresh Token present (in body):', !!refreshToken);

    if (!accessToken && !refreshToken) {
        console.log('No tokens found. Returning 401.');
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }

    // Try to verify access token first
    if (accessToken) {
        try {
            console.log('Attempting to verify access token...');
            const decoded = jwt.verify(accessToken, process.env.JWT_SECRET || 'your-secret-key');
            console.log('Access token verified successfully. User:', decoded.userId);
            req.user = decoded;
            return next();
        } catch (error) {
            console.log('Access token verification failed:', error.message);
            if (error.name !== 'TokenExpiredError') {
                console.log('Invalid access token. Returning 403.');
                return res.status(403).json({
                    success: false,
                    message: 'Invalid access token'
                });
            }
            console.log('Access token expired. Attempting to refresh...');
            // Access token expired, try refresh token
        }
    }

    // Try to refresh using refresh token
    if (refreshToken) {
        try {
            console.log('Attempting to verify refresh token...');
            const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET || 'your-refresh-secret-key');
            
            if (decoded.type !== 'refresh') {
                console.log('Invalid token type for refresh token. Returning 403.');
                return res.status(403).json({
                    success: false,
                    message: 'Invalid token type'
                });
            }

            // Get user data to generate new access token
            const user = await sql`
                SELECT user_id, email FROM Users WHERE user_id = ${decoded.userId}
            `;

            if (user.length === 0) {
                console.log('User not found for refresh token. Returning 404.');
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            // Generate new access token
            const newAccessToken = jwt.sign(
                { userId: user[0].user_id, email: user[0].email },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '15m' }
            );

            // No longer setting cookies, return new access token in response for refresh endpoint
            // For other endpoints, this middleware will just set req.user and call next()
            req.user = { userId: user[0].user_id, email: user[0].email };
            res.locals.newAccessToken = newAccessToken; // Store for potential use in refresh endpoint
            return next();
        } catch (error) {
            console.log('Refresh token verification failed:', error.message);
            return res.status(401).json({
                success: false,
                message: 'Refresh token expired or invalid'
            });
        }
    }

    console.log('Reached end of authenticateWithRefresh without successful authentication. Returning 401.');
    return res.status(401).json({
        success: false,
        message: 'Authentication required'
    });
}; 

export const isAdmin = async (req, res, next) => {
    try {
        const admin = await sql`
            SELECT * FROM Admins WHERE admin_id = ${req.user.userId}
        `;

        if (admin.length > 0) {
            next();
        } else {
            res.status(403).json({ success: false, message: 'Forbidden: Admins only' });
        }
    } catch (error) {
        console.error('IsAdmin middleware error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}; 