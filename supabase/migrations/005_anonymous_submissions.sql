-- ============================================================
-- Migration 005: Anonymous submissions + role bootstrap
-- ============================================================

-- Allow anonymous (no-account) submissions by making submitted_by nullable
-- and adding name/email columns to capture submitter identity.
ALTER TABLE submissions
  ALTER COLUMN submitted_by DROP NOT NULL;

ALTER TABLE submissions
  ADD COLUMN IF NOT EXISTS submitter_name  TEXT,
  ADD COLUMN IF NOT EXISTS submitter_email TEXT;

-- Drop old policy that blocked unauthenticated inserts
DROP POLICY IF EXISTS submissions_authenticated_insert ON submissions;

-- New policy: anyone (logged in or not) can submit
CREATE POLICY submissions_anon_insert ON submissions
  FOR INSERT WITH CHECK (true);

-- Update the read policy to handle NULL submitted_by
DROP POLICY IF EXISTS submissions_self_read ON submissions;

CREATE POLICY submissions_self_read ON submissions
  FOR SELECT USING (
    is_admin()
    OR (auth.uid() IS NOT NULL AND submitted_by = auth.uid())
  );

-- ============================================================
-- HOW TO SET YOUR FIRST SUPER ADMIN (run in Supabase SQL editor)
-- ============================================================
-- Replace the email below with your admin account's email, then
-- run these two statements in the Supabase dashboard → SQL Editor.
--
-- Step 1 — find the user id:
--   SELECT id FROM auth.users WHERE email = 'your@email.com';
--
-- Step 2 — assign super_admin role (replace <user-id> with result above):
--   INSERT INTO user_roles (user_id, role)
--   VALUES ('<user-id>', 'super_admin')
--   ON CONFLICT (user_id, role) DO NOTHING;
--
-- After this, log in and go to /admin/users to manage all other users.
-- ============================================================
