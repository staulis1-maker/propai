-- ============================================================
-- PropAI — CRM Schema
-- Run in Supabase > SQL Editor
-- Creates: leads, lead_notes, tasks with full RLS
-- ============================================================

-- ─── Leads ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS leads (
  id           UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Contact
  name         TEXT    NOT NULL,
  email        TEXT,
  phone        TEXT,

  -- Pipeline
  status       TEXT    NOT NULL DEFAULT 'new'
               CHECK (status IN ('new','contacted','visiting','negotiation','closed')),

  -- Property interest
  interest_type         TEXT CHECK (interest_type IN ('buy','rent')),
  interest_commune      TEXT,
  budget_min            NUMERIC,
  budget_max            NUMERIC,
  currency              TEXT    NOT NULL DEFAULT 'UF' CHECK (currency IN ('UF','CLP')),
  property_type_interest TEXT,

  -- Meta
  source       TEXT,
  tags         TEXT[]  NOT NULL DEFAULT '{}',
  notes        TEXT    NOT NULL DEFAULT '',

  -- Timestamps
  last_contact_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "lead_select_own" ON leads FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "lead_insert_own" ON leads FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "lead_update_own" ON leads FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "lead_delete_own" ON leads FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_status  ON leads(user_id, status);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;

CREATE TRIGGER leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Lead notes ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS lead_notes (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id   UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content   TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE lead_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "note_select_own" ON lead_notes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "note_insert_own" ON lead_notes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "note_delete_own" ON lead_notes FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_notes_lead ON lead_notes(lead_id, created_at DESC);

-- ─── Tasks ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS tasks (
  id          UUID  PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID  NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id     UUID  REFERENCES leads(id) ON DELETE SET NULL,
  listing_id  UUID  REFERENCES generated_listings(id) ON DELETE SET NULL,

  title       TEXT  NOT NULL,
  description TEXT  NOT NULL DEFAULT '',
  type        TEXT  NOT NULL DEFAULT 'followup'
              CHECK (type IN ('followup','call','visit','other')),
  status      TEXT  NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending','done','cancelled')),
  due_at      TIMESTAMPTZ NOT NULL,

  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "task_select_own" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "task_insert_own" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "task_update_own" ON tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "task_delete_own" ON tasks FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_tasks_user    ON tasks(user_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_lead    ON tasks(lead_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due     ON tasks(user_id, due_at) WHERE status = 'pending';
