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
        const sample = await pool.query(`SELECT * FROM bookings WHERE booking_id = '47361' LIMIT 1`);
        console.log("Sample 47361:", sample.rows);

        // Check if there are any bookings at all that might match via email or phone
        const related = await pool.query(`
      SELECT b.booking_id, b.invitee_email, b.invitee_phone, l.id as lead_id, l.email as lead_email 
      FROM bookings b 
      JOIN leads l ON b.invitee_email = l.email OR b.invitee_phone = l.phone 
      LIMIT 1
    `);
        console.log("Any joined via email/phone:", related.rows);

    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

checkAnyBooking();
