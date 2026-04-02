-- Fix RLS Policies for Appointments Table
--
-- Overview:
-- Updates RLS policies to properly handle public access for inserts and reads,
-- while restricting updates and deletes to authenticated users only.
--
-- Changes:
-- 1. Drop overly permissive policies
-- 2. Create new restrictive policies that allow:
--    - Anyone to insert appointments
--    - Anyone to view all appointments (for status checks)
--    - Only authenticated users to update/delete

-- Drop existing policies
DROP POLICY IF EXISTS "Users can check their appointment status" ON appointments;
DROP POLICY IF EXISTS "Authenticated users can update appointments" ON appointments;
DROP POLICY IF EXISTS "Authenticated users can delete appointments" ON appointments;
DROP POLICY IF EXISTS "Anyone can create appointments" ON appointments;

-- Recreate policies with proper restrictions

-- Allow anyone (unauthenticated or authenticated) to insert appointments
CREATE POLICY "anyone_can_insert_appointments"
  ON appointments
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Allow anyone to select/view appointments (needed for status checks)
CREATE POLICY "anyone_can_view_appointments"
  ON appointments
  FOR SELECT
  TO public
  USING (true);

-- Allow only authenticated users to update appointments
CREATE POLICY "authenticated_can_update_appointments"
  ON appointments
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow only authenticated users to delete appointments
CREATE POLICY "authenticated_can_delete_appointments"
  ON appointments
  FOR DELETE
  TO authenticated
  USING (true);
