-- ============================================================
-- PropAI — Social Content Migration
-- Run in Supabase > SQL Editor
-- Adds generated_social JSONB column for platform-specific copy
-- ============================================================

-- Add the social content column (nullable for backwards compat)
ALTER TABLE generated_listings
  ADD COLUMN IF NOT EXISTS generated_social JSONB DEFAULT NULL;

-- Add missing columns from original schema that services.ts references
ALTER TABLE generated_listings
  ADD COLUMN IF NOT EXISTS generated_portal_copy TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS generated_ideal_for   TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS generated_cta         TEXT NOT NULL DEFAULT '';

-- Index on generated_social for future queries (e.g. filter listings that have social content)
CREATE INDEX IF NOT EXISTS idx_listings_has_social
  ON generated_listings ((generated_social IS NOT NULL));

-- ============================================================
-- Structure of generated_social JSONB:
-- {
--   "instagram":    "...",
--   "facebook":     "...",
--   "linkedin":     "...",
--   "whatsapp":     "...",
--   "adCopy":       "...",
--   "emailSubject": "...",
--   "emailBody":    "..."
-- }
-- ============================================================
