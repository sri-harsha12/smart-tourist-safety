// Create police user using backend's database connection
const db = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function createPoliceUser() {
    try {
        console.log('Creating police user...\n');

        // Hash the password
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create table if it doesn't exist
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                username VARCHAR(100) UNIQUE NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(20),
                role VARCHAR(50) NOT NULL,
                department VARCHAR(100),
                active BOOLEAN DEFAULT true,
                last_login TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('✅ Users table created/verified');

        // Insert user
        const result = await db.query(`
            INSERT INTO users (username, email, password_hash, name, phone, role, department, active, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
            ON CONFLICT (username) DO UPDATE SET
                password_hash = $3,
                email = $2,
                role = $6,
                active = $8
            RETURNING id, username, email, name, role, active
        `, [
            'officer1',
            'officer@police.gov.in',
            hashedPassword,
            'Police Officer',
            '+91-9999999999',
            'POLICE_OFFICER',
            'CYBER_CRIME',
            true
        ]);

        console.log('\n✅ Police user created/updated successfully!\n');
        console.log('User Details:');
        console.log(result.rows[0]);
        console.log('\n🔐 Login Credentials:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Username: officer1');
        console.log('Password: password123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('\n🌐 Login at: http://localhost:5173/login');
        console.log('\n⚠️  Use USERNAME (not email) to login!');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('\nTroubleshooting:');
        console.error('1. Make sure Docker databases are running: docker-compose ps');
        console.error('2. Check backend/.env file has correct DATABASE_URL');
        console.error('3. Try: docker-compose restart postgres');
        process.exit(1);
    }
}

createPoliceUser();
