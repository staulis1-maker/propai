-- ============================================================
-- PropAI Production Hardening — Supplemental Schema
-- Run AFTER supabase-schema.sql and supabase-admin-schema.sql
-- ============================================================

-- ── 1. Admin Audit Log ────────────────────────────────────────────────────────
-- Separate from workspace activity_logs.
-- Tracks platform-level sensitive admin actions.
-- Only writable via service-role key; no user access.

create table if not exists admin_audit_logs (
  id           uuid        primary key default gen_random_uuid(),
  admin_email  text        not null,
  action       text        not null,    -- See AdminAuditAction in lib/audit.ts
  target_id    text,                    -- user_id, invite_id, etc.
  target_label text,                    -- human-readable: email, name
  metadata     jsonb       not null default '{}',
  created_at   timestamptz not null default now()
);

-- Deny all public access — service role key required to write
alter table admin_audit_logs enable row level security;
create policy "admin_audit_logs_no_public" on admin_audit_logs
  for all using (false);

-- Index for querying by admin or by time
create index if not exists idx_admin_audit_admin_email on admin_audit_logs (admin_email);
create index if not exists idx_admin_audit_created_at  on admin_audit_logs (created_at desc);
create index if not exists idx_admin_audit_action       on admin_audit_logs (action);


-- ── 2. Performance indexes ────────────────────────────────────────────────────
-- Add indexes that may be missing for high-traffic queries.

-- Leads: dashboard list sorted by created_at
create index if not exists idx_leads_workspace_created
  on leads (workspace_id, created_at desc);

-- Leads: per-user view
create index if not exists idx_leads_user_created
  on leads (user_id, created_at desc);

-- Appointments: calendar range queries (the most common query pattern)
create index if not exists idx_appointments_workspace_range
  on appointments (workspace_id, start_at, end_at);

-- Appointments: today's appointments for dashboard widget
create index if not exists idx_appointments_user_start
  on appointments (user_id, start_at);

-- Activity logs: workspace timeline
create index if not exists idx_activity_workspace_created
  on activity_logs (workspace_id, created_at desc);

-- Workspace members: membership lookup (hot path in every RBAC check)
create index if not exists idx_workspace_members_lookup
  on workspace_members (workspace_id, user_id, status);


-- ── 3. Auth audit helper view ─────────────────────────────────────────────────
-- Convenience view for recent admin actions (accessible via admin Supabase client)

create or replace view admin_recent_audit as
  select
    id,
    admin_email,
    action,
    target_id,
    target_label,
    metadata,
    created_at
  from admin_audit_logs
  order by created_at desc
  limit 500;


-- ── 4. Feedback: add resolved_by column ───────────────────────────────────────
-- Track which admin resolved each feedback item.

alter table feedback
  add column if not exists resolved_by  text,
  add column if not exists resolved_at  timestamptz;

-- Index for the admin feedback page (sorted by status + date)
create index if not exists idx_feedback_status_created
  on feedback (status, created_at desc);


-- ── 5. Beta invites: usage tracking ──────────────────────────────────────────
-- Track which IP / user agent redeemed an invite (for abuse detection).

alter table beta_invites
  add column if not exists redeemed_ip   text,
  add column if not exists redeemed_ua   text;


-- ── 6. Platform settings: production defaults ─────────────────────────────────
-- Ensure production settings exist (upsert-safe).

insert into admin_settings (key, value, description) values
  ('beta_mode',       'true',  'Platform is in private beta')
on conflict (key) do nothing;

insert into admin_settings (key, value, description) values
  ('invite_only',     'true',  'Signup requires a beta invite token')
on conflict (key) do nothing;

insert into admin_settings (key, value, description) values
  ('max_users',       '500',   'Hard cap on total users during beta')
on conflict (key) do nothing;

insert into admin_settings (key, value, description) values
  ('maintenance_mode','false', 'Puts site in read-only maintenance mode')
on conflict (key) do nothing;

insert into admin_settings (key, value, description) values
  ('seed_data_loaded','false', 'Set to true after running the seed API')
on conflict (key) do nothing;
