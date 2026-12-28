const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });
const { Pool } = require('pg');

function createPool(connectionString = process.env.DATABASE_URL) {
    if (!connectionString) {
        throw new Error('Set DATABASE_URL in server/.env before using PostgreSQL.');
    }

    const pool = new Pool({
        connectionString,
        ssl: { rejectUnauthorized: true },
        enableChannelBinding: true,
        connectionTimeoutMillis: 10000,
        query_timeout: 15000
    });

    pool.on('error', (error) => {
        console.error('Idle PostgreSQL connection failed:', error.code || error.name);
    });
    return pool;
}

module.exports = createPool;
