import { sql } from "../config/db.js";
import { cleanupExpiredBookings } from "../controllers/bookingController.js";

// Script to clean up expired pending bookings
// This should be run as a cron job every minute

console.log("Starting cleanup of expired bookings...");

try {
  await cleanupExpiredBookings();
  console.log("Cleanup completed successfully");
  process.exit(0);
} catch (error) {
  console.error("Error during cleanup:", error);
  process.exit(1);
} 