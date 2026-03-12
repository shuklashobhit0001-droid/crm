import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432')
});

async function updateDB() {
    try {
        await pool.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS therapy VARCHAR(255);`);
        await pool.query(`ALTER TABLE leads ADD COLUMN IF NOT EXISTS remark_lead_manager TEXT;`);
        console.log('Database updated successfully.');
    } catch (e) {
        console.error('Error updating database:', e);
    } finally {
        pool.end();
    }
}

updateDB();
