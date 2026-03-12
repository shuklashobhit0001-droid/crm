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

async function checkBookings() {
    try {
        const res = await pool.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'bookings' ORDER BY ordinal_position`);
        console.log("Bookings columns:", res.rows);

        const sample = await pool.query(`SELECT * FROM bookings WHERE id = '47361' OR id::text = '47361' LIMIT 1`);
        console.log("Sample booking 47361 by id:", sample.rows);

    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

checkBookings();
