/*
  # Update RLS policies for authenticated user scoping

  ## Overview
  Replaces open public RLS policies with authenticated-only, user-scoped policies.
  Wipes existing anonymous data from both tables since auth is now required.

  ## Changes

  ### medicines table
  - Drop all existing permissive "Anyone can" policies
  - Add 4 strict policies: select, insert, update, delete — all scoped to auth.uid() = user_id

  ### reminder_logs table
  - Drop all existing permissive "Anyone can" policies
  - Add 4 strict policies scoped to ownership via the related medicine's user_id

  ## Data Cleanup
  - Deletes all existing rows in both tables (wipe anonymous data)

  ## Notes
  1. After this migration, only authenticated users can access data
  2. Each user can only see/modify their own medicines and reminder logs
  3. user_id on medicines is now effectively required (insert policy enforces auth.uid())
*/

DELETE FROM reminder_logs;
DELETE FROM medicines;

DROP POLICY IF EXISTS "Anyone can read medicines" ON medicines;
DROP POLICY IF EXISTS "Anyone can insert medicines" ON medicines;
DROP POLICY IF EXISTS "Anyone can update medicines" ON medicines;
DROP POLICY IF EXISTS "Anyone can delete medicines" ON medicines;

DROP POLICY IF EXISTS "Anyone can read reminder_logs" ON reminder_logs;
DROP POLICY IF EXISTS "Anyone can insert reminder_logs" ON reminder_logs;
DROP POLICY IF EXISTS "Anyone can update reminder_logs" ON reminder_logs;
DROP POLICY IF EXISTS "Anyone can delete reminder_logs" ON reminder_logs;

CREATE POLICY "Users can view own medicines"
  ON medicines FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own medicines"
  ON medicines FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own medicines"
  ON medicines FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own medicines"
  ON medicines FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own reminder_logs"
  ON reminder_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM medicines
      WHERE medicines.id = reminder_logs.medicine_id
      AND medicines.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own reminder_logs"
  ON reminder_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM medicines
      WHERE medicines.id = reminder_logs.medicine_id
      AND medicines.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own reminder_logs"
  ON reminder_logs FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM medicines
      WHERE medicines.id = reminder_logs.medicine_id
      AND medicines.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM medicines
      WHERE medicines.id = reminder_logs.medicine_id
      AND medicines.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own reminder_logs"
  ON reminder_logs FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM medicines
      WHERE medicines.id = reminder_logs.medicine_id
      AND medicines.user_id = auth.uid()
    )
  );
