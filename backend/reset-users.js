const dotenv = require('dotenv');
dotenv.config();
const { Pool } = require('pg');
const { initDB } = require('./src/config/database');

const pool = new Pool({
    user: process.env.POSTGRES_USER,
    host: process.env.POSTGRES_HOST,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    port: process.env.POSTGRES_PORT,
});

async function resetUsers() {
    try {
        console.log('🗑️ Dropping users table...');
        await pool.query('DROP TABLE IF EXISTS users CASCADE');
        console.log('✅ Users table dropped');

        console.log('🔄 Re-initializing database schema...');
        // We import initDB from config/database.js and run it
        // Note: initDB uses the pool from that file, which reads from process.env
        // so it should work if env vars are loaded.
        await initDB();

        console.log('✅ Database schema re-initialized');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
}

resetUsers();
