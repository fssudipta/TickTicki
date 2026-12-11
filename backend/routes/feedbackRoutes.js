import express from 'express';
import { getFeedbacks, addFeedback, getMyFeedbacks } from '../controllers/feedbackController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getFeedbacks);
router.post('/', authenticateToken, addFeedback);
router.get('/my', authenticateToken, getMyFeedbacks);

export default router;
