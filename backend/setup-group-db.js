require('dotenv').config();
const db = require('./src/config/database');

async function setupGroupSystem() {
    try {
        console.log('👨‍👩‍👧‍👦 Setting up Group Safety Mode tables...');

        // 1. Create Groups Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS groups (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(100) NOT NULL,
                code VARCHAR(10) UNIQUE NOT NULL, -- 6-char invite code
                created_by UUID REFERENCES tourists(id),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 2. Create Group Members Table
        await db.query(`
            CREATE TABLE IF NOT EXISTS group_members (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
                tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
                joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(group_id, tourist_id)
            );
        `);

        console.log('✅ Group Safety tables created successfully!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error setting up group tables:', error);
        process.exit(1);
    }
}

setupGroupSystem();
