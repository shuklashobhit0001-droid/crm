import { Pool } from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();
const pool = new Pool({
    user: process.env.DB_USER, host: process.env.DB_HOST, database: process.env.DB_NAME, password: process.env.DB_PASSWORD, port: parseInt(process.env.DB_PORT || '5432')
});
pool.query("SELECT * FROM leads ORDER BY created_at DESC LIMIT 1").then(res => { fs.writeFileSync('lead_output.json', JSON.stringify(res.rows[0], null, 2)); pool.end(); }).catch(console.error);
