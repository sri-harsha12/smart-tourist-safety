const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
    user: process.env.POSTGRES_USER,
    host: process.env.POSTGRES_HOST,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    port: process.env.POSTGRES_PORT,
});

const testQuery = async () => {
    try {
        console.log('Testing query...');
        const query = `
            SELECT 
                t.*,
                (SELECT score FROM safety_scores WHERE tourist_id = t.id ORDER BY calculated_at DESC LIMIT 1) as safety_score,
                (SELECT level FROM safety_scores WHERE tourist_id = t.id ORDER BY calculated_at DESC LIMIT 1) as safety_level,
                (SELECT COUNT(*) FROM alerts WHERE tourist_id = t.id AND status = 'ACTIVE') as active_alerts
            FROM tourists t
            LIMIT 5
        `;
        const res = await pool.query(query);
        console.log('Query successful!');
        console.log('Rows:', res.rows);
        process.exit(0);
    } catch (err) {
        console.error('Query failed:', err);
        process.exit(1);
    }
};

testQuery();
