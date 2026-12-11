import express from 'express';
import { getDashboardStats, getRecentBookings, getPendingRefunds, getMonthlyReport, addNotice, deleteNotice, approveRefund, rejectRefund } from '../controllers/adminController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// All routes in this file are protected and require admin privileges
router.use(authenticateToken, isAdmin);

router.get('/stats', getDashboardStats);
router.get('/recent-bookings', getRecentBookings);
router.get('/pending-refunds', getPendingRefunds);
router.get('/report/monthly', getMonthlyReport);

// Notice management
router.post('/notices', addNotice);
router.delete('/notices/:id', deleteNotice);

// Refund management
router.put('/refunds/:id/approve', approveRefund);
router.put('/refunds/:id/reject', rejectRefund);

export default router;
