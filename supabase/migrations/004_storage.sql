-- ============================================================
-- DEEN DIRECTORY — Supabase Storage Configuration
-- Migration: 004_storage.sql
--
-- Creates storage buckets for all media types.
-- Storage RLS policies control who can upload/delete.
-- ============================================================

-- Create storage buckets
-- Public buckets: files are served without authentication
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'mosque-images',
    'mosque-images',
    true,
    5242880,  -- 5MB limit per file
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'institute-images',
    'institute-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'speaker-images',
    'speaker-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'event-images',
    'event-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  );

-- ============================================================
-- STORAGE RLS POLICIES
-- ============================================================

-- Anyone can read (view) files in public buckets
CREATE POLICY "Public read mosque images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'mosque-images');

CREATE POLICY "Public read institute images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'institute-images');

CREATE POLICY "Public read speaker images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'speaker-images');

CREATE POLICY "Public read event images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-images');

-- Only editors and above can upload files
CREATE POLICY "Editors can upload mosque images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'mosque-images' AND can_edit_content());

CREATE POLICY "Editors can upload institute images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'institute-images' AND can_edit_content());

CREATE POLICY "Editors can upload speaker images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'speaker-images' AND can_edit_content());

CREATE POLICY "Editors can upload event images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'event-images' AND can_edit_content());

-- Only admins can delete files
CREATE POLICY "Admins can delete mosque images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'mosque-images' AND is_admin());

CREATE POLICY "Admins can delete institute images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'institute-images' AND is_admin());

CREATE POLICY "Admins can delete speaker images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'speaker-images' AND is_admin());

CREATE POLICY "Admins can delete event images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'event-images' AND is_admin());
