import { Pool } from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';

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
        let out = '=== USERS TABLE DATA ===\n' + JSON.stringify(res.rows, null, 2);

        const colRes = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users'
    `);
        out += '\n=== USERS TABLE COLUMNS ===\n';
        out += colRes.rows.map(r => r.column_name).join(', ');

        fs.writeFileSync('db_output_utf8.txt', out, 'utf8');
    } catch (err) {
        fs.writeFileSync('db_output_utf8.txt', 'Error: ' + err.message, 'utf8');
    } finally {
        pool.end();
    }
}

checkUsers();
