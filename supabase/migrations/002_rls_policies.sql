-- ============================================================
-- DEEN DIRECTORY — Row Level Security (RLS) Policies
-- Migration: 002_rls_policies.sql
--
-- RLS ensures that database access is controlled at the row
-- level regardless of which client is querying. Every table
-- used by the application has RLS enabled.
--
-- Policy naming convention: <table>_<role>_<action>
-- ============================================================

-- Helper function: returns the current user's role(s) as an array.
-- Called in policy conditions — Supabase inlines this at query time.
CREATE OR REPLACE FUNCTION get_user_roles()
RETURNS user_role[] AS $$
  SELECT ARRAY_AGG(role) FROM user_roles WHERE user_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: returns TRUE if the current user has a specific role.
CREATE OR REPLACE FUNCTION has_role(check_role user_role)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid() AND role = check_role
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: returns TRUE if the current user is an admin or super_admin.
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: returns TRUE if the current user is a super_admin.
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT has_role('super_admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: returns TRUE if the current user can edit content
-- (admins and editors can edit; contributors can only submit).
CREATE OR REPLACE FUNCTION can_edit_content()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin', 'editor')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE mosques ENABLE ROW LEVEL SECURITY;
ALTER TABLE mosque_prayer_times ENABLE ROW LEVEL SECURITY;
ALTER TABLE mosque_jummah_times ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutes ENABLE ROW LEVEL SECURITY;
ALTER TABLE institute_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE speakers ENABLE ROW LEVEL SECURITY;
ALTER TABLE speaker_mosques ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_speakers ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PROFILES POLICIES
-- ============================================================

-- Anyone can read public profiles (needed for "added by" attribution)
CREATE POLICY profiles_public_read ON profiles
  FOR SELECT USING (true);

-- Users can update their own profile
CREATE POLICY profiles_self_update ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Super admins can manage all profiles
CREATE POLICY profiles_admin_all ON profiles
  FOR ALL USING (is_super_admin());

-- ============================================================
-- USER ROLES POLICIES
-- ============================================================

-- Users can see their own roles
CREATE POLICY user_roles_self_read ON user_roles
  FOR SELECT USING (user_id = auth.uid());

-- Admins can see all user roles
CREATE POLICY user_roles_admin_read ON user_roles
  FOR SELECT USING (is_admin());

-- Only super admins can assign/remove roles
CREATE POLICY user_roles_super_admin_all ON user_roles
  FOR ALL USING (is_super_admin());

-- ============================================================
-- LOCATION TABLES POLICIES (divisions, districts, areas)
-- Read-only for everyone. Only super admins can modify.
-- ============================================================

CREATE POLICY divisions_public_read ON divisions FOR SELECT USING (true);
CREATE POLICY divisions_super_admin_all ON divisions FOR ALL USING (is_super_admin());

CREATE POLICY districts_public_read ON districts FOR SELECT USING (true);
CREATE POLICY districts_super_admin_all ON districts FOR ALL USING (is_super_admin());

CREATE POLICY areas_public_read ON areas FOR SELECT USING (true);
CREATE POLICY areas_super_admin_all ON areas FOR ALL USING (is_super_admin());

-- ============================================================
-- MOSQUES POLICIES
-- Published mosques are visible to everyone.
-- Drafts/pending are only visible to admins and the creator.
-- ============================================================

-- Public can read published mosques
CREATE POLICY mosques_public_read ON mosques
  FOR SELECT
  USING (status = 'published' OR is_admin() OR auth.uid() = created_by);

-- Admins and editors can insert
CREATE POLICY mosques_editor_insert ON mosques
  FOR INSERT
  WITH CHECK (can_edit_content());

-- Admins and editors can update
CREATE POLICY mosques_editor_update ON mosques
  FOR UPDATE
  USING (can_edit_content());

-- Only admins can delete
CREATE POLICY mosques_admin_delete ON mosques
  FOR DELETE
  USING (is_admin());

-- Same policies for related mosque tables
CREATE POLICY prayer_times_public_read ON mosque_prayer_times
  FOR SELECT USING (true);

CREATE POLICY prayer_times_editor_write ON mosque_prayer_times
  FOR ALL USING (can_edit_content());

CREATE POLICY jummah_times_public_read ON mosque_jummah_times
  FOR SELECT USING (true);

CREATE POLICY jummah_times_editor_write ON mosque_jummah_times
  FOR ALL USING (can_edit_content());

-- ============================================================
-- INSTITUTES POLICIES
-- ============================================================

CREATE POLICY institutes_public_read ON institutes
  FOR SELECT
  USING (status = 'published' OR is_admin() OR auth.uid() = created_by);

CREATE POLICY institutes_editor_insert ON institutes
  FOR INSERT WITH CHECK (can_edit_content());

CREATE POLICY institutes_editor_update ON institutes
  FOR UPDATE USING (can_edit_content());

CREATE POLICY institutes_admin_delete ON institutes
  FOR DELETE USING (is_admin());

CREATE POLICY programs_public_read ON institute_programs
  FOR SELECT USING (true);

CREATE POLICY programs_editor_write ON institute_programs
  FOR ALL USING (can_edit_content());

-- ============================================================
-- SPEAKERS POLICIES
-- ============================================================

CREATE POLICY speakers_public_read ON speakers
  FOR SELECT
  USING (status = 'published' OR is_admin() OR auth.uid() = created_by);

CREATE POLICY speakers_editor_insert ON speakers
  FOR INSERT WITH CHECK (can_edit_content());

CREATE POLICY speakers_editor_update ON speakers
  FOR UPDATE USING (can_edit_content());

CREATE POLICY speakers_admin_delete ON speakers
  FOR DELETE USING (is_admin());

CREATE POLICY speaker_mosques_public_read ON speaker_mosques
  FOR SELECT USING (true);

CREATE POLICY speaker_mosques_editor_write ON speaker_mosques
  FOR ALL USING (can_edit_content());

-- ============================================================
-- CLASSES POLICIES
-- ============================================================

CREATE POLICY classes_public_read ON classes
  FOR SELECT
  USING (status = 'published' OR is_admin() OR auth.uid() = created_by);

CREATE POLICY classes_editor_insert ON classes
  FOR INSERT WITH CHECK (can_edit_content());

CREATE POLICY classes_editor_update ON classes
  FOR UPDATE USING (can_edit_content());

CREATE POLICY classes_admin_delete ON classes
  FOR DELETE USING (is_admin());

-- ============================================================
-- EVENTS POLICIES
-- ============================================================

CREATE POLICY events_public_read ON events
  FOR SELECT
  USING (status = 'published' OR is_admin() OR auth.uid() = created_by);

CREATE POLICY events_editor_insert ON events
  FOR INSERT WITH CHECK (can_edit_content());

CREATE POLICY events_editor_update ON events
  FOR UPDATE USING (can_edit_content());

CREATE POLICY events_admin_delete ON events
  FOR DELETE USING (is_admin());

CREATE POLICY event_speakers_public_read ON event_speakers
  FOR SELECT USING (true);

CREATE POLICY event_speakers_editor_write ON event_speakers
  FOR ALL USING (can_edit_content());

-- ============================================================
-- PHOTOS POLICIES
-- ============================================================

-- Photos for published entities are public
CREATE POLICY photos_public_read ON photos
  FOR SELECT USING (true);

-- Editors and above can upload
CREATE POLICY photos_editor_insert ON photos
  FOR INSERT WITH CHECK (can_edit_content());

-- Only admins can delete photos
CREATE POLICY photos_admin_delete ON photos
  FOR DELETE USING (is_admin());

-- ============================================================
-- SUBMISSIONS POLICIES
-- ============================================================

-- Users can see their own submissions
CREATE POLICY submissions_self_read ON submissions
  FOR SELECT USING (submitted_by = auth.uid() OR is_admin());

-- Any authenticated user can submit
CREATE POLICY submissions_authenticated_insert ON submissions
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Only admins can update submission status (approve/reject)
CREATE POLICY submissions_admin_update ON submissions
  FOR UPDATE USING (is_admin());

-- Only super admins can delete submissions
CREATE POLICY submissions_super_admin_delete ON submissions
  FOR DELETE USING (is_super_admin());

-- ============================================================
-- ACTIVITY LOGS POLICIES
-- ============================================================

-- Only admins can read activity logs
CREATE POLICY activity_logs_admin_read ON activity_logs
  FOR SELECT USING (is_admin());

-- Logs are inserted by the application via service role key (bypasses RLS)
-- so no INSERT policy is needed for regular users.
-- This is intentional — activity logging happens server-side only.
