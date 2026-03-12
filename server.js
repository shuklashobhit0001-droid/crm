import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Initialize PostgreSQL pool
const pool = new Pool({
    user: process.env.DB_USER || 'fluidadmin',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'safestories_Db',
    password: process.env.DB_PASSWORD || '', // User will need to provide this in .env
    port: parseInt(process.env.DB_PORT || '5432'),
});

// API Routes
app.get('/api/leads', async (req, res) => {
    try {
        const query = `
            SELECT 
                leads.*,
                COALESCE(sales.full_name, sales.name) as sales_agent_name,
                COALESCE(therapists.full_name, therapists.name) as therapist_name
            FROM leads
            LEFT JOIN users sales ON leads.sales_agent_id::text = sales.id::text
            LEFT JOIN users therapists ON leads.therapist_id::text = therapists.id::text
            ORDER BY leads.created_at DESC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching leads:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/leads/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const query = `
            SELECT 
                leads.*,
                COALESCE(sales.full_name, sales.name) as sales_agent_name,
                COALESCE(therapists.full_name, therapists.name) as therapist_name
            FROM leads
            LEFT JOIN users sales ON leads.sales_agent_id::text = sales.id::text
            LEFT JOIN users therapists ON leads.therapist_id::text = therapists.id::text
            WHERE leads.id::text = $1
        `;
        const result = await pool.query(query, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Lead not found' });
        }

        const lead = result.rows[0];

        // Fetch client remarks from bookings table (invitee_question) using lead phone
        try {
            if (lead.phone) {
                const phoneDigits = lead.phone.replace(/\D/g, '');
                let bookingQuery = `SELECT invitee_question FROM bookings WHERE booking_id = '47361' AND invitee_phone = $1 AND invitee_question IS NOT NULL AND btrim(invitee_question) != '' LIMIT 1`;
                let queryParams = [lead.phone];

                // If phone is valid length, match trailing 10 digits for robust matching across country code formats
                if (phoneDigits.length >= 10) {
                    const tenDigits = phoneDigits.slice(-10);
                    bookingQuery = `SELECT invitee_question FROM bookings WHERE booking_id = '47361' AND invitee_phone LIKE $1 AND invitee_question IS NOT NULL AND btrim(invitee_question) != '' LIMIT 1`;
                    queryParams = [`%${tenDigits}%`];
                }

                const bookingResult = await pool.query(bookingQuery, queryParams);
                if (bookingResult.rows.length > 0) {
                    lead.client_remark = bookingResult.rows[0].invitee_question;
                }
            }
        } catch (bookingErr) {
            console.error('Error fetching booking notes:', bookingErr);
            // Proceed without failing the lead fetch
        }

        res.json(lead);
    } catch (err) {
        console.error('Error fetching lead:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Update pipeline stage of a lead (with mandatory stage remark)
app.patch('/api/leads/:id/stage', async (req, res) => {
    const { id } = req.params;
    const { pipeline_stage, remark } = req.body;
    if (!pipeline_stage) {
        return res.status(400).json({ error: 'pipeline_stage is required' });
    }

    // Map each pipeline stage to its remark column
    const REMARK_COLUMN_MAP = {
        'lead-inquire': 'remark_lead_inquire',
        'contacted': 'remark_contacted',
        'followup-1': 'remark_followup_1',
        'followup-2': 'remark_followup_2',
        'followup-3': 'remark_followup_3',
        'pretherapy-call': 'remark_pretherapy_call',
        'booked-first-session': 'remark_booked_first_session',
        'dropouts': 'remark_dropouts',
        'leaks': 'remark_leaks',
    };

    const TIMESTAMP_COLUMN_MAP = {
        'lead-inquire': 'stage_lead_inquire_at',
        'contacted': 'stage_contacted_at',
        'followup-1': 'stage_followup_1_at',
        'followup-2': 'stage_followup_2_at',
        'followup-3': 'stage_followup_3_at',
        'pretherapy-call': 'stage_pretherapy_call_at',
        'booked-first-session': 'stage_booked_first_session_at',
        'dropouts': 'stage_dropouts_at',
        'leaks': 'stage_leaks_at',
    };

    const remarkColumn = REMARK_COLUMN_MAP[pipeline_stage];
    const timestampUpdate = TIMESTAMP_COLUMN_MAP[pipeline_stage] ? `, ${TIMESTAMP_COLUMN_MAP[pipeline_stage]} = NOW()` : '';

    try {
        let query, values;
        if (remarkColumn && remark) {
            query = `UPDATE leads SET pipeline_stage = $1, ${remarkColumn} = $2${timestampUpdate}, updated_at = NOW() WHERE id::text = $3 RETURNING *`;
            values = [pipeline_stage, remark, id];
        } else {
            query = `UPDATE leads SET pipeline_stage = $1${timestampUpdate}, updated_at = NOW() WHERE id::text = $2 RETURNING *`;
            values = [pipeline_stage, id];
        }

        const result = await pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Lead not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error updating lead stage:', err);
        res.status(500).json({ error: 'Failed to update lead stage' });
    }
});


// Update general lead details (only updates fields that are provided)
app.patch('/api/leads/:id', async (req, res) => {
    const { id } = req.params;
    const body = req.body;

    try {
        // Build dynamic SET clauses - only update fields present in request body
        const fieldMap = {
            created_at: 'created_at',
            source: 'source',
            sales_agent_id: 'sales_agent_id',
            therapist_id: 'therapist_id',
            age: 'age',
            city: 'city',
            preferred_mode_of_session: 'preferred_mode_of_session',
            pre_therapy_notes: 'pre_therapy_notes',
            emergency_contact_name: 'emergency_contact_name',
            emergency_contact_phone: 'emergency_contact_phone',
            emergency_contact_relation: 'emergency_contact_relation',
            therapy: 'therapy',
            remark_lead_manager: 'remark_lead_manager',
            remark_lead_inquire: 'remark_lead_inquire',
            remark_contacted: 'remark_contacted',
            remark_followup_1: 'remark_followup_1',
            remark_followup_2: 'remark_followup_2',
            remark_followup_3: 'remark_followup_3',
            remark_pretherapy_call: 'remark_pretherapy_call',
            remark_booked_first_session: 'remark_booked_first_session',
            remark_dropouts: 'remark_dropouts',
            remark_leaks: 'remark_leaks',
            general_remarks: 'general_remarks',
        };

        const setClauses = [];
        const values = [];
        let idx = 1;

        for (const [key, col] of Object.entries(fieldMap)) {
            if (key in body) {
                setClauses.push(`${col} = $${idx}`);
                values.push(body[key] || null);
                idx++;
            }
        }

        if (setClauses.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        setClauses.push(`updated_at = NOW()`);
        values.push(id);

        const query = `UPDATE leads SET ${setClauses.join(', ')} WHERE id::text = $${idx} RETURNING *`;
        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Lead not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error updating lead info:', err);
        res.status(500).json({ error: 'Failed to update lead info' });
    }
});

app.post('/api/leads', async (req, res) => {
    const { name, phone, email, city, age, source, sales_agent_id, general_remarks } = req.body;

    if (!name || !phone || !source || !sales_agent_id) {
        return res.status(400).json({ error: 'Missing defined required fields' });
    }

    try {
        const insertQuery = `
      INSERT INTO leads (
        name, phone, email, city, age, source, sales_agent_id, 
        status, pipeline_stage, general_remarks
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, 
        'New', 'lead-inquire', $8
      ) RETURNING *;
    `;

        // Ensure age is integer or null; add therapy if passed later
        const ageVal = age ? parseInt(age) : null;

        const values = [name, phone, email || null, city || null, ageVal, source, sales_agent_id, general_remarks || null];
        const result = await pool.query(insertQuery, values);

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error creating lead:', err);
        res.status(500).json({ error: 'Failed to create lead' });
    }
});

// Get all lead managers (for dropdown in add lead form)
app.get('/api/lead-managers', async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, COALESCE(full_name, name) as name FROM users WHERE sales_role = 'lead_manager' ORDER BY name ASC"
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching lead managers:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all therapists
app.get('/api/therapists', async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, COALESCE(full_name, name) as name FROM users WHERE role = 'therapist' ORDER BY name ASC"
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching therapists:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Auth Route
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    try {
        // Check if user exists by email, phone, or username
        const userQuery = 'SELECT * FROM users WHERE email = $1 OR phone = $1 OR username = $1';
        const result = await pool.query(userQuery, [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = result.rows[0];

        // Check if user has the correct role to login
        // Supporting both 'sales_role' and 'sales_roles' based on possible DB schema variations
        const role = user.sales_roles || user.sales_role || user.role;
        if (role !== 'lead_manager') {
            return res.status(403).json({ error: 'Access denied: Only Lead Managers can log in' });
        }

        // Simplistic plaintext password check for this prototype
        if (user.password !== password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Don't send the password back
        delete user.password;
        res.json(user);
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Dashboard Analytics Routes
app.get('/api/analytics', async (req, res) => {
    try {
        const totalLeadsRes = await pool.query('SELECT COUNT(*) as count FROM leads');
        const sourcesRes = await pool.query('SELECT source as name, COUNT(*) as value FROM leads GROUP BY source');
        const funnelRes = await pool.query(`
      SELECT pipeline_stage as label, COUNT(*) as value 
      FROM leads 
      GROUP BY pipeline_stage
    `);

        res.json({
            totalLeads: parseInt(totalLeadsRes.rows[0].count),
            sources: sourcesRes.rows.map(row => ({ name: row.name, value: parseInt(row.value) })),
            funnel: funnelRes.rows.map(row => ({ label: row.label, value: parseInt(row.value) }))
        });
    } catch (err) {
        console.error('Error fetching analytics:', err);
        res.status(500).json({ error: 'Failed to fetch analytics', details: err.message });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`API Server running on port ${PORT}`);
});
