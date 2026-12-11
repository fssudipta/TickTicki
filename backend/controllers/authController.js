import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sql } from '../config/db.js';
import { validateBangladeshPhoneNumber, validateBangladeshNID } from '../utils/validation.js';

// Helper function to generate access token (short-lived)
const generateAccessToken = (userId, email) => {
    return jwt.sign(
        { userId, email },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '15m' } // Short-lived access token
    );
};

// Helper function to generate refresh token (long-lived)
const generateRefreshToken = (userId) => {
    return jwt.sign(
        { userId, type: 'refresh' },
        process.env.REFRESH_SECRET || 'your-refresh-secret-key',
        { expiresIn: '7d' } // Long-lived refresh token
    );
};



// User Registration
export const signup = async (req, res) => {
    try {
        const { name, dob, nid, email, contact_number, password } = req.body;

        // Validate required fields
        if (!name || !dob || !nid || !email || !contact_number || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // Validate Bangladesh phone number
        const phoneValidation = validateBangladeshPhoneNumber(contact_number);
        if (!phoneValidation.isValid) {
            return res.status(400).json({
                success: false,
                message: phoneValidation.message
            });
        }

        // Validate Bangladesh NID number
        const nidValidation = validateBangladeshNID(nid);
        if (!nidValidation.isValid) {
            return res.status(400).json({
                success: false,
                message: nidValidation.message
            });
        }

        // Validate password strength (minimum 6 characters)
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        // Check if user already exists
        const existingUser = await sql`
            SELECT user_id FROM Users WHERE email = ${email} OR nid = ${nidValidation.formatted}
        `;

        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'User with this email or NID already exists'
            });
        }

        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insert new user with validated and formatted data
        const newUser = await sql`
            INSERT INTO Users (name, dob, nid, email, contact_number, password)
            VALUES (${name}, ${dob}, ${nidValidation.formatted}, ${email}, ${phoneValidation.formatted}, ${hashedPassword})
            RETURNING user_id, name, email, contact_number, created_at
        `;

        if (newUser.length === 0) {
            return res.status(500).json({
                success: false,
                message: 'Failed to create user'
            });
        }

        // Check if user is an admin
        const adminCheck = await sql`
            SELECT admin_id FROM Admins WHERE email = ${newUser[0].email}
        `;

        const userData = {
            user_id: newUser[0].user_id,
            name: newUser[0].name,
            email: newUser[0].email,
            contact_number: newUser[0].contact_number,
            created_at: newUser[0].created_at,
            isAdmin: adminCheck.length > 0,
            role: adminCheck.length > 0 ? 'admin' : 'user'
        };

        // Generate tokens
        const accessToken = generateAccessToken(newUser[0].user_id, newUser[0].email);
        const refreshToken = generateRefreshToken(newUser[0].user_id);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: userData,
                accessToken,
                refreshToken
            }
        });

    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// User Login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find user by email
        const user = await sql`
            SELECT user_id, name, email, contact_number, password, created_at
            FROM Users 
            WHERE email = ${email}
        `;

        if (user.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user[0].password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check if user is an admin
        const adminCheck = await sql`
            SELECT admin_id FROM Admins WHERE email = ${user[0].email}
        `;

        const userData = {
            user_id: user[0].user_id,
            name: user[0].name,
            email: user[0].email,
            contact_number: user[0].contact_number,
            created_at: user[0].created_at,
            isAdmin: adminCheck.length > 0,
            role: adminCheck.length > 0 ? 'admin' : 'user'
        };

        // Generate tokens
        const accessToken = generateAccessToken(user[0].user_id, user[0].email);
        const refreshToken = generateRefreshToken(user[0].user_id);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: userData,
                accessToken,
                refreshToken
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Refresh token endpoint
export const refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: 'Refresh token required'
            });
        }

        // Verify refresh token
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET || 'your-refresh-secret-key');
        
        if (decoded.type !== 'refresh') {
            return res.status(403).json({
                success: false,
                message: 'Invalid token type'
            });
        }

        // Get user data
        const user = await sql`
            SELECT user_id, name, email, contact_number, created_at
            FROM Users 
            WHERE user_id = ${decoded.userId}
        `;

        if (user.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if user is an admin
        const adminCheck = await sql`
            SELECT admin_id FROM Admins WHERE email = ${user[0].email}
        `;

        const userData = {
            user_id: user[0].user_id,
            name: user[0].name,
            email: user[0].email,
            contact_number: user[0].contact_number,
            created_at: user[0].created_at,
            isAdmin: adminCheck.length > 0,
            role: adminCheck.length > 0 ? 'admin' : 'user'
        };

        // Generate new tokens
        const newAccessToken = generateAccessToken(user[0].user_id, user[0].email);
        const newRefreshToken = generateRefreshToken(user[0].user_id);

        res.status(200).json({
            success: true,
            message: 'Token refreshed successfully',
            data: {
                user: userData,
                accessToken: newAccessToken,
                refreshToken: newRefreshToken
            }
        });

    } catch (error) {
        console.error('Refresh token error:', error);
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Refresh token expired'
            });
        }
        res.status(403).json({
            success: false,
            message: 'Invalid refresh token'
        });
    }
};

// Logout endpoint
export const logout = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

export const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        // Check if the user is an admin first
        const admin = await sql`
            SELECT admin_id, name, email
            FROM Admins
            WHERE admin_id = ${userId}
        `;

        if (admin.length > 0) {
            const adminData = {
                ...admin[0],
                role: 'admin',
                isAdmin: true
            };
            return res.status(200).json({
                success: true,
                data: {
                    user: adminData
                }
            });
        }

        // If not an admin, check for a regular user
        const user = await sql`
            SELECT user_id, name, email, contact_number, dob, nid, created_at
            FROM Users
            WHERE user_id = ${userId}
        `;

        if (user.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const userData = {
            ...user[0],
            role: 'user',
            isAdmin: false
        };

        res.status(200).json({
            success: true,
            data: {
                user: userData
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Update user profile
export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find admin by email
        const admin = await sql`
            SELECT admin_id, name, email, password
            FROM Admins 
            WHERE email = ${email}
        `;

        if (admin.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, admin[0].password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const adminData = {
            admin_id: admin[0].admin_id,
            name: admin[0].name,
            email: admin[0].email,
            role: 'admin',
            isAdmin: true
        };

        // Generate tokens
        const accessToken = generateAccessToken(admin[0].admin_id, admin[0].email);
        const refreshToken = generateRefreshToken(admin[0].admin_id);

        res.status(200).json({
            success: true,
            message: 'Admin login successful',
            data: {
                user: adminData,
                accessToken,
                refreshToken
            }
        });

    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { name, contact_number: raw_contact_number } = req.body;

        let contact_number = raw_contact_number;

        // First, check if the user is an admin
        const adminCheck = await sql`
            SELECT admin_id FROM Admins WHERE admin_id = ${userId}
        `;

        if (adminCheck.length > 0) {
            // User is an admin, update Admins table
            if (name === undefined) {
                return res.status(400).json({
                    success: false,
                    message: 'Name is required for admin profile update'
                });
            }

            const updatedAdmin = await sql`
                UPDATE Admins 
                SET name = ${name}
                WHERE admin_id = ${userId}
                RETURNING admin_id as user_id, name, email
            `;

            if (updatedAdmin.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Admin profile updated successfully',
                data: {
                    user: { ...updatedAdmin[0], role: 'admin', isAdmin: true }
                }
            });

        } else {
            // User is a regular user, update Users table
            console.log('Attempting to update regular user profile.');
            console.log('Received name:', name, 'contact_number:', contact_number);

            // Validate contact number if provided
            if (contact_number !== undefined) {
                const phoneValidation = validateBangladeshPhoneNumber(contact_number);
                if (!phoneValidation.isValid) {
                    console.log('Phone number validation failed:', phoneValidation.message);
                    return res.status(400).json({
                        success: false,
                        message: phoneValidation.message
                    });
                }
                // Use formatted number if validation passes
                contact_number = phoneValidation.formatted;
            }

            // Ensure name is not undefined if it's meant to be updated
            if (name === undefined) {
                return res.status(400).json({
                    success: false,
                    message: 'Name is required for user profile update'
                });
            }

            const updatedUser = await sql`
                UPDATE Users 
                SET name = ${name}, contact_number = ${contact_number}
                WHERE user_id = ${userId}
                RETURNING user_id, name, email, contact_number, dob, nid, created_at
            `;

            console.log('SQL Update query executed. Result:', updatedUser);

            if (updatedUser.length === 0) {
                console.log('User not found after update attempt.');
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Profile updated successfully',
                data: {
                    user: { ...updatedUser[0], role: 'user', isAdmin: false }
                }
            });
        }

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
}; 