// In: scripts/init-db.js
import { sql } from '../config/db.js'; // Your config file
import fs from 'fs';
import path from 'path';

async function initDB() {
  try {
    console.log("Connecting to the Neon database...");

    const schemaPath = path.join(process.cwd(), '../schema.sql');
    console.log(`Reading schema file from: ${schemaPath}`);

    const schemaSQL = fs.readFileSync(schemaPath, 'utf-8');
    console.log("Schema file read successfully. Size:", schemaSQL.length, "bytes.");

    // --- Execute the main schema script ---
    console.log("Executing full schema script. This may take a moment...");
    await sql.unsafe(schemaSQL);
    console.log("Main schema script executed.");

    // --- SANITY CHECK ---
    // Now, let's ask the database what tables it actually has.
    // This will prove the connection worked and that we have permission to read.
    console.log("\n--- Verifying Tables ---");
    console.log("Querying database to list all tables in the 'public' schema...");

    const tables = await sql`
      SELECT tablename
      FROM pg_catalog.pg_tables
      WHERE schemaname = 'public';
    `;

    if (tables.length > 0) {
      console.log("SUCCESS: Database has the following tables:");
      tables.forEach(t => console.log(`- ${t.tablename}`));
    } else {
      console.error("FAILURE: The script ran, but no tables were found in the 'public' schema.");
      console.error("This could be a permissions issue or the script failed silently.");
    }
    console.log("------------------------\n");


  } catch (error) {
    // This will catch any errors during file reading or SQL execution.
    console.error("\n--- AN ERROR OCCURRED ---");
    console.error("Error initializing database:", error.message);
    console.error("Full Error Object:", error);
    console.error("-------------------------\n");
  }
}

// Run the initialization function.
initDB();
