-- Add per-stage remark columns to the leads table
-- Run this in pgAdmin once to enable remark saving for each pipeline stage

ALTER TABLE leads
ADD COLUMN IF NOT EXISTS remark_lead_inquire TEXT,
ADD COLUMN IF NOT EXISTS remark_contacted TEXT,
ADD COLUMN IF NOT EXISTS remark_followup_1 TEXT,
ADD COLUMN IF NOT EXISTS remark_followup_2 TEXT,
ADD COLUMN IF NOT EXISTS remark_followup_3 TEXT,
ADD COLUMN IF NOT EXISTS remark_pretherapy_call TEXT,
ADD COLUMN IF NOT EXISTS remark_booked_first_session TEXT,
ADD COLUMN IF NOT EXISTS remark_dropouts TEXT,
ADD COLUMN IF NOT EXISTS remark_leaks TEXT;
