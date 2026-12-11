import { sql } from '../config/db.js';

async function populateTrainsAndPlanes() {
  try {
    console.log("\n=== POPULATING TRAINS AND PLANES SCHEDULES ===");
    
    // Get existing data
    const routes = await sql`SELECT route_id, start_location FROM Routes`;
    const vehicles = await sql`SELECT vehicle_id, type, passenger_capacity FROM Vehicles`;
    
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
                
                // Insert class capacities for planes (Business Class: 6, Economy Class: 7)
                await sql`
                    INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
                    SELECT ${scheduleVehicleId}, 6, COUNT(*) 
                    FROM SeatLayouts 
                    WHERE vehicle_id = ${vehicle.vehicle_id} AND class_id = 6 
                    HAVING COUNT(*) > 0
                    ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
                        capacity = EXCLUDED.capacity
                `;
                
                await sql`
                    INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
                    SELECT ${scheduleVehicleId}, 7, COUNT(*) 
                    FROM SeatLayouts 
                    WHERE vehicle_id = ${vehicle.vehicle_id} AND class_id = 7 
                    HAVING COUNT(*) > 0
                    ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
                        capacity = EXCLUDED.capacity
                `;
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
                
                // Insert class capacities for trains (AC Berth: 3, Shovon Chair: 4, Sulov: 5)
                await sql`
                    INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
                    SELECT ${scheduleVehicleId}, 3, COUNT(*) 
                    FROM SeatLayouts 
                    WHERE vehicle_id = ${vehicle.vehicle_id} AND class_id = 3 
                    HAVING COUNT(*) > 0
                    ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
                        capacity = EXCLUDED.capacity
                `;
                
                await sql`
                    INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
                    SELECT ${scheduleVehicleId}, 4, COUNT(*) 
                    FROM SeatLayouts 
                    WHERE vehicle_id = ${vehicle.vehicle_id} AND class_id = 4 
                    HAVING COUNT(*) > 0
                    ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
                        capacity = EXCLUDED.capacity
                `;
                
                await sql`
                    INSERT INTO ClassCapacity (schedule_vehicle_id, class_id, capacity)
                    SELECT ${scheduleVehicleId}, 5, COUNT(*) 
                    FROM SeatLayouts 
                    WHERE vehicle_id = ${vehicle.vehicle_id} AND class_id = 5 
                    HAVING COUNT(*) > 0
                    ON CONFLICT (schedule_vehicle_id, class_id) DO UPDATE SET
                        capacity = EXCLUDED.capacity
                `;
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
    
  } catch (error) {
    console.error("\n❌ Error during train and plane population:", error);
    console.error("Error details:", error.message);
  }
}

populateTrainsAndPlanes(); 