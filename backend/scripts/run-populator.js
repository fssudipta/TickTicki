import { sql } from '../config/db.js';

async function regenerateClassCapacity() {
  try {
    console.log("\n=== REGENERATING CLASSCAPACITY ===");

    const scheduleVehicles = await sql`
      SELECT schedule_vehicle_id, vehicle_id FROM ScheduleVehicles
    `;
    console.log(`Found ${scheduleVehicles.length} schedule vehicles.`);

    const classIds = [1, 2, 3, 4, 5, 6, 7]; // Your class_id set — update if needed
    let totalInserts = 0;

    for (const sch of scheduleVehicles) {
      for (const classId of classIds) {
        try {
          const result = await sql`
            INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
            SELECT ${sch.schedule_vehicle_id}, ${classId}, COUNT(*) 
            FROM SeatLayouts 
            WHERE vehicle_id = ${sch.vehicle_id} AND class_id = ${classId}
            HAVING COUNT(*) > 0
            ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
              capacity = EXCLUDED.capacity
          `;
          totalInserts++;
        } catch (err) {
          console.error(`❌ Failed (s=${sch.schedule_vehicle_id}, c=${classId}):`, err.message);
        }
      }
    }

    const count = (await sql`SELECT COUNT(*) FROM ClassCapacity`)[0].count;
    console.log(`\n✅ Regeneration complete. Total ClassCapacity rows: ${count} (updated ${totalInserts} times)`);

  } catch (err) {
    console.error("❌ Fatal error during ClassCapacity regeneration:", err.message);
    console.error(err);
  }
}

regenerateClassCapacity();
