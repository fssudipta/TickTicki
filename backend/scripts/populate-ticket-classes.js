import { sql } from '../config/db.js';

async function populateTicketClasses() {
  try {
    console.log("\n=== CHECKING TICKET CLASSES ===");
    
    // Check if ticket classes exist
    const existingClasses = await sql`SELECT COUNT(*) FROM TicketClasses`;
    
    if (existingClasses[0].count > 0) {
      console.log(`✅ Ticket classes found (${existingClasses[0].count} classes)`);
      
      // Display existing classes
      const classes = await sql`SELECT * FROM TicketClasses ORDER BY vehicle_type, price_multiplier DESC`;
      console.log("\nTicket Classes:");
      classes.forEach(cls => {
        console.log(`- ${cls.vehicle_type.toUpperCase()}: ${cls.name} (${cls.price_multiplier}x)`);
      });
    } else {
      console.log("⚠️ No ticket classes found in the database.");
      console.log("Please ensure the TicketClasses table is populated with the required data.");
    }
    
  } catch (error) {
    console.error("\n❌ Error checking ticket classes:", error);
    console.error("Error details:", error.message);
  }
}

populateTicketClasses(); 