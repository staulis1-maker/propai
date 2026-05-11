-- ═══════════════════════════════════════════════════════════
-- TEAM WORKSPACES + COLLABORATION SCHEMA
-- Run in Supabase SQL editor
-- ═══════════════════════════════════════════════════════════

-- ─── 1. workspaces ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workspaces (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT NOT NULL,
  slug         TEXT UNIQUE,                       -- optional vanity identifier
  owner_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan         TEXT NOT NULL DEFAULT 'starter',   -- starter | pro | team
  avatar_color TEXT NOT NULL DEFAULT '#c9a96e',   -- hex color for avatar placeholder
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- Owner can do anything
CREATE POLICY "workspace_owner_all" ON workspaces
  FOR ALL USING (auth.uid() = owner_id);

-- Members can read their workspace
CREATE POLICY "workspace_member_read" ON workspaces
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_id = workspaces.id
        AND user_id = auth.uid()
        AND status = 'active'
    )
  );

-- ─── 2. workspace_members ────────────────────────────────────
CREATE TABLE IF NOT EXISTS workspace_members (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role         TEXT NOT NULL DEFAULT 'agent'      -- owner | admin | agent | assistant
                 CHECK (role IN ('owner','admin','agent','assistant')),
  status       TEXT NOT NULL DEFAULT 'active'     -- active | suspended
                 CHECK (status IN ('active','suspended')),
  display_name TEXT,
  avatar_url   TEXT,
  joined_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, user_id)
);

ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;

-- Any active member can read the member list
CREATE POLICY "member_read_own_workspace" ON workspace_members
  FOR SELECT USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members wm
      WHERE wm.user_id = auth.uid() AND wm.status = 'active'
    )
  );

-- Only owners/admins can insert/update/delete members
CREATE POLICY "member_manage_by_admin" ON workspace_members
  FOR ALL USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members wm
      WHERE wm.user_id = auth.uid()
        AND wm.role IN ('owner','admin')
        AND wm.status = 'active'
    )
  );

-- ─── 3. workspace_invites ────────────────────────────────────
CREATE TABLE IF NOT EXISTS workspace_invites (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  invited_by   UUID NOT NULL REFERENCES auth.users(id),
  email        TEXT NOT NULL,
  role         TEXT NOT NULL DEFAULT 'agent'
                 CHECK (role IN ('admin','agent','assistant')),
  token        TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  status       TEXT NOT NULL DEFAULT 'pending'    -- pending | accepted | expired | cancelled
                 CHECK (status IN ('pending','accepted','expired','cancelled')),
  expires_at   TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_at  TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE workspace_invites ENABLE ROW LEVEL SECURITY;

-- Admins/owners can read and create invites for their workspace
CREATE POLICY "invite_manage_by_admin" ON workspace_invites
  FOR ALL USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members wm
      WHERE wm.user_id = auth.uid()
        AND wm.role IN ('owner','admin')
        AND wm.status = 'active'
    )
  );

-- Anyone can read an invite by token (for accept flow — checked in app layer)
CREATE POLICY "invite_read_by_token" ON workspace_invites
  FOR SELECT USING (true);

-- ─── 4. activity_logs ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES auth.users(id),
  actor_name   TEXT,                              -- denormalized for display
  action       TEXT NOT NULL,                     -- created_lead | updated_lead | sent_message | etc.
  entity_type  TEXT,                              -- lead | listing | conversation | task
  entity_id    UUID,
  entity_label TEXT,                              -- display name of entity at time of action
  metadata     JSONB DEFAULT '{}',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Members can read activity for their workspace (or personal activity when workspace_id IS NULL)
CREATE POLICY "activity_read_own" ON activity_logs
  FOR SELECT USING (
    user_id = auth.uid()
    OR
    workspace_id IN (
      SELECT workspace_id FROM workspace_members wm
      WHERE wm.user_id = auth.uid() AND wm.status = 'active'
    )
  );

-- Any authenticated user can insert activity (app layer sets workspace_id)
CREATE POLICY "activity_insert_auth" ON activity_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ─── 5. assignments ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS assignments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  assigned_to   UUID NOT NULL REFERENCES auth.users(id),
  assigned_by   UUID NOT NULL REFERENCES auth.users(id),
  entity_type   TEXT NOT NULL CHECK (entity_type IN ('lead','listing','task','conversation')),
  entity_id     UUID NOT NULL,
  note          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, entity_type, entity_id, assigned_to)
);

ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

-- Members can read assignments in their workspace
CREATE POLICY "assignment_read_members" ON assignments
  FOR SELECT USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members wm
      WHERE wm.user_id = auth.uid() AND wm.status = 'active'
    )
  );

-- Admins/owners can create/delete assignments
CREATE POLICY "assignment_manage_admin" ON assignments
  FOR ALL USING (
    workspace_id IN (
      SELECT workspace_id FROM workspace_members wm
      WHERE wm.user_id = auth.uid()
        AND wm.role IN ('owner','admin')
        AND wm.status = 'active'
    )
  );

-- ─── 6. Triggers ─────────────────────────────────────────────

-- Auto-update updated_at on workspaces
CREATE OR REPLACE FUNCTION update_workspace_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER workspace_updated_at
  BEFORE UPDATE ON workspaces
  FOR EACH ROW EXECUTE FUNCTION update_workspace_updated_at();

-- ─── 7. Indexes ──────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_workspace_members_user   ON workspace_members(user_id);
CREATE INDEX IF NOT EXISTS idx_workspace_members_ws     ON workspace_members(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_invites_email  ON workspace_invites(email);
CREATE INDEX IF NOT EXISTS idx_workspace_invites_token  ON workspace_invites(token);
CREATE INDEX IF NOT EXISTS idx_activity_logs_workspace  ON activity_logs(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user       ON activity_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assignments_entity       ON assignments(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_assignments_assignee     ON assignments(assigned_to);
