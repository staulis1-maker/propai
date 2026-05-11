-- ═══════════════════════════════════════════════════════════════
-- CALENDAR + APPOINTMENTS + AI SCHEDULING SCHEMA
-- Run in Supabase SQL editor
-- ═══════════════════════════════════════════════════════════════

-- ─── 1. appointments ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id    UUID REFERENCES workspaces(id) ON DELETE SET NULL,
  title           TEXT NOT NULL,
  type            TEXT NOT NULL DEFAULT 'meeting'
                    CHECK (type IN ('visit','meeting','call','followup','task','block')),
  status          TEXT NOT NULL DEFAULT 'scheduled'
                    CHECK (status IN ('scheduled','confirmed','completed','cancelled','rescheduled','no_show')),
  lead_id         UUID REFERENCES leads(id) ON DELETE SET NULL,
  listing_id      UUID REFERENCES generated_listings(id) ON DELETE SET NULL,
  assigned_to     UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  start_at        TIMESTAMPTZ NOT NULL,
  end_at          TIMESTAMPTZ NOT NULL,
  duration_min    INTEGER NOT NULL DEFAULT 60,            -- cached for quick queries
  all_day         BOOLEAN NOT NULL DEFAULT false,

  location        TEXT,
  notes           TEXT,
  color           TEXT,                                   -- override default type color
  is_private      BOOLEAN NOT NULL DEFAULT false,

  -- External calendar sync (future)
  google_event_id  TEXT,
  outlook_event_id TEXT,
  ical_uid         TEXT,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "appt_owner_all" ON appointments
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "appt_assigned_read" ON appointments
  FOR SELECT USING (auth.uid() = assigned_to);

-- ─── 2. calendar_events (general — future external sync sink) ─
CREATE TABLE IF NOT EXISTS calendar_events (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  appointment_id  UUID REFERENCES appointments(id) ON DELETE CASCADE,
  source          TEXT NOT NULL DEFAULT 'internal'        -- internal | google | outlook | ical
                    CHECK (source IN ('internal','google','outlook','ical')),
  external_id     TEXT,
  title           TEXT NOT NULL,
  start_at        TIMESTAMPTZ NOT NULL,
  end_at          TIMESTAMPTZ NOT NULL,
  all_day         BOOLEAN NOT NULL DEFAULT false,
  raw_data        JSONB,                                  -- full API response from external source
  synced_at       TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cal_event_owner_all" ON calendar_events
  FOR ALL USING (auth.uid() = user_id);

-- ─── 3. reminders ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reminders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  appointment_id  UUID REFERENCES appointments(id) ON DELETE CASCADE,
  lead_id         UUID REFERENCES leads(id) ON DELETE SET NULL,
  type            TEXT NOT NULL DEFAULT 'pre_appointment'
                    CHECK (type IN ('pre_appointment','follow_up','custom','task_due')),
  title           TEXT NOT NULL,
  body            TEXT,
  fire_at         TIMESTAMPTZ NOT NULL,                   -- when to trigger
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','sent','dismissed','failed')),
  channel         TEXT NOT NULL DEFAULT 'in_app'
                    CHECK (channel IN ('in_app','email','push','sms')),
  minutes_before  INTEGER,                                -- for pre_appointment type
  sent_at         TIMESTAMPTZ,
  dismissed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "reminder_owner_all" ON reminders
  FOR ALL USING (auth.uid() = user_id);

-- ─── 4. notification_queue ───────────────────────────────────
CREATE TABLE IF NOT EXISTS notification_queue (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reminder_id     UUID REFERENCES reminders(id) ON DELETE CASCADE,
  type            TEXT NOT NULL,                          -- reminder | system | alma
  title           TEXT NOT NULL,
  body            TEXT,
  action_url      TEXT,                                   -- where to navigate on click
  icon            TEXT,
  read            BOOLEAN NOT NULL DEFAULT false,
  read_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE notification_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notif_owner_all" ON notification_queue
  FOR ALL USING (auth.uid() = user_id);

-- ─── 5. Triggers ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_appointment_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER appt_updated_at
  BEFORE UPDATE ON appointments
  FOR EACH ROW EXECUTE FUNCTION update_appointment_updated_at();

-- Auto-create 15min and 1day reminders when appointment is inserted
CREATE OR REPLACE FUNCTION auto_create_appointment_reminders()
RETURNS TRIGGER AS $$
BEGIN
  -- 15 minutes before
  INSERT INTO reminders (user_id, appointment_id, type, title, fire_at, minutes_before, channel)
  VALUES (
    NEW.user_id,
    NEW.id,
    'pre_appointment',
    'Recordatorio: ' || NEW.title,
    NEW.start_at - INTERVAL '15 minutes',
    15,
    'in_app'
  );
  -- 1 day before (only if appointment is > 24h away)
  IF NEW.start_at > now() + INTERVAL '24 hours' THEN
    INSERT INTO reminders (user_id, appointment_id, type, title, fire_at, minutes_before, channel)
    VALUES (
      NEW.user_id,
      NEW.id,
      'pre_appointment',
      'Mañana: ' || NEW.title,
      NEW.start_at - INTERVAL '1 day',
      1440,
      'in_app'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_reminders_on_appointment
  AFTER INSERT ON appointments
  FOR EACH ROW EXECUTE FUNCTION auto_create_appointment_reminders();

-- ─── 6. Indexes ──────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_appointments_user_start ON appointments(user_id, start_at);
CREATE INDEX IF NOT EXISTS idx_appointments_lead       ON appointments(lead_id);
CREATE INDEX IF NOT EXISTS idx_appointments_listing    ON appointments(listing_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status     ON appointments(user_id, status);
CREATE INDEX IF NOT EXISTS idx_reminders_fire_at       ON reminders(user_id, fire_at, status);
CREATE INDEX IF NOT EXISTS idx_notifications_user      ON notification_queue(user_id, read, created_at DESC);
