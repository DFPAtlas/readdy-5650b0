create index if not exists founding_garage_applications_assigned_admin_user_id_idx
  on public.founding_garage_applications (assigned_admin_user_id);

create index if not exists founding_garage_applications_converted_garage_id_idx
  on public.founding_garage_applications (converted_garage_id);

create index if not exists garage_audit_events_actor_user_id_idx
  on public.garage_audit_events (actor_user_id);

create index if not exists garage_audit_events_target_user_id_idx
  on public.garage_audit_events (target_user_id);

create index if not exists garage_member_invitations_created_by_user_id_idx
  on public.garage_member_invitations (created_by_user_id);

create index if not exists garage_member_invitations_superseded_by_id_idx
  on public.garage_member_invitations (superseded_by_id);

drop policy if exists garage_members_select on public.garage_members;
create policy garage_members_select
on public.garage_members
for select
to authenticated
using (
  gf_security.is_platform_admin()
  or user_id = (select auth.uid())
  or garage_id in (select gf_security.current_user_garage_ids())
);

drop policy if exists garage_members_update_own_profile on public.garage_members;
create policy garage_members_update_own_profile
on public.garage_members
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists internal_user_roles_select on public.internal_user_roles;
create policy internal_user_roles_select
on public.internal_user_roles
for select
to authenticated
using (
  gf_security.is_platform_admin()
  or user_id = (select auth.uid())
);
