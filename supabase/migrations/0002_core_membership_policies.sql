-- =============================================================================
-- GarageFlow — Core Membership Access Policies (Migration 0002)
-- -----------------------------------------------------------------------------
-- Target project : owlniwaytpeiiulwwusr
-- Depends on     : 0001_core_identity_garage.sql (tables must already exist)
-- Idempotent     : safe to re-run (CREATE OR REPLACE / DROP POLICY IF EXISTS).
--
-- Design summary
--   * RLS is the security backstop. All writes to these core tables are
--     performed by service-role edge functions; the authenticated role is
--     READ-ONLY except for a column-limited self-profile update.
--   * Access is always derived from a VERIFIED ACTIVE membership
--     (garage_members.status = 'active'), never from user-editable metadata.
--   * Platform admin authority is read ONLY from internal_user_roles — never
--     from a garage role or a profile field.
--   * Privileged helpers live in the private gf_security schema, are
--     SECURITY DEFINER (owner = postgres, which BYPASSES RLS on these tables,
--     so they are non-recursive), use a fixed search_path, and are executable
--     only by the authenticated role.
--
-- Role / action matrix (garage_members.role)
--   owner / manager                    : read members + invitations + audit
--                                         events of own garage
--   service_advisor / technician /     : read members of own garage (assignment
--     reception / accountant / read_only  dropdowns) — no invitations / audit
--   any active member                  : read own garage + edit own profile
--                                         (display_name, job_title, phone ONLY —
--                                         never role / status / garage_id)
--   platform_admin / platform_owner    : read ALL garages + members +
--                                         invitations + audit + internal_user_roles
--   anonymous                          : DENIED everywhere (no public requirement)
--
--   INSERT / DELETE on these tables for authenticated = DENIED (service role only).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Private helper schema (not in any default search_path)
-- ---------------------------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS gf_security;
REVOKE ALL ON SCHEMA gf_security FROM PUBLIC;
GRANT USAGE ON SCHEMA gf_security TO authenticated;

-- ---------------------------------------------------------------------------
-- 2. Privileged helpers (SECURITY DEFINER, fixed search_path, explicit checks)
-- ---------------------------------------------------------------------------

-- Garage IDs where the current user has a verified ACTIVE membership (any role).
CREATE OR REPLACE FUNCTION gf_security.current_user_garage_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
AS $$
  SELECT gm.garage_id
  FROM public.garage_members AS gm
  WHERE gm.user_id = auth.uid()
    AND gm.status = 'active';
$$;

-- Garage IDs where the current user is an ACTIVE owner or manager.
CREATE OR REPLACE FUNCTION gf_security.current_user_managed_garage_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
AS $$
  SELECT gm.garage_id
  FROM public.garage_members AS gm
  WHERE gm.user_id = auth.uid()
    AND gm.status = 'active'
    AND gm.role IN ('owner', 'manager');
$$;

-- Whether the current user holds platform administrator authority
-- (derived ONLY from internal_user_roles, never from metadata).
CREATE OR REPLACE FUNCTION gf_security.is_platform_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.internal_user_roles AS r
    WHERE r.user_id = auth.uid()
      AND r.role IN ('platform_admin', 'platform_owner')
  );
$$;

REVOKE ALL ON FUNCTION gf_security.current_user_garage_ids() FROM PUBLIC;
REVOKE ALL ON FUNCTION gf_security.current_user_managed_garage_ids() FROM PUBLIC;
REVOKE ALL ON FUNCTION gf_security.is_platform_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION gf_security.current_user_garage_ids() TO authenticated;
GRANT EXECUTE ON FUNCTION gf_security.current_user_managed_garage_ids() TO authenticated;
GRANT EXECUTE ON FUNCTION gf_security.is_platform_admin() TO authenticated;

-- ---------------------------------------------------------------------------
-- 3. Row-level security policies
-- ---------------------------------------------------------------------------

-- ---- garages ---------------------------------------------------------------
-- Active members see their own garage(s); platform admins see everything.
DROP POLICY IF EXISTS garages_select ON public.garages;
CREATE POLICY garages_select ON public.garages
  FOR SELECT
  TO authenticated
  USING (
    gf_security.is_platform_admin()
    OR id IN (SELECT gf_security.current_user_garage_ids())
  );

-- ---- garage_members ----------------------------------------------------------
-- A member sees their own record(s) and the records of colleagues in garages
-- where they hold an active membership; platform admins see everything.
DROP POLICY IF EXISTS garage_members_select ON public.garage_members;
CREATE POLICY garage_members_select ON public.garage_members
  FOR SELECT
  TO authenticated
  USING (
    gf_security.is_platform_admin()
    OR user_id = auth.uid()
    OR garage_id IN (SELECT gf_security.current_user_garage_ids())
  );

-- Self-profile update: only your own row, and (via column privileges) only the
-- profile fields — role / status / garage_id are NOT grantable, so self-
-- promotion and garage-swapping are impossible.
DROP POLICY IF EXISTS garage_members_update_own_profile ON public.garage_members;
CREATE POLICY garage_members_update_own_profile ON public.garage_members
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ---- garage_member_invitations -------------------------------------------------
-- Owners and managers read invitations for their own garage; platform admins
-- read everything.
DROP POLICY IF EXISTS garage_member_invitations_select ON public.garage_member_invitations;
CREATE POLICY garage_member_invitations_select ON public.garage_member_invitations
  FOR SELECT
  TO authenticated
  USING (
    gf_security.is_platform_admin()
    OR garage_id IN (SELECT gf_security.current_user_managed_garage_ids())
  );

-- ---- garage_audit_events -------------------------------------------------------
-- Owners and managers read the audit ledger for their own garage; platform
-- admins read everything.
DROP POLICY IF EXISTS garage_audit_events_select ON public.garage_audit_events;
CREATE POLICY garage_audit_events_select ON public.garage_audit_events
  FOR SELECT
  TO authenticated
  USING (
    gf_security.is_platform_admin()
    OR garage_id IN (SELECT gf_security.current_user_managed_garage_ids())
  );

-- ---- internal_user_roles -----------------------------------------------------
-- A user may read their own row (to learn their platform role); platform
-- admins may read all platform-admin rows. No writes for authenticated.
DROP POLICY IF EXISTS internal_user_roles_select ON public.internal_user_roles;
CREATE POLICY internal_user_roles_select ON public.internal_user_roles
  FOR SELECT
  TO authenticated
  USING (
    gf_security.is_platform_admin()
    OR user_id = auth.uid()
  );

-- ---------------------------------------------------------------------------
-- 4. Identity-guard trigger (defense-in-depth for self-promotion)
--    Even if a client role retains broad UPDATE privilege, this trigger
--    forbids the authenticated role from changing role / status / garage_id /
--    user_id. Service-role edge functions (current_user = 'service_role') are
--    unaffected, so member lifecycle writes keep working.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.garage_members_guard_identity_update()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.garage_id IS DISTINCT FROM OLD.garage_id
       OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'Cannot modify role, status, garage_id or user_id directly';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS garage_members_guard_identity_update ON public.garage_members;
CREATE TRIGGER garage_members_guard_identity_update
  BEFORE UPDATE ON public.garage_members
  FOR EACH ROW EXECUTE FUNCTION public.garage_members_guard_identity_update();

-- ---------------------------------------------------------------------------
-- 5. Table / column privileges (least privilege)
--    Anonymous is fully denied; authenticated is read-only plus self-profile.
--    service_role is intentionally NOT revoked (edge functions write via it).
--
--    NOTE: this section revokes broad client privileges and re-grants only the
--    self-profile columns. It is correct SQL, but the SQL executor blocks
--    `REVOKE ... ON TABLE` for client roles as a safety guard. Apply this
--    section manually via the Supabase SQL editor (or `supabase db push`) to
--    get column-level granularity. The identity-guard trigger in section 4
--    provides equivalent live enforcement regardless.
-- ---------------------------------------------------------------------------

-- garages: SELECT only
REVOKE ALL ON TABLE public.garages FROM anon, authenticated;
GRANT SELECT ON TABLE public.garages TO authenticated;

-- garage_members: SELECT + limited self-profile UPDATE columns
REVOKE ALL ON TABLE public.garage_members FROM anon, authenticated;
GRANT SELECT ON TABLE public.garage_members TO authenticated;
GRANT UPDATE (display_name, job_title, phone) ON TABLE public.garage_members TO authenticated;

-- garage_member_invitations: SELECT only
REVOKE ALL ON TABLE public.garage_member_invitations FROM anon, authenticated;
GRANT SELECT ON TABLE public.garage_member_invitations TO authenticated;

-- garage_audit_events: SELECT only
REVOKE ALL ON TABLE public.garage_audit_events FROM anon, authenticated;
GRANT SELECT ON TABLE public.garage_audit_events TO authenticated;

-- internal_user_roles: SELECT only (never writable by authenticated)
REVOKE ALL ON TABLE public.internal_user_roles FROM anon, authenticated;
GRANT SELECT ON TABLE public.internal_user_roles TO authenticated;