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

async function checkAnyBooking() {
    try {
        const sample = await pool.query(`SELECT * FROM bookings LIMIT 1`);
        console.log("Any sample booking:", sample.rows);
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

checkAnyBooking();
