-- ============================================================
-- PropAI — Migración v2
-- Ejecutar en Supabase > SQL Editor
-- Agrega nuevas columnas de contenido generado
-- ============================================================

ALTER TABLE generated_listings
  ADD COLUMN IF NOT EXISTS generated_portal_copy TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS generated_ideal_for   TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS generated_cta         TEXT NOT NULL DEFAULT '';
