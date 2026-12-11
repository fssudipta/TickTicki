import express from "express";
import { searchTickets, getScheduleClasses } from "../controllers/ticketController.js";

const router = express.Router();

// Search tickets endpoint
router.get("/search", searchTickets);

// Get available classes and seats for a schedule
router.get("/schedule/:id/classes", getScheduleClasses);

export default router;