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

async function populateTrainsAndPlanes() {
  try {
    console.log("\n=== POPULATING TRAINS AND PLANES SCHEDULES ===");
    
    // Get existing data
    const routes = await sql`SELECT route_id, start_location FROM Routes`;
    const vehicles = await sql`SELECT vehicle_id, type, passenger_capacity FROM Vehicles`;
    
    // Get ticket classes for each vehicle type
    const ticketClasses = await sql`SELECT class_id, vehicle_type FROM TicketClasses ORDER BY vehicle_type, class_id`;
    
    // Group ticket classes by vehicle type
    const classByVehicleType = {};
    ticketClasses.forEach(tc => {
      if (!classByVehicleType[tc.vehicle_type]) {
        classByVehicleType[tc.vehicle_type] = [];
      }
      classByVehicleType[tc.vehicle_type].push(tc.class_id);
    });
    
    console.log("Available ticket classes by vehicle type:");
    Object.entries(classByVehicleType).forEach(([type, classes]) => {
      console.log(`- ${type}: ${classes.join(', ')}`);
    });
    
    // Filter routes for trains and planes
    const planeRoutes = routes.filter(r => 
      r.start_location.includes("Dhaka") || r.start_location.includes("Chittagong")
    ).map(r => r.route_id);
    
    const trainRoutes = routes.filter(r => 
      [1,2,3,4,7,8,9,10,13,14,33,34].includes(r.route_id)
    ).map(r => r.route_id);
    
    // Filter vehicles
    const trainVehicles = vehicles.filter(v => v.type === 'train');
    const planeVehicles = vehicles.filter(v => v.type === 'plane');
    
    console.log(`Found ${planeRoutes.length} plane routes and ${trainRoutes.length} train routes`);
    console.log(`Found ${planeVehicles.length} plane vehicles and ${trainVehicles.length} train vehicles`);
    
    let currentDate = new Date('2025-07-10');
    const endDate = new Date('2025-08-10');
    let totalNewSchedules = 0;
    let totalNewCapacities = 0;
    
    while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        console.log(`Generating schedules for ${dateStr}...`);
        
        // Generate plane schedules
        for (const routeId of planeRoutes) {
            const vehicle = planeVehicles[Math.floor(Math.random() * planeVehicles.length)];
            const basePrice = 2000 + Math.floor(Math.random() * 3000); // Higher prices for planes
            
            const result = await sql`
                INSERT INTO ScheduleVehicles (route_id, vehicle_id, date, base_price)
                VALUES (${routeId}, ${vehicle.vehicle_id}, ${dateStr}, ${basePrice})
                ON CONFLICT (route_id, date, vehicle_id) DO NOTHING
                RETURNING schedule_vehicle_id
            `;
            
            if (result.length > 0) {
                const scheduleVehicleId = result[0].schedule_vehicle_id;
                totalNewSchedules++;
                
                // Insert class capacities for planes using dynamic class IDs
                const planeClassIds = classByVehicleType['plane'] || [];
                for (const classId of planeClassIds) {
                    const seatCount = await sql`
                        SELECT COUNT(*) as count
                        FROM SeatLayouts 
                        WHERE vehicle_id = ${vehicle.vehicle_id} AND class_id = ${classId}
                    `;
                    
                    if (seatCount[0].count > 0) {
                        await sql`
                            INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
                            VALUES (${scheduleVehicleId}, ${classId}, ${seatCount[0].count})
                            ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
                                capacity = EXCLUDED.capacity
                        `;
                        totalNewCapacities++;
                    }
                }
            }
        }
        
        // Generate train schedules
        for (const routeId of trainRoutes) {
            const vehicle = trainVehicles[Math.floor(Math.random() * trainVehicles.length)];
            const basePrice = 300 + Math.floor(Math.random() * 700); // Lower prices for trains
            
            const result = await sql`
                INSERT INTO ScheduleVehicles (route_id, vehicle_id, date, base_price)
                VALUES (${routeId}, ${vehicle.vehicle_id}, ${dateStr}, ${basePrice})
                ON CONFLICT (route_id, date, vehicle_id) DO NOTHING
                RETURNING schedule_vehicle_id
            `;
            
            if (result.length > 0) {
                const scheduleVehicleId = result[0].schedule_vehicle_id;
                totalNewSchedules++;
                
                // Insert class capacities for trains using dynamic class IDs
                const trainClassIds = classByVehicleType['train'] || [];
                for (const classId of trainClassIds) {
                    const seatCount = await sql`
                        SELECT COUNT(*) as count
                        FROM SeatLayouts 
                        WHERE vehicle_id = ${vehicle.vehicle_id} AND class_id = ${classId}
                    `;
                    
                    if (seatCount[0].count > 0) {
                        await sql`
                            INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
                            VALUES (${scheduleVehicleId}, ${classId}, ${seatCount[0].count})
                            ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
                                capacity = EXCLUDED.capacity
                        `;
                        totalNewCapacities++;
                    }
                }
            }
        }
        
        currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Print final statistics
    const scheduleCount = (await sql`SELECT COUNT(*) FROM ScheduleVehicles`)[0].count;
    const classCapCount = (await sql`SELECT COUNT(*) FROM ClassCapacity`)[0].count;
    
    console.log(`\n✅ Train and Plane schedules generated successfully!`);
    console.log(`Total ScheduleVehicles: ${scheduleCount}`);
    console.log(`Total ClassCapacity entries: ${classCapCount}`);
    console.log(`New schedules created: ${totalNewSchedules}`);
    console.log(`New capacity entries created: ${totalNewCapacities}`);
    
  } catch (error) {
    console.error("\n❌ Error during train and plane population:", error);
    console.error("Error details:", error.message);
  }
}

async function completePopulation() {
  try {
    console.log("\n🚀 STARTING COMPLETE DATABASE POPULATION");
    console.log("==========================================");
    
    // Step 1: Populate Ticket Classes
    console.log("\n📋 Step 1: Populating Ticket Classes...");
    await populateTicketClasses();
    
    // Step 2: Populate Trains and Planes
    console.log("\n🚂✈️ Step 2: Populating Train and Plane Schedules...");
    await populateTrainsAndPlanes();
    
    // Step 3: Regenerate Class Capacities for new schedule vehicles only
    console.log("\n📊 Step 3: Regenerating Class Capacities for new schedule vehicles...");
    
    // Get all schedule vehicles
    const allScheduleVehicles = await sql`
      SELECT schedule_vehicle_id, vehicle_id FROM ScheduleVehicles
    `;
    console.log(`Found ${allScheduleVehicles.length} total schedule vehicles.`);

    // Get schedule vehicles that already have class capacity entries
    const existingCapacities = await sql`
      SELECT DISTINCT schedule_vehicle_id FROM ClassCapacity
    `;
    const existingScheduleIds = new Set(existingCapacities.map(c => c.schedule_vehicle_id));
    
    // Filter for new schedule vehicles (those without class capacity entries)
    const newScheduleVehicles = allScheduleVehicles.filter(sv => 
      !existingScheduleIds.has(sv.schedule_vehicle_id)
    );
    
    console.log(`Found ${newScheduleVehicles.length} new schedule vehicles without class capacity entries.`);
    
    if (newScheduleVehicles.length > 0) {
      // Get ticket classes from database
      const ticketClasses = await sql`SELECT class_id, vehicle_type FROM TicketClasses ORDER BY vehicle_type, class_id`;

      // Group by vehicle type
      const classByVehicleType = {};
      ticketClasses.forEach(tc => {
        if (!classByVehicleType[tc.vehicle_type]) {
          classByVehicleType[tc.vehicle_type] = [];
        }
        classByVehicleType[tc.vehicle_type].push(tc.class_id);
      });

      console.log("Using ticket classes by vehicle type:");
      Object.entries(classByVehicleType).forEach(([type, classes]) => {
        console.log(`- ${type}: ${classes.join(', ')}`);
      });

      let totalInserts = 0;
      let totalUpdates = 0;

      for (const sch of newScheduleVehicles) {
        console.log(`Processing schedule vehicle ${sch.schedule_vehicle_id} (vehicle ${sch.vehicle_id})...`);
        
        // Get vehicle type for this schedule vehicle
        const vehicleInfo = await sql`
          SELECT v.type FROM Vehicles v 
          JOIN ScheduleVehicles sv ON v.vehicle_id = sv.vehicle_id 
          WHERE sv.schedule_vehicle_id = ${sch.schedule_vehicle_id}
        `;
        
        if (vehicleInfo.length > 0) {
          const vehicleType = vehicleInfo[0].type;
          const classIds = classByVehicleType[vehicleType] || [];
          
          for (const classId of classIds) {
            try {
              // Check if this schedule vehicle has seats for this class
              const seatCount = await sql`
                SELECT COUNT(*) as count
                FROM SeatLayouts 
                WHERE vehicle_id = ${sch.vehicle_id} AND class_id = ${classId}
              `;
              
              if (seatCount[0].count > 0) {
                const result = await sql`
                  INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
                  VALUES (${sch.schedule_vehicle_id}, ${classId}, ${seatCount[0].count})
                  ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
                    capacity = EXCLUDED.capacity
                `;
                
                if (result.length > 0) {
                  totalInserts++;
                  console.log(`  ✅ Added class ${classId}: ${seatCount[0].count} seats`);
                } else {
                  totalUpdates++;
                  console.log(`  🔄 Updated class ${classId}: ${seatCount[0].count} seats`);
                }
              } else {
                console.log(`  ⚠️ No seats found for class ${classId}`);
              }
            } catch (err) {
              console.error(`  ❌ Failed (schedule=${sch.schedule_vehicle_id}, class=${classId}):`, err.message);
            }
          }
        }
      }

      const count = (await sql`SELECT COUNT(*) FROM ClassCapacity`)[0].count;
      console.log(`\n✅ ClassCapacity regeneration complete!`);
      console.log(`Total ClassCapacity entries: ${count}`);
      console.log(`New entries added: ${totalInserts}`);
      console.log(`Entries updated: ${totalUpdates}`);
    } else {
      console.log("✅ All schedule vehicles already have class capacity entries.");
    }
    
    // Step 4: Final Statistics
    console.log("\n📈 FINAL STATISTICS");
    console.log("===================");
    
    const vehicleCount = (await sql`SELECT COUNT(*) FROM Vehicles`)[0].count;
    const routeCount = (await sql`SELECT COUNT(*) FROM Routes`)[0].count;
    const scheduleCount = (await sql`SELECT COUNT(*) FROM ScheduleVehicles`)[0].count;
    const classCapCount = (await sql`SELECT COUNT(*) FROM ClassCapacity`)[0].count;
    const ticketClassCount = (await sql`SELECT COUNT(*) FROM TicketClasses`)[0].count;
    const seatLayoutCount = (await sql`SELECT COUNT(*) FROM SeatLayouts`)[0].count;
    
    console.log(`Vehicles: ${vehicleCount}`);
    console.log(`Routes: ${routeCount}`);
    console.log(`Schedule Vehicles: ${scheduleCount}`);
    console.log(`Class Capacity Entries: ${classCapCount}`);
    console.log(`Ticket Classes: ${ticketClassCount}`);
    console.log(`Seat Layouts: ${seatLayoutCount}`);
    
    // Vehicle type breakdown
    const vehicleTypes = await sql`
      SELECT type, COUNT(*) as count 
      FROM Vehicles 
      GROUP BY type
    `;
    console.log("\nVehicle Types:");
    vehicleTypes.forEach(vt => {
      console.log(`- ${vt.type}: ${vt.count}`);
    });
    
    // Schedule breakdown by vehicle type
    const scheduleByType = await sql`
      SELECT v.type, COUNT(*) as count 
      FROM ScheduleVehicles sv 
      JOIN Vehicles v ON sv.vehicle_id = v.vehicle_id 
      GROUP BY v.type
    `;
    console.log("\nSchedules by Vehicle Type:");
    scheduleByType.forEach(st => {
      console.log(`- ${st.type}: ${st.count}`);
    });
    
    console.log("\n🎉 COMPLETE DATABASE POPULATION FINISHED SUCCESSFULLY!");
    console.log("Your TickTicki database is now ready for use!");
    
  } catch (error) {
    console.error("\n❌ FATAL ERROR DURING POPULATION:");
    console.error(error);
    console.error("Please check your database connection and try again.");
  }
}

completePopulation(); 