-- =============================================================================
-- GarageFlow — Identity Cutover Hardening (Migration 0003)
-- -----------------------------------------------------------------------------
-- Target project : owlniwaytpeiiulwwusr
-- Depends on     : 0001_core_identity_garage.sql
--                  0002_core_membership_policies.sql
-- Scope          : remove temporary validation RPCs and pin trigger search paths.
-- =============================================================================

DROP FUNCTION IF EXISTS public.gf_access_test_harness();
DROP FUNCTION IF EXISTS public.gf_role_probe();

ALTER FUNCTION public.set_updated_at()
  SET search_path = pg_catalog, pg_temp;

ALTER FUNCTION public.garage_members_guard_identity_update()
  SET search_path = pg_catalog, pg_temp;
