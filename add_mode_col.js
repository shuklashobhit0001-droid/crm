import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER || 'fluidadmin',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'safestories_Db',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(process.env.DB_PORT || '5432'),
});

async function updateDb() {
    try {
        console.log('Adding preferred_mode_of_session column...');
        await pool.query(`
            ALTER TABLE leads 
            ADD COLUMN IF NOT EXISTS preferred_mode_of_session text;
        `);
        console.log('Database updated successfully.');
    } catch (err) {
        console.error('Error updating database:', err);
    } finally {
        await pool.end();
    }
}

updateDb();
