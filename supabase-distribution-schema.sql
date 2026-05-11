-- ═══════════════════════════════════════════════════════════════
-- LISTING DISTRIBUTION + MULTIPORTAL MANAGEMENT SCHEMA
-- Run in Supabase SQL editor after base schema
-- ═══════════════════════════════════════════════════════════════

-- ─── 1. listing_publications (operational state, 1:1 with generated_listings) ───
CREATE TABLE IF NOT EXISTS listing_publications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id      UUID NOT NULL UNIQUE REFERENCES generated_listings(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id    UUID REFERENCES workspaces(id) ON DELETE SET NULL,
  status          TEXT NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft','ready','published','archived','hidden')),
  assigned_agent  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  optimization_score INTEGER DEFAULT NULL,          -- 0-100, null = not yet analyzed
  notes           TEXT,
  last_edited_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE listing_publications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pub_owner_all" ON listing_publications
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "pub_workspace_member_read" ON listing_publications
  FOR SELECT USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members
      WHERE user_id = auth.uid() AND status = 'active'
    )
  );

-- ─── 2. distribution_channels (config table, seeded by system) ───────────────
CREATE TABLE IF NOT EXISTS distribution_channels (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT NOT NULL UNIQUE,               -- portal_inmobiliario | yapo | toctoc | etc.
  name         TEXT NOT NULL,
  description  TEXT,
  channel_type TEXT NOT NULL DEFAULT 'portal'      -- portal | social | email | website | api
                 CHECK (channel_type IN ('portal','social','email','website','api')),
  logo_url     TEXT,
  color        TEXT NOT NULL DEFAULT '#6b7280',
  is_active    BOOLEAN NOT NULL DEFAULT true,
  requires_api_key BOOLEAN NOT NULL DEFAULT false,
  format_notes TEXT,                               -- max chars, image reqs, etc.
  sort_order   INTEGER DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- No RLS — channels are global config
INSERT INTO distribution_channels (slug, name, description, channel_type, color, requires_api_key, format_notes, sort_order) VALUES
  ('portal_inmobiliario', 'Portal Inmobiliario', 'El portal líder en Chile', 'portal', '#e11d48', true, 'Máx. 2000 caracteres. Imágenes: JPG/PNG, mín. 800x600px', 1),
  ('yapo',                'Yapo',                'Clasificados online más populares', 'portal', '#ff6900', true, 'Máx. 1500 caracteres. Hasta 20 imágenes', 2),
  ('toctoc',              'TocToc',              'Portal de propiedades premium', 'portal', '#0052cc', true, 'Máx. 3000 caracteres. Imágenes: mín. 1024x768px', 3),
  ('mercadolibre',        'MercadoLibre',        'Marketplace de alta visibilidad', 'portal', '#ffe600', true, 'Máx. 4000 caracteres. Hasta 25 imágenes', 4),
  ('instagram',           'Instagram',           'Feed + Stories para propiedades', 'social', '#e1306c', false, 'Caption máx. 2200 chars. Stories: 1080x1920px', 5),
  ('facebook',            'Facebook',            'Página y Marketplace de Facebook', 'social', '#1877f2', false, 'Máx. 63206 chars. Imágenes: 1200x630px recomendado', 6),
  ('whatsapp_business',   'WhatsApp Business',   'Difusión directa a contactos', 'social', '#25d366', false, 'Mensaje máx. 1024 chars', 7),
  ('website',             'Sitio Web Propio',    'Publicación en tu web', 'website', '#6366f1', false, 'Sin límite de caracteres', 8),
  ('email_campaign',      'Email Campaign',      'Newsletter a base de datos', 'email', '#8b5cf6', false, 'Subject máx. 50 chars, HTML compatible', 9)
ON CONFLICT (slug) DO NOTHING;

-- ─── 3. listing_distributions (state per listing × channel) ──────────────────
CREATE TABLE IF NOT EXISTS listing_distributions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  publication_id  UUID NOT NULL REFERENCES listing_publications(id) ON DELETE CASCADE,
  channel_id      UUID NOT NULL REFERENCES distribution_channels(id),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status          TEXT NOT NULL DEFAULT 'none'
                    CHECK (status IN ('none','queued','publishing','published','failed','outdated','paused')),
  external_id     TEXT,                            -- ID on remote portal
  external_url    TEXT,                            -- live URL on remote portal
  last_synced_at  TIMESTAMPTZ,
  error_message   TEXT,
  views_count     INTEGER DEFAULT 0,
  clicks_count    INTEGER DEFAULT 0,
  leads_count     INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (publication_id, channel_id)
);

ALTER TABLE listing_distributions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "dist_owner_all" ON listing_distributions
  FOR ALL USING (auth.uid() = user_id);

-- ─── 4. listing_media ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS listing_media (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id   UUID NOT NULL REFERENCES generated_listings(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  media_type   TEXT NOT NULL DEFAULT 'image'
                 CHECK (media_type IN ('image','video','floorplan','360','document')),
  url          TEXT NOT NULL,
  storage_path TEXT,                               -- Supabase Storage path
  filename     TEXT,
  size_bytes   INTEGER,
  width        INTEGER,
  height       INTEGER,
  duration_sec INTEGER,                            -- for video
  alt_text     TEXT,
  is_cover     BOOLEAN NOT NULL DEFAULT false,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE listing_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "media_owner_all" ON listing_media
  FOR ALL USING (auth.uid() = user_id);

-- ─── 5. listing_metrics (scaffold — populated by portal webhooks in future) ──
CREATE TABLE IF NOT EXISTS listing_metrics (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  publication_id  UUID NOT NULL REFERENCES listing_publications(id) ON DELETE CASCADE,
  channel_id      UUID REFERENCES distribution_channels(id),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date            DATE NOT NULL,
  views           INTEGER DEFAULT 0,
  clicks          INTEGER DEFAULT 0,
  leads           INTEGER DEFAULT 0,
  saves           INTEGER DEFAULT 0,
  shares          INTEGER DEFAULT 0,
  avg_time_sec    INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (publication_id, channel_id, date)
);

ALTER TABLE listing_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "metrics_owner_all" ON listing_metrics
  FOR ALL USING (auth.uid() = user_id);

-- ─── 6. sync_logs (audit trail for every distribution attempt) ───────────────
CREATE TABLE IF NOT EXISTS sync_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  distribution_id UUID REFERENCES listing_distributions(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action          TEXT NOT NULL CHECK (action IN ('publish','update','unpublish','sync','check')),
  status          TEXT NOT NULL CHECK (status IN ('success','failed','pending')),
  request_payload JSONB,
  response_data   JSONB,
  error_message   TEXT,
  duration_ms     INTEGER,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE sync_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sync_logs_owner_read" ON sync_logs
  FOR ALL USING (auth.uid() = user_id);

-- ─── 7. Triggers ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_publication_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER pub_updated_at
  BEFORE UPDATE ON listing_publications
  FOR EACH ROW EXECUTE FUNCTION update_publication_updated_at();

CREATE TRIGGER dist_updated_at
  BEFORE UPDATE ON listing_distributions
  FOR EACH ROW EXECUTE FUNCTION update_publication_updated_at();

-- ─── 8. Indexes ──────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_listing_pub_user        ON listing_publications(user_id, status);
CREATE INDEX IF NOT EXISTS idx_listing_pub_listing     ON listing_publications(listing_id);
CREATE INDEX IF NOT EXISTS idx_listing_dist_pub        ON listing_distributions(publication_id);
CREATE INDEX IF NOT EXISTS idx_listing_media_listing   ON listing_media(listing_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_listing_metrics_pub     ON listing_metrics(publication_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_sync_logs_dist          ON sync_logs(distribution_id, created_at DESC);
