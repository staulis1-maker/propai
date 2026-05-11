-- ═══════════════════════════════════════════════════════════
-- PropAI — Billing Schema v1
-- Run this in Supabase SQL Editor after the main schema
-- ═══════════════════════════════════════════════════════════

-- ── Subscription plans ──────────────────────────────────────
-- Defines available plans with their limits
CREATE TABLE IF NOT EXISTS subscription_plans (
  id           text PRIMARY KEY,
  display_name text NOT NULL,
  monthly_limit integer NOT NULL,
  price_clp    integer NOT NULL DEFAULT 0
);

INSERT INTO subscription_plans (id, display_name, monthly_limit, price_clp) VALUES
  ('starter', 'Starter', 10, 0),
  ('pro',     'Pro',    100, 19990)
ON CONFLICT (id) DO NOTHING;

-- ── User subscriptions ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan                  text NOT NULL DEFAULT 'starter' REFERENCES subscription_plans(id),
  status                text NOT NULL DEFAULT 'active'
                          CHECK (status IN ('active', 'cancelled', 'past_due')),
  monthly_limit         integer NOT NULL DEFAULT 10,
  used_this_month       integer NOT NULL DEFAULT 0 CHECK (used_this_month >= 0),
  current_period_start  timestamptz NOT NULL DEFAULT date_trunc('month', now()),
  current_period_end    timestamptz NOT NULL DEFAULT (date_trunc('month', now()) + interval '1 month'),
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),

  UNIQUE (user_id)
);

-- ── Usage events ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usage_events (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type    text NOT NULL CHECK (event_type IN ('generation', 'export')),
  credits_used  integer NOT NULL DEFAULT 1,
  listing_id    uuid REFERENCES generated_listings(id) ON DELETE SET NULL,
  metadata      jsonb DEFAULT '{}',
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ── Indexes ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS user_subscriptions_user_id_idx ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS usage_events_user_id_idx ON usage_events(user_id);
CREATE INDEX IF NOT EXISTS usage_events_created_at_idx ON usage_events(created_at DESC);

-- ── RLS ──────────────────────────────────────────────────────
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;

-- Users can read their own subscription
CREATE POLICY "user_subscriptions_select" ON user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- Only service role can insert/update subscriptions (via API routes)
CREATE POLICY "user_subscriptions_service_insert" ON user_subscriptions
  FOR INSERT WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "user_subscriptions_service_update" ON user_subscriptions
  FOR UPDATE USING (auth.role() = 'service_role');

-- Users can read their own usage events
CREATE POLICY "usage_events_select" ON usage_events
  FOR SELECT USING (auth.uid() = user_id);

-- Only service role can insert usage events
CREATE POLICY "usage_events_service_insert" ON usage_events
  FOR INSERT WITH CHECK (auth.role() = 'service_role');

-- ── Auto-update updated_at ───────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER user_subscriptions_updated_at
  BEFORE UPDATE ON user_subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Atomic increment (prevents race conditions) ───────────────
CREATE OR REPLACE FUNCTION increment_used_generations(p_user_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE user_subscriptions
  SET used_this_month = used_this_month + 1
  WHERE user_id = p_user_id
    AND status = 'active';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
