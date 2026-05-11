-- ═══════════════════════════════════════════════════════════
-- PropAI — Admin / Beta / Feedback Schema
-- Run after all other schema files
-- ═══════════════════════════════════════════════════════════

-- ─── Beta Invites ──────────────────────────────────────────
-- Admin-generated invite codes for controlled beta access

CREATE TABLE IF NOT EXISTS beta_invites (
  id              UUID         DEFAULT gen_random_uuid() PRIMARY KEY,
  token           TEXT         UNIQUE NOT NULL DEFAULT upper(substring(md5(random()::text || now()::text), 1, 10)),
  email           TEXT,                          -- optional pre-assignment to specific email
  notes           TEXT,                          -- admin notes about this invite
  status          TEXT         NOT NULL DEFAULT 'pending'
                               CHECK (status IN ('pending', 'used', 'expired', 'cancelled')),
  created_by      UUID         REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ  DEFAULT now(),
  expires_at      TIMESTAMPTZ  DEFAULT (now() + interval '30 days'),
  used_at         TIMESTAMPTZ,
  used_by_user_id UUID         REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ─── Waitlist ──────────────────────────────────────────────
-- Anyone can join; admin approves and converts to invite

CREATE TABLE IF NOT EXISTS waitlist (
  id           UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  email        TEXT        UNIQUE NOT NULL,
  name         TEXT,
  company      TEXT,
  reason       TEXT,
  referral     TEXT,
  status       TEXT        NOT NULL DEFAULT 'pending'
                           CHECK (status IN ('pending', 'approved', 'rejected', 'invited')),
  priority     INTEGER     DEFAULT 0,   -- admin-set priority score
  created_at   TIMESTAMPTZ DEFAULT now(),
  reviewed_at  TIMESTAMPTZ,
  reviewed_by  UUID        REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ─── Feedback ──────────────────────────────────────────────
-- In-app feedback widget submissions

CREATE TABLE IF NOT EXISTS feedback (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  type       TEXT        NOT NULL CHECK (type IN ('bug', 'feature', 'general')),
  rating     INTEGER     CHECK (rating BETWEEN 1 AND 5),
  message    TEXT        NOT NULL CHECK (length(message) >= 3),
  page       TEXT,
  metadata   JSONB       DEFAULT '{}',
  status     TEXT        NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Admin Settings ────────────────────────────────────────
-- Global platform configuration key-value store

CREATE TABLE IF NOT EXISTS admin_settings (
  key        TEXT        PRIMARY KEY,
  value      JSONB       NOT NULL,
  description TEXT,
  updated_by UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

INSERT INTO admin_settings (key, value, description) VALUES
  ('beta_mode',         'true',    'Whether the platform is in beta mode'),
  ('invite_only',       'true',    'Whether registration requires a beta invite'),
  ('max_users',         '500',     'Maximum number of allowed users during beta'),
  ('maintenance_mode',  'false',   'Whether to show maintenance page'),
  ('allow_waitlist',    'true',    'Whether to accept waitlist signups')
ON CONFLICT (key) DO NOTHING;

-- ─── RLS Policies ──────────────────────────────────────────

ALTER TABLE beta_invites   ENABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist       ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback       ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- Beta invites: service role bypasses RLS, no public access
CREATE POLICY "beta_invites_deny_public"
  ON beta_invites FOR ALL USING (false);

-- Waitlist: public INSERT (join waitlist), no SELECT
CREATE POLICY "waitlist_public_insert"
  ON waitlist FOR INSERT WITH CHECK (true);

CREATE POLICY "waitlist_deny_public_read"
  ON waitlist FOR SELECT USING (false);

-- Feedback: users insert and read their own rows
CREATE POLICY "feedback_insert_own"
  ON feedback FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "feedback_read_own"
  ON feedback FOR SELECT
  USING (auth.uid() = user_id);

-- Admin settings: authenticated users can read
CREATE POLICY "admin_settings_authenticated_read"
  ON admin_settings FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "admin_settings_deny_write"
  ON admin_settings FOR INSERT   USING (false);
CREATE POLICY "admin_settings_deny_update"
  ON admin_settings FOR UPDATE   USING (false);

-- ─── Indexes ───────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_beta_invites_token     ON beta_invites(token);
CREATE INDEX IF NOT EXISTS idx_beta_invites_email     ON beta_invites(email);
CREATE INDEX IF NOT EXISTS idx_beta_invites_status    ON beta_invites(status);
CREATE INDEX IF NOT EXISTS idx_waitlist_email         ON waitlist(email);
CREATE INDEX IF NOT EXISTS idx_waitlist_status        ON waitlist(status);
CREATE INDEX IF NOT EXISTS idx_feedback_user_id       ON feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_type          ON feedback(type);
CREATE INDEX IF NOT EXISTS idx_feedback_status        ON feedback(status);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at    ON feedback(created_at DESC);
