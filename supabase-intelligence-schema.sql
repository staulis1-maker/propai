-- ============================================================
-- PropAI — Property Intelligence Migration
-- Run in Supabase > SQL Editor
-- Adds property_intelligence JSONB for Alma strategic analysis
-- ============================================================

ALTER TABLE generated_listings
  ADD COLUMN IF NOT EXISTS property_intelligence JSONB DEFAULT NULL;

-- Index for filtering listings that have intelligence generated
CREATE INDEX IF NOT EXISTS idx_listings_has_intelligence
  ON generated_listings ((property_intelligence IS NOT NULL));

-- ============================================================
-- Structure of property_intelligence JSONB:
-- {
--   "generatedAt": "ISO string",
--   "insights": [
--     { "id": "...", "type": "strength|opportunity|warning|competitive",
--       "message": "...", "priority": "high|medium|low" }
--   ],
--   "recommendations": [
--     { "id": "...", "action": "...", "reason": "...", "impact": "high|medium|low" }
--   ],
--   "buyerProfile":   "...",
--   "priceAnalysis":  "...",
--   "marketingAngle": "..."
-- }
-- ============================================================
