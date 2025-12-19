const { Pool } = require('pg');
const logger = require('../utils/logger');

const pool = new Pool({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
    logger.info('PostgreSQL connected');
});

pool.on('error', (err) => {
    logger.error('Unexpected error on idle PostgreSQL client', err);
    process.exit(-1);
});

// Initialize database schema
const initDB = async () => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Create tourists table
        await client.query(`
            CREATE TABLE IF NOT EXISTS tourists (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                blockchain_hash VARCHAR(255) UNIQUE NOT NULL,
                name VARCHAR(255) NOT NULL,
                nationality VARCHAR(100) NOT NULL,
                passport_number VARCHAR(100) UNIQUE,
                aadhaar_number VARCHAR(12),
                age INTEGER,
                gender VARCHAR(20),
                email VARCHAR(255),
                phone VARCHAR(20),
                arrival_date TIMESTAMP NOT NULL,
                departure_date TIMESTAMP NOT NULL,
                accommodation TEXT,
                emergency_contacts JSONB,
                kyc_verified BOOLEAN DEFAULT FALSE,
                status VARCHAR(50) DEFAULT 'ACTIVE',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create locations table
        await client.query(`
            CREATE TABLE IF NOT EXISTS locations (
                id SERIAL PRIMARY KEY,
                tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
                latitude DECIMAL(10, 8) NOT NULL,
                longitude DECIMAL(11, 8) NOT NULL,
                accuracy DECIMAL(10, 2),
                altitude DECIMAL(10, 2),
                speed DECIMAL(10, 2),
                heading DECIMAL(5, 2),
                address TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create indexes for locations
        await client.query(`CREATE INDEX IF NOT EXISTS idx_tourist_timestamp ON locations(tourist_id, timestamp)`);
        await client.query(`CREATE INDEX IF NOT EXISTS idx_location ON locations(latitude, longitude)`);

        // Create alerts table
        await client.query(`
            CREATE TABLE IF NOT EXISTS alerts (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
                type VARCHAR(100) NOT NULL,
                severity VARCHAR(50) NOT NULL,
                description TEXT,
                location JSONB,
                risk_factors JSONB,
                anomaly_details JSONB,
                status VARCHAR(50) DEFAULT 'ACTIVE',
                assigned_officer_id UUID,
                fir_number VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP
            )
        `);

        // Create indexes for alerts
        await client.query(`CREATE INDEX IF NOT EXISTS idx_tourist_alerts ON alerts(tourist_id, created_at)`);
        await client.query(`CREATE INDEX IF NOT EXISTS idx_status ON alerts(status)`);
        await client.query(`CREATE INDEX IF NOT EXISTS idx_severity ON alerts(severity)`);

        // Create safety_scores table
        await client.query(`
            CREATE TABLE IF NOT EXISTS safety_scores (
                id SERIAL PRIMARY KEY,
                tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
                score INTEGER NOT NULL,
                level VARCHAR(50) NOT NULL,
                factors JSONB,
                calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create index for safety_scores
        await client.query(`CREATE INDEX IF NOT EXISTS idx_tourist_scores ON safety_scores(tourist_id, calculated_at)`);

        // Create geofences table
        await client.query(`
            CREATE TABLE IF NOT EXISTS geofences (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(255) NOT NULL,
                type VARCHAR(50) NOT NULL,
                severity VARCHAR(50) NOT NULL,
                coordinates JSONB NOT NULL,
                radius DECIMAL(10, 2),
                description TEXT,
                active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create itineraries table
        await client.query(`
            CREATE TABLE IF NOT EXISTS itineraries (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                tourist_id UUID REFERENCES tourists(id) ON DELETE CASCADE,
                day_number INTEGER NOT NULL,
                destination VARCHAR(255) NOT NULL,
                activities JSONB,
                planned_date DATE NOT NULL,
                coordinates JSONB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create users table (for police/tourism officials)
        await client.query(`
            CREATE TABLE IF NOT EXISTS users (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                username VARCHAR(100) UNIQUE NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role VARCHAR(50) NOT NULL,
                full_name VARCHAR(255),
                designation VARCHAR(100),
                department VARCHAR(100),
                phone VARCHAR(20),
                active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_login TIMESTAMP
            )
        `);

        await client.query('COMMIT');
        logger.info('Database schema initialized successfully');
    } catch (error) {
        await client.query('ROLLBACK');
        logger.error('Error initializing database schema:', error);
        throw error;
    } finally {
        client.release();
    }
};

module.exports = {
    query: (text, params) => pool.query(text, params),
    getClient: () => pool.connect(),
    initDB,
    pool
};
