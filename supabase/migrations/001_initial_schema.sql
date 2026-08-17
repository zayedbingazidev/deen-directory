-- ============================================================
-- DEEN DIRECTORY BANGLADESH — Initial Database Schema
-- Migration: 001_initial_schema.sql
--
-- This migration creates the complete database schema for the
-- Deen Directory platform. It is designed for scalability —
-- country/region fields allow future expansion beyond Bangladesh.
--
-- Table creation order respects foreign key dependencies.
-- ============================================================

-- Enable useful PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";        -- UUID generation
CREATE EXTENSION IF NOT EXISTS "pg_trgm";          -- Trigram search (fuzzy matching)
CREATE EXTENSION IF NOT EXISTS "unaccent";         -- Accent-insensitive search

-- ============================================================
-- ENUMS
-- Using enums for constrained value sets keeps data clean
-- and avoids invalid states.
-- ============================================================

-- Content publication lifecycle
CREATE TYPE content_status AS ENUM (
  'draft',          -- Being edited, not visible to public
  'pending_review', -- Submitted and awaiting admin approval
  'published',      -- Live and visible to all users
  'archived'        -- Hidden but not deleted (can be restored)
);

-- User permission tiers (highest → lowest)
CREATE TYPE user_role AS ENUM (
  'super_admin',  -- Full system control
  'admin',        -- Can add/edit/delete all content
  'editor',       -- Can edit existing content only
  'contributor'   -- Can suggest content; all submissions go through review
);

-- Types of Islamic educational institutions
CREATE TYPE institute_type AS ENUM (
  'madrasah',       -- Traditional Islamic school
  'university',     -- University-level Islamic institution
  'hifz_center',    -- Quran memorization school
  'language_school',-- Arabic/Islamic language courses
  'online',         -- Online-only platform
  'other'
);

-- Tracks what kind of entity an activity log or photo belongs to
CREATE TYPE entity_type AS ENUM (
  'mosque',
  'institute',
  'speaker',
  'class',
  'event',
  'user',
  'submission'
);

-- Actions recorded in the activity log
CREATE TYPE log_action AS ENUM (
  'created',
  'updated',
  'deleted',
  'published',
  'archived',
  'approved',
  'rejected',
  'imported',
  'role_assigned',
  'role_removed',
  'login',
  'logout'
);

-- Submission review outcomes
CREATE TYPE submission_status AS ENUM (
  'pending',
  'approved',
  'rejected',
  'needs_revision'
);

-- ============================================================
-- LOCATION TABLES
-- Bangladesh administrative hierarchy:
-- Division → District → Area (Upazila/Thana)
-- ============================================================

CREATE TABLE divisions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,               -- English: "Dhaka"
  name_bn     TEXT NOT NULL,                       -- Bengali: "ঢাকা"
  slug        TEXT NOT NULL UNIQUE,                -- URL-safe: "dhaka"
  country     TEXT NOT NULL DEFAULT 'bangladesh',  -- Future-proofing for multi-country
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE districts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  division_id UUID NOT NULL REFERENCES divisions(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  name_bn     TEXT NOT NULL,
  slug        TEXT NOT NULL,                       -- Unique within a division
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(division_id, slug)
);

CREATE TABLE areas (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  district_id UUID NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  name_bn     TEXT NOT NULL,
  slug        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(district_id, slug)
);

-- ============================================================
-- USER PROFILES & ROLES
-- Supabase manages auth.users — we extend it with a profiles
-- table linked via foreign key to auth.users.id.
-- ============================================================

-- Stores public-facing profile data for each authenticated user.
-- Created automatically when a new user signs up (via trigger below).
CREATE TABLE profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email        TEXT,                              -- Denormalised from auth.users for easy querying
  full_name    TEXT,
  avatar_url   TEXT,
  phone        TEXT,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,     -- Soft-disable accounts without deleting
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Assigns roles to users. A user can have multiple roles.
CREATE TABLE user_roles (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role        user_role NOT NULL,
  assigned_by UUID REFERENCES profiles(id),       -- Who granted this role
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, role)                            -- Prevent duplicate role assignments
);

-- ============================================================
-- MOSQUE TABLE
-- Core entity. Prayer times and jummah times are stored in
-- separate tables to avoid sparse columns and support
-- multiple jummah slots.
-- ============================================================

CREATE TABLE mosques (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- Names in three scripts for multilingual search
  name            TEXT NOT NULL,
  name_ar         TEXT,              -- Arabic name
  name_bn         TEXT,              -- Bengali name

  slug            TEXT NOT NULL UNIQUE,  -- URL: /mosques/dhaka/mirpur/baitul-aman

  description     TEXT,
  established_year INTEGER,

  -- Location
  division_id     UUID REFERENCES divisions(id),
  district_id     UUID REFERENCES districts(id),
  area_id         UUID REFERENCES areas(id),
  address         TEXT,
  latitude        DECIMAL(10, 8),    -- Decimal degrees, 8dp ≈ 1.1mm precision
  longitude       DECIMAL(11, 8),

  -- Contact
  phone           TEXT,
  email           TEXT,
  website         TEXT,
  facebook        TEXT,
  youtube         TEXT,
  social_links    JSONB DEFAULT '{}', -- Flexible storage for future social platforms

  -- Cover photo stored in Supabase Storage
  cover_image_url TEXT,

  -- Status & ownership
  status          content_status NOT NULL DEFAULT 'draft',
  created_by      UUID REFERENCES profiles(id),
  updated_by      UUID REFERENCES profiles(id),

  -- Full-text search vector (updated via trigger)
  -- Combines English, Bengali, and Arabic names + address for search
  search_vector   TSVECTOR,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prayer times for a mosque. Stored as TEXT (e.g. "05:30 AM")
-- to accommodate Adhan vs Iqama times and seasonal variations.
CREATE TABLE mosque_prayer_times (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mosque_id  UUID NOT NULL REFERENCES mosques(id) ON DELETE CASCADE,
  fajr       TEXT,
  fajr_iqama TEXT,
  dhuhr      TEXT,
  dhuhr_iqama TEXT,
  asr        TEXT,
  asr_iqama  TEXT,
  maghrib    TEXT,
  maghrib_iqama TEXT,
  isha       TEXT,
  isha_iqama TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(mosque_id)  -- One prayer times record per mosque
);

-- Jummah slots. Most mosques have one, some have two or three.
CREATE TABLE mosque_jummah_times (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mosque_id UUID NOT NULL REFERENCES mosques(id) ON DELETE CASCADE,
  slot      INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 3),  -- 1st, 2nd, 3rd jummah
  time      TEXT NOT NULL,         -- e.g. "1:00 PM"
  khateeb   TEXT,                  -- Speaker name
  language  TEXT DEFAULT 'Bengali',
  notes     TEXT,
  UNIQUE(mosque_id, slot)
);

-- ============================================================
-- INSTITUTE TABLE
-- ============================================================

CREATE TABLE institutes (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  name_bn         TEXT,
  slug            TEXT NOT NULL UNIQUE,
  description     TEXT,
  institute_type  institute_type NOT NULL DEFAULT 'other',
  established_year INTEGER,

  -- Location
  division_id     UUID REFERENCES divisions(id),
  district_id     UUID REFERENCES districts(id),
  area_id         UUID REFERENCES areas(id),
  address         TEXT,
  latitude        DECIMAL(10, 8),
  longitude       DECIMAL(11, 8),

  -- Contact
  phone           TEXT,
  email           TEXT,
  website         TEXT,
  facebook        TEXT,
  social_links    JSONB DEFAULT '{}',

  cover_image_url TEXT,
  status          content_status NOT NULL DEFAULT 'draft',
  created_by      UUID REFERENCES profiles(id),
  updated_by      UUID REFERENCES profiles(id),
  search_vector   TSVECTOR,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Programs/courses offered by an institute
CREATE TABLE institute_programs (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institute_id UUID NOT NULL REFERENCES institutes(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  description  TEXT,
  duration     TEXT,      -- "4 years", "6 months"
  language     TEXT,
  is_active    BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SPEAKER TABLE
-- ============================================================

CREATE TABLE speakers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  name_bn         TEXT,
  name_ar         TEXT,
  slug            TEXT NOT NULL UNIQUE,
  bio             TEXT,
  photo_url       TEXT,

  -- Expertise areas stored as an array for easy filtering
  expertise       TEXT[] DEFAULT '{}',

  -- Can be associated with multiple organisations
  organisations   TEXT[] DEFAULT '{}',

  -- Contact/discovery
  website         TEXT,
  facebook        TEXT,
  youtube         TEXT,
  social_links    JSONB DEFAULT '{}',

  status          content_status NOT NULL DEFAULT 'draft',
  created_by      UUID REFERENCES profiles(id),
  updated_by      UUID REFERENCES profiles(id),
  search_vector   TSVECTOR,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Links speakers to mosques where they regularly give khutbah
CREATE TABLE speaker_mosques (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  speaker_id UUID NOT NULL REFERENCES speakers(id) ON DELETE CASCADE,
  mosque_id  UUID NOT NULL REFERENCES mosques(id) ON DELETE CASCADE,
  role       TEXT DEFAULT 'Khateeb',   -- "Imam", "Khateeb", "Guest Speaker"
  is_primary BOOLEAN DEFAULT FALSE,
  UNIQUE(speaker_id, mosque_id)
);

-- ============================================================
-- CLASSES TABLE
-- Classes can be held at a mosque or institute.
-- At least one of mosque_id or institute_id should be set.
-- ============================================================

CREATE TABLE classes (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mosque_id    UUID REFERENCES mosques(id) ON DELETE CASCADE,
  institute_id UUID REFERENCES institutes(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  description  TEXT,
  teacher      TEXT,
  teacher_id   UUID REFERENCES speakers(id),     -- Optional link to a speaker profile
  schedule     TEXT,                              -- "Every Saturday 10:00 AM"
  language     TEXT DEFAULT 'Bengali',
  is_online    BOOLEAN DEFAULT FALSE,
  meeting_link TEXT,
  status       content_status NOT NULL DEFAULT 'draft',
  created_by   UUID REFERENCES profiles(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Ensure the class is attached to at least one venue
  CONSTRAINT class_has_venue CHECK (mosque_id IS NOT NULL OR institute_id IS NOT NULL)
);

-- ============================================================
-- EVENTS TABLE
-- Events can be hosted at mosques, institutes, or external venues.
-- ============================================================

CREATE TABLE events (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mosque_id    UUID REFERENCES mosques(id) ON DELETE SET NULL,
  institute_id UUID REFERENCES institutes(id) ON DELETE SET NULL,
  name         TEXT NOT NULL,
  description  TEXT,
  event_type   TEXT,     -- "lecture", "seminar", "conference", "ramadan_program"
  start_date   TIMESTAMPTZ,
  end_date     TIMESTAMPTZ,
  venue_name   TEXT,      -- Free-text venue when not a mosque/institute
  address      TEXT,
  is_online    BOOLEAN DEFAULT FALSE,
  meeting_link TEXT,
  cover_image_url TEXT,
  status       content_status NOT NULL DEFAULT 'draft',
  created_by   UUID REFERENCES profiles(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Speakers appearing at an event
CREATE TABLE event_speakers (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id   UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  speaker_id UUID REFERENCES speakers(id) ON DELETE SET NULL,
  name       TEXT,         -- Fallback if speaker has no profile yet
  topic      TEXT,
  UNIQUE(event_id, speaker_id)
);

-- ============================================================
-- PHOTOS TABLE
-- A single table for all media, polymorphic via entity_type + entity_id.
-- This avoids maintaining separate photo tables for each entity.
-- ============================================================

CREATE TABLE photos (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type entity_type NOT NULL,
  entity_id   UUID NOT NULL,
  url         TEXT NOT NULL,       -- Supabase Storage public URL
  storage_path TEXT NOT NULL,      -- Internal storage path for deletion
  caption     TEXT,
  sort_order  INTEGER DEFAULT 0,   -- Controls display order in gallery
  uploaded_by UUID REFERENCES profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SUBMISSIONS TABLE
-- Contributors submit changes which admins approve or reject.
-- The proposed_data column stores the full proposed record as JSON.
-- ============================================================

CREATE TABLE submissions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submitted_by    UUID NOT NULL REFERENCES profiles(id),

  entity_type     entity_type NOT NULL,
  entity_id       UUID,             -- NULL when submitting a brand new record
  action          TEXT NOT NULL,    -- "create" | "update"

  -- The full proposed data as JSON — flexible for any entity type
  proposed_data   JSONB NOT NULL,

  -- Review
  status          submission_status NOT NULL DEFAULT 'pending',
  reviewed_by     UUID REFERENCES profiles(id),
  reviewed_at     TIMESTAMPTZ,
  reviewer_notes  TEXT,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ACTIVITY LOGS TABLE
-- Immutable audit trail. Never update or delete rows here.
-- Used for the admin activity log view.
-- ============================================================

CREATE TABLE activity_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,  -- NULL if user deleted
  action      log_action NOT NULL,
  entity_type entity_type,
  entity_id   UUID,
  entity_name TEXT,      -- Snapshot of name at time of action (survives deletion)
  metadata    JSONB DEFAULT '{}',  -- Extra context (e.g. changed fields)
  ip_address  INET,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- Created for columns frequently used in WHERE, JOIN, and ORDER BY.
-- ============================================================

-- Location lookups
CREATE INDEX idx_mosques_division ON mosques(division_id);
CREATE INDEX idx_mosques_district ON mosques(district_id);
CREATE INDEX idx_mosques_area ON mosques(area_id);
CREATE INDEX idx_mosques_status ON mosques(status);
CREATE INDEX idx_mosques_slug ON mosques(slug);

CREATE INDEX idx_institutes_division ON institutes(division_id);
CREATE INDEX idx_institutes_district ON institutes(district_id);
CREATE INDEX idx_institutes_status ON institutes(status);
CREATE INDEX idx_institutes_slug ON institutes(slug);

CREATE INDEX idx_speakers_status ON speakers(status);
CREATE INDEX idx_speakers_slug ON speakers(slug);
-- GIN index for array search on expertise
CREATE INDEX idx_speakers_expertise ON speakers USING GIN(expertise);

CREATE INDEX idx_classes_mosque ON classes(mosque_id);
CREATE INDEX idx_classes_institute ON classes(institute_id);
CREATE INDEX idx_classes_status ON classes(status);

CREATE INDEX idx_events_mosque ON events(mosque_id);
CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_events_status ON events(status);

CREATE INDEX idx_photos_entity ON photos(entity_type, entity_id);

CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_submissions_submitted_by ON submissions(submitted_by);

CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);

CREATE INDEX idx_districts_division ON districts(division_id);
CREATE INDEX idx_areas_district ON areas(district_id);

-- Full-text search indexes (GIN for speed, TSVECTOR type)
CREATE INDEX idx_mosques_search ON mosques USING GIN(search_vector);
CREATE INDEX idx_institutes_search ON institutes USING GIN(search_vector);
CREATE INDEX idx_speakers_search ON speakers USING GIN(search_vector);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Automatically update the updated_at timestamp on any row change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER mosques_updated_at
  BEFORE UPDATE ON mosques
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER institutes_updated_at
  BEFORE UPDATE ON institutes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER speakers_updated_at
  BEFORE UPDATE ON speakers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER classes_updated_at
  BEFORE UPDATE ON classes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Build the search vector from English + Bengali names and address.
-- We weight name highest (A), address lower (C).
CREATE OR REPLACE FUNCTION update_mosque_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector =
    setweight(to_tsvector('simple', COALESCE(NEW.name, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(NEW.name_bn, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(NEW.name_ar, '')), 'B') ||
    setweight(to_tsvector('simple', COALESCE(NEW.address, '')), 'C') ||
    setweight(to_tsvector('simple', COALESCE(NEW.description, '')), 'D');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER mosques_search_vector
  BEFORE INSERT OR UPDATE OF name, name_bn, name_ar, address, description
  ON mosques
  FOR EACH ROW EXECUTE FUNCTION update_mosque_search_vector();

CREATE OR REPLACE FUNCTION update_institute_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector =
    setweight(to_tsvector('simple', COALESCE(NEW.name, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(NEW.name_bn, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(NEW.address, '')), 'C') ||
    setweight(to_tsvector('simple', COALESCE(NEW.description, '')), 'D');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER institutes_search_vector
  BEFORE INSERT OR UPDATE OF name, name_bn, address, description
  ON institutes
  FOR EACH ROW EXECUTE FUNCTION update_institute_search_vector();

CREATE OR REPLACE FUNCTION update_speaker_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector =
    setweight(to_tsvector('simple', COALESCE(NEW.name, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(NEW.name_bn, '')), 'A') ||
    setweight(to_tsvector('simple', COALESCE(NEW.name_ar, '')), 'B') ||
    setweight(to_tsvector('simple', COALESCE(NEW.bio, '')), 'D');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER speakers_search_vector
  BEFORE INSERT OR UPDATE OF name, name_bn, name_ar, bio
  ON speakers
  FOR EACH ROW EXECUTE FUNCTION update_speaker_search_vector();

-- Auto-create a profile row whenever a new user signs up through Supabase Auth.
-- This keeps user data in sync without manual intervention.
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
