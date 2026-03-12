import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER || 'fluidadmin',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'safestories_Db',
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432'),
});

async function checkUsers() {
    try {
        const res = await pool.query('SELECT * FROM users LIMIT 10');
        console.log('=== USERS TABLE DATA ===');
        console.log(JSON.stringify(res.rows, null, 2));

        // Also try to get column names to be absolutely sure
        const colRes = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users'
    `);
        console.log('\n=== USERS TABLE COLUMNS ===');
        console.log(colRes.rows.map(r => r.column_name).join(', '));

    } catch (err) {
        console.error('Error querying DB:', err.message);
    } finally {
        pool.end();
    }
}

checkUsers();
