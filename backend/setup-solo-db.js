// Setup Solo Mode Database Tables
require('dotenv').config();
const db = require('./src/config/database');

async function setupSoloMode() {
    try {
        console.log('🏗️ Setting up Solo Traveller Mode tables...');

        await db.query(`
            CREATE TABLE IF NOT EXISTS solo_sessions (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
                start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                end_time TIMESTAMP,
                check_in_frequency_minutes INTEGER DEFAULT 60,
                last_check_in TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                next_check_in_due TIMESTAMP NOT NULL,
                status VARCHAR(50) DEFAULT 'ACTIVE',
                emergency_contact_notified BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS check_ins (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                session_id UUID REFERENCES solo_sessions(id) ON DELETE CASCADE,
                location JSONB NOT NULL,
                check_in_method VARCHAR(50) DEFAULT 'MANUAL',
                notes TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        await db.query(`CREATE INDEX IF NOT EXISTS idx_session_due ON solo_sessions(status, next_check_in_due);`);

        console.log('✅ Solo Mode tables created successfully!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error setting up tables:', error);
        process.exit(1);
    }
}

setupSoloMode();
