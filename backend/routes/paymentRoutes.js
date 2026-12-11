import express from "express";
import { authenticateWithRefresh } from "../middleware/auth.js";
import {
    initializePayment,
    paymentSuccess,
    paymentFail,
    paymentIPN,
    getPaymentStatus,
    testSSLConfig
} from "../controllers/paymentController.js";

const router = express.Router();

// Test SSL configuration (no auth required)
router.get("/test-config", testSSLConfig);

// Initialize payment with SSL
router.post("/initialize", authenticateWithRefresh, initializePayment);

// Payment callbacks (no auth required as they're called by SSL)
router.post("/success", paymentSuccess);
router.post("/fail", paymentFail);
router.post("/cancel", paymentFail);
router.post("/ipn", paymentIPN);



// Get payment status
router.get("/status/:bookingId", authenticateWithRefresh, getPaymentStatus);

export default router; 