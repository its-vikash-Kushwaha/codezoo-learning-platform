const { readFileSync } = require('node:fs');
const path = require('node:path');
const createPool = require('../db');
const db = createPool(process.env.DATABASE_URL_UNPOOLED || undefined);

async function migrate() {
    try {
        for (const migration of ['001_initial_schema.sql', '002_custom_courses.sql']) {
            const schema = readFileSync(path.join(__dirname, migration), 'utf8');
            await db.query(schema);
        }
        console.log('CodeZoo PostgreSQL schema is ready.');
    } catch (error) {
        console.error('PostgreSQL migration failed:', error.code || error.name);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

migrate();
