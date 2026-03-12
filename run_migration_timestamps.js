import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432'),
});

const alterTableQuery = `
ALTER TABLE leads
ADD COLUMN IF NOT EXISTS stage_lead_inquire_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS stage_contacted_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS stage_followup_1_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS stage_followup_2_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS stage_followup_3_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS stage_pretherapy_call_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS stage_booked_first_session_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS stage_dropouts_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS stage_leaks_at TIMESTAMP;
`;

console.log("Adding timestamp columns to leads table...");

pool.query(alterTableQuery)
    .then(res => {
        console.log("Successfully added timestamp columns!");
        pool.end();
    })
    .catch(err => {
        console.error("Error running migration:", err);
        pool.end();
    });
