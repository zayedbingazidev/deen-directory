-- ============================================================
-- Migration 006: Unified contact fields across all content tables
-- ============================================================

-- Add twitter to mosques (already has phone, email, website, facebook, youtube)
ALTER TABLE mosques ADD COLUMN IF NOT EXISTS twitter TEXT;

-- Add youtube + twitter to institutes (already has phone, email, website, facebook)
ALTER TABLE institutes ADD COLUMN IF NOT EXISTS youtube TEXT;
ALTER TABLE institutes ADD COLUMN IF NOT EXISTS twitter TEXT;

-- Add phone, email, twitter to speakers (already has website, facebook, youtube)
ALTER TABLE speakers ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE speakers ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE speakers ADD COLUMN IF NOT EXISTS twitter TEXT;
