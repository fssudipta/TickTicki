import { sql } from './config/db.js';
import bcrypt from 'bcryptjs';

// Script to create a test admin user
async function createTestAdmin() {
    try {
        console.log('=== Creating Test Admin User ===');
        
        // Check if admin already exists
        const existingAdmin = await sql`
            SELECT admin_id, name, email FROM Admins WHERE email = 'admin2@tickticki.com'
        `;
        
        if (existingAdmin.length > 0) {
            console.log('Admin user already exists:', existingAdmin[0]);
            return;
        }
        
        // Create admin user
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        const newAdmin = await sql`
            INSERT INTO Admins (name, email, password)
            VALUES ('Test Admin 2', 'admin2@tickticki.com', ${hashedPassword})
            RETURNING admin_id, name, email
        `;
        
        console.log('✅ Test admin created successfully:', newAdmin[0]);
        console.log('Email: admin2@tickticki.com');
        console.log('Password: admin456');
        
    } catch (error) {
        console.error('Error creating admin:', error);
    } finally {
        // sql.end(); // This is not needed for postgres.js
    }
}

// Run the script
createTestAdmin(); 