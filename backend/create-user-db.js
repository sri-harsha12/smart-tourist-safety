// Create police user with correct database schema
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

async function createPoliceUser() {
    // Docker PostgreSQL credentials from .env file
    const pool = new Pool({
        user: 'tourist_admin',
        host: 'localhost',
        database: 'tourist_safety',
        password: 'tourist_safety_2024',  // From backend/.env
        port: 5432,
    });

    try {
        // Hash the password
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log('Creating police user...\n');

        // Insert user with correct schema
        const result = await pool.query(`
            INSERT INTO users (username, email, password_hash, full_name, phone, role, department, active, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
            ON CONFLICT (username) DO UPDATE SET
                password_hash = $3,
                email = $2,
                role = $6,
                active = $8
            RETURNING id, username, email, full_name, role, active
        `, [
            'officer1',                    // username
            'officer@police.gov.in',       // email
            hashedPassword,                // password_hash
            'Police Officer',              // full_name (not 'name')
            '+91-9999999999',             // phone
            'POLICE_OFFICER',             // role
            'CYBER_CRIME',                // department
            true                          // active
        ]);

        console.log('✅ Police user created/updated successfully!\n');
        console.log('User Details:');
        console.log(result.rows[0]);
        console.log('\n🔐 Login Credentials:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Username: officer1');
        console.log('Password: password123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\n🌐 Login at: http://localhost:5173/login');
        console.log('\n⚠️  Use USERNAME (not email) to login!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('\nTroubleshooting:');
        console.error('1. Make sure PostgreSQL is running');
        console.error('2. Update database credentials in this script');
        console.error('3. Ensure database "tourist_safety" exists');
    } finally {
        await pool.end();
    }
}

createPoliceUser();
