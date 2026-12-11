import { sql } from '../config/db.js';

async function testInsert() {
  try {
    const result = await sql`INSERT INTO Vehicles (vehicle_id, type, passenger_capacity, registration_number) VALUES (999, 'bus', 42, 'TEST-REG-999') RETURNING *`;
    console.log('Insert result:', result);
    const rows = await sql`SELECT * FROM Vehicles WHERE vehicle_id = 999`;
    console.log('Query result:', rows);
    // Clean up
    await sql`DELETE FROM Vehicles WHERE vehicle_id = 999`;
  } catch (err) {
    console.error('Test insert failed:', err);
  }
}

testInsert();
