import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const pool = new Pool({ user: process.env.DB_USER, host: process.env.DB_HOST, database: process.env.DB_NAME, password: process.env.DB_PASSWORD, port: parseInt(process.env.DB_PORT || '5432') });
pool.query("SELECT DISTINCT source FROM leads WHERE source IS NOT NULL ORDER BY source").then(res => { console.log(res.rows.map(r => r.source)); pool.end(); }).catch(console.error);
