import express from "express";
import { signup, login, logout, getProfile, refreshToken, updateProfile, adminLogin } from "../controllers/authController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// User registration (both /register and /signup work)
router.post("/register", signup);
router.post("/signup", signup);

// User login
router.post("/login", login);

// Admin login
router.post("/admin-login", adminLogin);

// User logout
router.post("/logout", logout);

// Get user profile (protected)
router.get("/profile", authenticateToken, getProfile);

// Update user profile (protected)
router.put("/profile", authenticateToken, updateProfile);

// Refresh token
router.post("/refresh", refreshToken);

export default router;