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

pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'leads'")
    .then(res => {
        console.log(JSON.stringify(res.rows, null, 2));
        pool.end();
    })
    .catch(err => {
        console.error(err);
        pool.end();
    });
