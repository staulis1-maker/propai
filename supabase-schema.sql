-- ============================================================
-- PropAI — Schema SQL
-- Ejecutar en Supabase > SQL Editor
-- ============================================================

-- Tabla de fichas generadas
CREATE TABLE IF NOT EXISTS generated_listings (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Datos del formulario
  property_type             TEXT NOT NULL,
  operation                 TEXT NOT NULL DEFAULT 'venta',
  commune                   TEXT NOT NULL,
  address                   TEXT NOT NULL,
  price                     NUMERIC NOT NULL,
  currency                  TEXT NOT NULL DEFAULT 'UF',
  square_meters             NUMERIC NOT NULL,
  bedrooms                  INTEGER NOT NULL DEFAULT 0,
  bathrooms                 INTEGER NOT NULL DEFAULT 0,
  parking                   INTEGER NOT NULL DEFAULT 0,
  amenities                 TEXT[] NOT NULL DEFAULT '{}',
  basic_description         TEXT NOT NULL DEFAULT '',

  -- Contenido generado por IA
  generated_title           TEXT NOT NULL,
  generated_description     TEXT NOT NULL,
  generated_short_desc      TEXT NOT NULL,
  generated_social_copy     TEXT NOT NULL,
  generated_highlights      TEXT[] NOT NULL DEFAULT '{}',

  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE generated_listings ENABLE ROW LEVEL SECURITY;

-- Cada usuario solo puede ver, insertar y eliminar sus propias fichas
CREATE POLICY "user_select_own" ON generated_listings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "user_insert_own" ON generated_listings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_delete_own" ON generated_listings
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- Indices para performance
-- ============================================================
CREATE INDEX idx_listings_user_id     ON generated_listings(user_id);
CREATE INDEX idx_listings_created_at  ON generated_listings(created_at DESC);
CREATE INDEX idx_listings_user_date   ON generated_listings(user_id, created_at DESC);
