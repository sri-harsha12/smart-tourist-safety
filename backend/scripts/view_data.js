const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const pool = new Pool({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
});

const viewData = async () => {
    try {
        console.log('--- CONNECTING TO DATABASE ---');
        const client = await pool.connect();

        console.log('\n--- TOURISTS ---');
        const tourists = await client.query('SELECT name, nationality, passport_number, status FROM tourists LIMIT 5');
        console.table(tourists.rows);

        console.log('\n--- ALERTS ---');
        const alerts = await client.query('SELECT type, severity, description, status FROM alerts LIMIT 5');
        console.table(alerts.rows);

        console.log('\n--- RECENT LOCATIONS ---');
        const locations = await client.query('SELECT latitude, longitude, timestamp FROM locations ORDER BY timestamp DESC LIMIT 5');
        console.table(locations.rows);

        client.release();
    } catch (err) {
        console.error('Error querying database:', err.message);
        console.log('HINT: Make sure PostgreSQL is running and credentials in .env are correct.');
    } finally {
        pool.end();
    }
};

viewData();
