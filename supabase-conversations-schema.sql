-- ============================================================
-- PropAI — Conversations + Lead Memory Schema
-- Run in Supabase > SQL Editor
-- ============================================================

-- ─── Conversations ────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS conversations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id         UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,

  channel         TEXT NOT NULL DEFAULT 'whatsapp'
                  CHECK (channel IN ('whatsapp','email','phone','in_person','other')),
  status          TEXT NOT NULL DEFAULT 'active'
                  CHECK (status IN ('active','pending_reply','closed','archived')),

  subject         TEXT,          -- for email threads
  last_message_at TIMESTAMPTZ,
  message_count   INT NOT NULL DEFAULT 0,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "conv_select_own" ON conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "conv_insert_own" ON conversations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "conv_update_own" ON conversations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "conv_delete_own" ON conversations FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_conv_user       ON conversations(user_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_conv_lead       ON conversations(lead_id);
CREATE INDEX IF NOT EXISTS idx_conv_status     ON conversations(user_id, status);

CREATE TRIGGER conversations_updated_at
  BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Messages ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS messages (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id  UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  direction        TEXT NOT NULL CHECK (direction IN ('inbound','outbound')),
  content          TEXT NOT NULL,
  channel          TEXT NOT NULL DEFAULT 'whatsapp'
                   CHECK (channel IN ('whatsapp','email','phone','in_person','other')),

  -- Delivery tracking (for future WhatsApp Cloud API)
  status           TEXT NOT NULL DEFAULT 'sent'
                   CHECK (status IN ('draft','sent','delivered','read','failed')),
  external_id      TEXT,     -- WhatsApp message ID
  is_ai_generated  BOOLEAN NOT NULL DEFAULT FALSE,

  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "msg_select_own" ON messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "msg_insert_own" ON messages FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "msg_delete_own" ON messages FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_msg_conv  ON messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_msg_user  ON messages(user_id, created_at DESC);

-- Auto-update conversation stats when message inserted
CREATE OR REPLACE FUNCTION update_conversation_on_message()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  UPDATE conversations
  SET
    last_message_at = NEW.created_at,
    message_count   = message_count + 1,
    status          = CASE
                        WHEN NEW.direction = 'inbound' THEN 'pending_reply'
                        ELSE status
                      END
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER messages_update_conversation
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_conversation_on_message();

-- ─── Lead Memory ──────────────────────────────────────────────
-- Structured key-value store for lead context that Alma uses.
-- Keys: 'property_viewed', 'price_reaction', 'objection',
--       'preferred_zone', 'family_size', 'urgency', 'custom'

CREATE TABLE IF NOT EXISTS lead_memory (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id    UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  key        TEXT NOT NULL,
  value      JSONB NOT NULL,
  source     TEXT NOT NULL DEFAULT 'manual'
             CHECK (source IN ('manual','ai_extracted','system')),

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE lead_memory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mem_select_own" ON lead_memory FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "mem_insert_own" ON lead_memory FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "mem_delete_own" ON lead_memory FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_memory_lead ON lead_memory(lead_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_memory_lead_key ON lead_memory(lead_id, key);
