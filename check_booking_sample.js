import { Pool } from 'pg';
import fs from 'fs';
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
        fs.writeFileSync('booking_cols.json', JSON.stringify(res.rows, null, 2));

        // Check if booking_id exists
        const hasBookingId = res.rows.some(r => r.column_name === 'booking_id');
        const idCol = hasBookingId ? 'booking_id' : 'id';

        const sample = await pool.query(`SELECT * FROM bookings WHERE ${idCol}::text = '47361' LIMIT 1`);
        console.log("Sample booking 47361:", sample.rows);

    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

checkBookings();
