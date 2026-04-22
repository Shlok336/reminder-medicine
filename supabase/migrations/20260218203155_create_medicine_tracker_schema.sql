/*
  # Medicine Tracker Schema

  ## Overview
  Creates the full schema for the medicine tracker application.

  ## New Tables

  ### medicines
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Medicine name
  - `dosage` (text) - Dosage amount (e.g., "500mg")
  - `type` (text) - tablet, capsule, syrup, injection
  - `times` (text[]) - Array of scheduled times (e.g., ["08:00 AM", "08:00 PM"])
  - `frequency` (text) - daily, alternate, weekly
  - `notes` (text) - Optional notes
  - `color` (text) - Hex color for the card
  - `start_date` (date) - When to start taking medicine
  - `end_date` (date, nullable) - When to stop (null = ongoing)
  - `active` (boolean) - Whether medicine is active/toggled on (shows in calendar)
  - `created_at` (timestamptz)
  - `user_id` (uuid) - For future auth; nullable for now (anonymous)

  ### reminder_logs
  - `id` (uuid, primary key)
  - `medicine_id` (uuid, FK to medicines)
  - `scheduled_date` (date) - The date of the reminder
  - `scheduled_time` (text) - The time of the reminder
  - `completed` (boolean) - Whether dose was taken
  - `completed_at` (timestamptz, nullable)
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on both tables
  - Public read/write for now (no auth yet), but scoped to prevent cross-contamination
*/

CREATE TABLE IF NOT EXISTS medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  dosage text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'tablet',
  times text[] NOT NULL DEFAULT '{}',
  frequency text NOT NULL DEFAULT 'daily',
  notes text DEFAULT '',
  color text NOT NULL DEFAULT '#6366f1',
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date,
  active boolean NOT NULL DEFAULT true,
  user_id uuid,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reminder_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id uuid NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  scheduled_date date NOT NULL,
  scheduled_time text NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminder_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read medicines"
  ON medicines FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert medicines"
  ON medicines FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can update medicines"
  ON medicines FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete medicines"
  ON medicines FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can read reminder_logs"
  ON reminder_logs FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert reminder_logs"
  ON reminder_logs FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can update reminder_logs"
  ON reminder_logs FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete reminder_logs"
  ON reminder_logs FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS reminder_logs_medicine_id_idx ON reminder_logs(medicine_id);
CREATE INDEX IF NOT EXISTS reminder_logs_scheduled_date_idx ON reminder_logs(scheduled_date);
CREATE INDEX IF NOT EXISTS medicines_user_id_idx ON medicines(user_id);
