import express from "express";
import { createBooking, confirmPayment, getTicketDetails, getUserTickets, continuePayment, cleanupExpiredBookings, requestRefund, getPendingRefunds, approveRefund, rejectRefund, getTicketPdf } from "../controllers/bookingController.js";
import { authenticateWithRefresh } from "../middleware/auth.js";

const router = express.Router();

// Create booking
router.post("/create", authenticateWithRefresh, createBooking);

// Confirm payment and update booking status
router.post("/confirm-payment", authenticateWithRefresh, confirmPayment);

// Continue payment for pending bookings
router.post("/continue-payment", authenticateWithRefresh, continuePayment);

// Get ticket details for a specific booking
router.get("/:bookingId/ticket", authenticateWithRefresh, getTicketDetails);
// Get ticket PDF for a specific booking
router.get("/:bookingId/ticket/pdf", authenticateWithRefresh, getTicketPdf);

// Get user tickets (session-based)
router.get("/tickets/user", authenticateWithRefresh, getUserTickets);

// Cleanup expired bookings (for testing/admin purposes)
router.post("/cleanup-expired", authenticateWithRefresh, cleanupExpiredBookings);

// Route to request a refund for a booking
router.post('/:bookingId/refund', authenticateWithRefresh, requestRefund);



export default router; 