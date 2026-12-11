import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../');

// Only load .env when running locally
if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.join(projectRoot, '.env') });
}
console.log("NODE_ENV: " + process.env.NODE_ENV);
const { PGHOST, PGDATABASE, PGUSER, PGPASSWORD } = process.env;

console.log("--- Loading DB Config ---");
console.log("Host:", PGHOST);
console.log("Database:", PGDATABASE);
console.log("User:", PGUSER);
console.log("-----------------------");

if (!PGHOST || !PGDATABASE || !PGUSER || !PGPASSWORD) {
  throw new Error("Missing database environment variables. Check your .env file and path.");
}

export const sql = neon(
  `postgresql://${PGUSER}:${PGPASSWORD}@${PGHOST}/${PGDATABASE}?sslmode=require`
);
