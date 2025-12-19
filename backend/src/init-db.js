require('dotenv').config();
const db = require('./config/database');
const logger = require('./utils/logger');

async function initializeDatabase() {
    try {
        logger.info('Starting database initialization...');

        await db.initDB();

        logger.info('Database initialized successfully!');
        logger.info('You can now start using the API');

        process.exit(0);
    } catch (error) {
        logger.error('Database initialization failed:', error);
        process.exit(1);
    }
}

initializeDatabase();
