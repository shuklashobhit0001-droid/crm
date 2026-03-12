import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const pool = new Pool({ user: process.env.DB_USER, host: process.env.DB_HOST, database: process.env.DB_NAME, password: process.env.DB_PASSWORD, port: parseInt(process.env.DB_PORT || '5432') });
// Get first lead id
const r = await pool.query("SELECT id FROM leads LIMIT 1");
const id = r.rows[0]?.id;
console.log('Lead ID:', id);
// Test PATCH via fetch
const resp = await fetch(`http://localhost:3001/api/leads/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source: 'test-save', pre_therapy_notes: 'Test note', emergency_contact_name: 'Test Person', emergency_contact_phone: '9999999999', emergency_contact_relation: 'Parent' })
});
console.log('Status:', resp.status);
const data = await resp.json();
console.log('Source:', data.source, 'Notes:', data.pre_therapy_notes, 'EC name:', data.emergency_contact_name);
pool.end();
