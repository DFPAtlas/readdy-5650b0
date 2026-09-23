-- =============================================================================
-- GarageFlow — Core Identity & Garage Schema (Migration 0001)
-- -----------------------------------------------------------------------------
-- Target project : owlniwaytpeiiulwwusr  (verified empty before apply)
-- Scope          : authentication, user profiles, garages, garage membership.
-- Idempotent     : safe to re-run (CREATE ... IF NOT EXISTS / DROP TRIGGER IF EXISTS).
-- RLS            : ENABLED on every table, NO policies yet (closed by default).
--                  Privileged authority is NEVER derived from user-editable
--                  metadata or profile fields. Policies land in Prompt 03.
--
-- Identity resolution (see docs/core-identity-migration.md):
--   Canonical identity  = auth.users (email/credential) + garage_members (garage + role)
--   Platform admin      = internal_user_roles (separate from garage roles)
--   Legacy users/profiles tables are intentionally NOT created (competing
--   sources of truth removed).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Helper: keep updated_at fresh on row update
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- garages
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.garages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  slug        text,
  address     text,
  phone       text,
  email       text,
  status      text NOT NULL DEFAULT 'active',
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT garages_status_check CHECK (status IN ('active','inactive'))
);

CREATE UNIQUE INDEX IF NOT EXISTS garages_slug_unique
  ON public.garages (slug)
  WHERE slug IS NOT NULL;

-- ---------------------------------------------------------------------------
-- garage_members — canonical membership / garage role
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.garage_members (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  garage_id               uuid NOT NULL REFERENCES public.garages(id) ON DELETE CASCADE,
  user_id                 uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role                    text NOT NULL DEFAULT 'technician',
  status                  text NOT NULL DEFAULT 'active',
  display_name            text NOT NULL,
  job_title               text,
  phone                   text,
  invited_at              timestamptz,
  joined_at               timestamptz,
  temporary_access_expiry timestamptz,
  last_role_changed_at    timestamptz,
  suspended_at            timestamptz,
  suspended_by_user_id    uuid,
  suspension_reason       text,
  removed_at              timestamptz,
  removed_by_user_id      uuid,
  removed_reason          text,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT garage_members_role_check
    CHECK (role IN ('owner','manager','service_advisor','technician','reception','accountant','read_only')),
  CONSTRAINT garage_members_status_check
    CHECK (status IN ('invited','active','suspended','removed','expired'))
);

-- Prevent duplicate memberships: at most one live member per (garage, user).
-- 'removed' / 'expired' rows are terminal, so re-invite is still possible.
CREATE UNIQUE INDEX IF NOT EXISTS garage_members_one_active_per_user_garage
  ON public.garage_members (garage_id, user_id)
  WHERE status IN ('invited','active','suspended');

-- Fast lookup for AuthContext.loadProfile (WHERE user_id = X AND status = 'active').
CREATE INDEX IF NOT EXISTS garage_members_user_id_status_idx
  ON public.garage_members (user_id, status);

DROP TRIGGER IF EXISTS garage_members_set_updated_at ON public.garage_members;
CREATE TRIGGER garage_members_set_updated_at
  BEFORE UPDATE ON public.garage_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- garage_member_invitations
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.garage_member_invitations (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  garage_id           uuid NOT NULL REFERENCES public.garages(id) ON DELETE CASCADE,
  email_normalized    text NOT NULL,
  display_name        text NOT NULL,
  role                text NOT NULL DEFAULT 'technician',
  job_title           text,
  status              text NOT NULL DEFAULT 'pending',
  expires_at          timestamptz NOT NULL,
  created_by_user_id  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  send_count          integer NOT NULL DEFAULT 0,
  sent_at             timestamptz,
  first_viewed_at     timestamptz,
  accepted_at         timestamptz,
  revoked_at          timestamptz,
  revoked_by_user_id  uuid,
  superseded_by_id    uuid REFERENCES public.garage_member_invitations(id) ON DELETE SET NULL,
  provider_message_id text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT garage_member_invitations_role_check
    CHECK (role IN ('owner','manager','service_advisor','technician','reception','accountant','read_only')),
  CONSTRAINT garage_member_invitations_status_check
    CHECK (status IN ('pending','sent','accepted','expired','revoked','superseded','failed'))
);

-- Prevent duplicate outstanding invitations to the same email within a garage.
CREATE UNIQUE INDEX IF NOT EXISTS garage_member_invitations_one_open_per_email
  ON public.garage_member_invitations (garage_id, email_normalized)
  WHERE status IN ('pending','sent');

CREATE INDEX IF NOT EXISTS garage_member_invitations_email_idx
  ON public.garage_member_invitations (email_normalized);

DROP TRIGGER IF EXISTS garage_member_invitations_set_updated_at ON public.garage_member_invitations;
CREATE TRIGGER garage_member_invitations_set_updated_at
  BEFORE UPDATE ON public.garage_member_invitations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- garage_audit_events — append-only audit ledger
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.garage_audit_events (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  garage_id       uuid NOT NULL REFERENCES public.garages(id) ON DELETE CASCADE,
  actor_user_id   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  target_user_id  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type      text NOT NULL,
  safe_metadata   jsonb NOT NULL DEFAULT jsonb_build_object(),
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS garage_audit_events_garage_created_idx
  ON public.garage_audit_events (garage_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- internal_user_roles — platform administrator authority
-- Separate from ordinary garage roles. NOT derived from user-editable metadata.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.internal_user_roles (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role        text NOT NULL DEFAULT 'platform_admin',
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT internal_user_roles_role_check
    CHECK (role IN ('platform_admin','platform_owner'))
);

-- ---------------------------------------------------------------------------
-- Row Level Security: ENABLED on every table, NO policies yet (closed by default).
-- ---------------------------------------------------------------------------
ALTER TABLE public.garages                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garage_members             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garage_member_invitations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.garage_audit_events        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internal_user_roles        ENABLE ROW LEVEL SECURITY;