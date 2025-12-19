require('dotenv').config();
const db = require('./src/config/database');

async function setupVolunteerSystem() {
    try {
        console.log('🤝 Setting up Community Volunteer System...');

        // 1. Create Volunteers Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS volunteers (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(100) NOT NULL,
                phone VARCHAR(20) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                location JSONB, -- { latitude, longitude }
                status VARCHAR(20) DEFAULT 'OFFLINE', -- OFFLINE, AVAILABLE, BUSY
                is_verified BOOLEAN DEFAULT FALSE,
                rating DECIMAL(3, 2) DEFAULT 5.0,
                skills TEXT[], -- ['medical', 'translator', 'driver']
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 2. Create Volunteer Assignments (Response Logs)
        await db.query(`
            CREATE TABLE IF NOT EXISTS volunteer_assignments (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                alert_id UUID REFERENCES alerts(id),
                volunteer_id UUID REFERENCES volunteers(id),
                status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, ACCEPTED, REJECTED, COMPLETED
                response_time TIMESTAMP,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 3. Setup Indexes for Geospatial search (if using PostGIS, otherwise simple fields)
        // For now, we'll keep it simple JSONB but we might need index on status
        await db.query(`CREATE INDEX IF NOT EXISTS idx_volunteer_status ON volunteers(status);`);

        console.log('✅ Volunteer tables created successfully!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error setting up volunteer tables:', error);
        process.exit(1);
    }
}

setupVolunteerSystem();
