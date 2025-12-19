const { Pool } = require('pg');
const dotenv = require('dotenv');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

dotenv.config();

const pool = new Pool({
    user: process.env.POSTGRES_USER,
    host: process.env.POSTGRES_HOST,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    port: process.env.POSTGRES_PORT,
});

const seedData = async () => {
    try {
        console.log('🌱 Seeding database with dummy data...');

        // 1. Create Tourists
        const tourists = [
            ['Alice Johnson', 'alice@example.com', '+1-555-0101', 'USA', 'A12345678', 'ACTIVE'],
            ['Bob Smith', 'bob@example.com', '+44-20-7946-0123', 'UK', 'B98765432', 'ACTIVE'],
            ['Carlos Rodriguez', 'carlos@example.com', '+34-600-123-456', 'Spain', 'C45678901', 'ACTIVE'],
            ['Priya Sharma', 'priya@example.com', '+91-98765-43210', 'India', 'D56789012', 'ACTIVE'],
            ['Yuki Tanaka', 'yuki@example.com', '+81-90-1234-5678', 'Japan', 'E67890123', 'ACTIVE']
        ];

        for (const t of tourists) {
            const blockchainHash = crypto.createHash('sha256').update(t[1] + Date.now()).digest('hex');
            const arrivalDate = new Date();
            const departureDate = new Date();
            departureDate.setDate(departureDate.getDate() + 14); // 2 weeks stay

            await pool.query(
                `INSERT INTO tourists (
                    blockchain_hash, name, email, phone, nationality, passport_number, status, 
                    arrival_date, departure_date
                )
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                 ON CONFLICT (passport_number) DO NOTHING`,
                [blockchainHash, t[0], t[1], t[2], t[3], t[4], t[5], arrivalDate, departureDate]
            );
        }
        console.log('✅ Added 5 Tourists');

        // Get tourist IDs
        const res = await pool.query('SELECT id FROM tourists');
        const touristIds = res.rows.map(r => r.id);

        if (touristIds.length > 0) {
            // 2. Create Alerts
            const alerts = [
                [touristIds[0], 'PANIC_BUTTON', 'CRITICAL', 'ACTIVE', 'Help! I feel unsafe here.', { latitude: 28.6139, longitude: 77.2090 }],
                [touristIds[1], 'ROUTE_DEVIATION', 'HIGH', 'INVESTIGATING', 'Tourist deviated from safe zone.', { latitude: 28.6129, longitude: 77.2080 }],
                [touristIds[2], 'INACTIVITY', 'MEDIUM', 'RESOLVED', 'No movement detected for 2 hours.', { latitude: 28.6149, longitude: 77.2100 }]
            ];

            for (const a of alerts) {
                await pool.query(
                    `INSERT INTO alerts (tourist_id, type, severity, status, description, location)
                     VALUES ($1, $2, $3, $4, $5, $6)`,
                    a
                );
            }
            console.log('✅ Added 3 Alerts');
        }

        // 3. Create Admin User
        const adminEmail = 'admin@police.gov.in';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash('admin123', salt);

        await pool.query(
            `INSERT INTO users (
                username, email, password_hash, role, full_name, designation, department
            )
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (email) DO NOTHING`,
            [adminEmail, adminEmail, passwordHash, 'POLICE_ADMIN', 'System Admin', 'Chief Officer', 'IT Cell']
        );
        console.log('✅ Added Admin User (admin@police.gov.in / admin123)');

        console.log('🎉 Database seeding complete!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error seeding database:', err);
        process.exit(1);
    }
};

seedData();
