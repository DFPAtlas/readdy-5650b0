import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { GarageMember, GarageMemberInvitation } from '@/types';
import { GARAGE_ROLE_LABELS, PLAN_MEMBER_LIMITS } from '@/types';
import InviteMemberModal from '@/pages/dashboard/team/components/InviteMemberModal';
import ManageMemberModal from '@/pages/dashboard/team/components/ManageMemberModal';
import { Skeleton } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

interface TeamStats {
  active: number;
  pending: number;
  suspended: number;
  limit: number;
  planId: string;
}

export default function SettingsTeamPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<GarageMember[]>([]);
  const [invitations, setInvitations] = useState<GarageMemberInvitation[]>([]);
  const [stats, setStats] = useState<TeamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [manageTarget, setManageTarget] = useState<GarageMember | null>(null);

  const isOwner = user?.garageRole === 'owner';
  const isManager = user?.garageRole === 'manager';
  const canManage = isOwner || isManager;

  const loadData = useCallback(async () => {
    if (!user?.garageId) return;
    setLoading(true);
    setError(null);
    try {
      const [membersRes, invitesRes, subRes] = await Promise.all([
        supabase.from('garage_members').select('*').eq('garage_id', user.garageId).order('created_at', { ascending: true }),
        supabase.from('garage_member_invitations').select('*').eq('garage_id', user.garageId).in('status', ['pending', 'sent']).order('created_at', { ascending: false }),
        supabase.from('garageflow_subscriptions').select('plan_id').eq('garage_id', user.garageId).eq('status', 'active').limit(1),
      ]);

      if (membersRes.error) throw new Error(membersRes.error.message);
      if (invitesRes.error) throw new Error(invitesRes.error.message);

      const rawMembers = (membersRes.data || []) as Record<string, any>[];
      const mappedMembers: GarageMember[] = rawMembers.map((m: any) => ({
        id: m.id, garageId: m.garage_id, userId: m.user_id, role: m.role, status: m.status,
        displayName: m.display_name, jobTitle: m.job_title, phone: m.phone,
        invitedAt: m.invited_at, joinedAt: m.joined_at,
        temporaryAccessExpiry: m.temporary_access_expiry,
        lastRoleChangedAt: m.last_role_changed_at,
        suspendedAt: m.suspended_at, suspendedByUserId: m.suspended_by_user_id,
        suspensionReason: m.suspension_reason,
        removedAt: m.removed_at, removedByUserId: m.removed_by_user_id,
        removedReason: m.removed_reason,
        createdAt: m.created_at, updatedAt: m.updated_at,
      }));

      const rawInvites = (invitesRes.data || []) as Record<string, any>[];
      const mappedInvites: GarageMemberInvitation[] = rawInvites.map((inv: any) => ({
        id: inv.id, garageId: inv.garage_id, emailNormalized: inv.email_normalized,
        displayName: inv.display_name, role: inv.role, jobTitle: inv.job_title,
        status: inv.status, expiresAt: inv.expires_at,
        createdByUserId: inv.created_by_user_id, sendCount: inv.send_count ?? 1,
        sentAt: inv.sent_at, firstViewedAt: inv.first_viewed_at,
        acceptedAt: inv.accepted_at, revokedAt: inv.revoked_at,
        revokedByUserId: inv.revoked_by_user_id, supersededById: inv.superseded_by_id,
        createdAt: inv.created_at, updatedAt: inv.updated_at,
      }));

      setMembers(mappedMembers);
      setInvitations(mappedInvites);

      const planId = (subRes.data && subRes.data.length > 0) ? (subRes.data[0].plan_id || 'starter') : 'starter';
      const limit = PLAN_MEMBER_LIMITS[planId] ?? 2;
      setStats({
        active: mappedMembers.filter((m: any) => m.status === 'active').length,
        pending: mappedInvites.length,
        suspended: mappedMembers.filter((m: any) => m.status === 'suspended').length,
        limit, planId,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load team data');
    } finally {
      setLoading(false);
    }
  }, [user?.garageId]);

  useEffect(() => { loadData(); }, [loadData]);

  const usedSlots = (stats?.active ?? 0) + (stats?.pending ?? 0) + (stats?.suspended ?? 0);
  const remainingSlots = Math.max(0, (stats?.limit ?? 2) - usedSlots);

  if (loading) return <Skeleton type="card" rows={4} />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-foreground-500 uppercase tracking-wider mb-1">Settings</p>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Team</h1>
        <p className="mt-1 text-sm text-foreground-500">Manage your garage team, roles and access.</p>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-1 mb-8 border-b border-background-200 pb-0">
        {['General', 'Team', 'Billing', 'Security'].map((tab) => {
          const paths: Record<string, string> = { General: '/dashboard/settings', Team: '/dashboard/settings/team', Billing: '/dashboard/settings/billing', Security: '/dashboard/settings/security' };
          const isActive = tab === 'Team';
          return (
            <Link key={tab} to={paths[tab]}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-md transition-colors whitespace-nowrap ${
                isActive ? 'text-primary-600 border-b-2 border-primary-500 bg-primary-50/50' : 'text-foreground-500 hover:text-foreground-700 hover:bg-background-100'
              }`}>
              {tab}
            </Link>
          );
        })}
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-2xl font-bold text-foreground-950">{stats.active}</p>
            <p className="text-xs text-foreground-500">Active members</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
            <p className="text-xs text-foreground-500">Pending invitations</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-2xl font-bold text-foreground-500">{stats.suspended}</p>
            <p className="text-xs text-foreground-500">Suspended</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-2xl font-bold text-primary-600">{remainingSlots}</p>
            <p className="text-xs text-foreground-500">Spaces remaining</p>
          </div>
        </div>
      )}

      {canManage && (
        <div className="flex justify-end mb-4">
          <button onClick={() => setInviteOpen(true)}
            className="px-4 py-2 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap">
            <i className="ri-user-add-line mr-1.5" aria-hidden="true"></i>Invite Team Member
          </button>
        </div>
      )}

      {/* Active Members */}
      <h2 className="text-base font-semibold text-foreground-900 mb-3">Active Members</h2>
      <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden mb-8">
        <table className="w-full">
          <thead>
            <tr className="border-b border-background-200 bg-background-100/50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Name</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Role</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Job title</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Joined</th>
              {canManage && <th className="text-right px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {members.filter((m) => m.status === 'active').length === 0 ? (
              <tr><td colSpan={canManage ? 6 : 5} className="px-4 py-8 text-center text-sm text-foreground-500">No active members found.</td></tr>
            ) : (
              members.filter((m) => m.status === 'active').map((m) => (
                <tr key={m.id} className="border-b border-background-100 last:border-0 hover:bg-background-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground-900">{m.displayName}</span>
                      {m.temporaryAccessExpiry && (
                        <span className="px-1.5 py-0.5 text-xs font-medium rounded bg-amber-50 text-amber-700">Temporary</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
                      m.role === 'owner' ? 'bg-primary-50 text-primary-700' :
                      m.role === 'manager' ? 'bg-accent-50 text-accent-700' :
                      'bg-secondary-50 text-secondary-700'
                    }`}>{GARAGE_ROLE_LABELS[m.role]}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-600">{m.jobTitle || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>Active
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-500">
                    {m.joinedAt ? new Date(m.joinedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setManageTarget(m)}
                        className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-500 hover:text-foreground-800 hover:bg-background-100 transition-colors"
                        aria-label={`Manage ${m.displayName}`}>
                        <i className="ri-more-2-fill text-lg"></i>
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Suspended Members */}
      {members.filter((m) => m.status === 'suspended').length > 0 && (
        <>
          <h2 className="text-base font-semibold text-foreground-900 mb-3">Suspended Members</h2>
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b border-background-200 bg-background-100/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Suspended</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Reason</th>
                  {canManage && <th className="text-right px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {members.filter((m) => m.status === 'suspended').map((m) => (
                  <tr key={m.id} className="border-b border-background-100 last:border-0">
                    <td className="px-4 py-3 text-sm font-medium text-foreground-900">{m.displayName}</td>
                    <td className="px-4 py-3"><span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-foreground-100 text-foreground-600">{GARAGE_ROLE_LABELS[m.role]}</span></td>
                    <td className="px-4 py-3 text-sm text-foreground-500">{m.suspendedAt ? new Date(m.suspendedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</td>
                    <td className="px-4 py-3 text-sm text-foreground-600">{m.suspensionReason || '—'}</td>
                    {canManage && (
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => setManageTarget(m)}
                          className="px-3 py-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-md transition-colors whitespace-nowrap">
                          Restore
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <>
          <h2 className="text-base font-semibold text-foreground-900 mb-3">Pending Invitations</h2>
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b border-background-200 bg-background-100/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Email</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Role</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Sent</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Expires</th>
                  {canManage && <th className="text-right px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {invitations.map((inv) => (
                  <tr key={inv.id} className="border-b border-background-100 last:border-0">
                    <td className="px-4 py-3 text-sm font-medium text-foreground-900">{inv.displayName}</td>
                    <td className="px-4 py-3 text-sm text-foreground-500">{inv.emailNormalized}</td>
                    <td className="px-4 py-3"><span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-secondary-50 text-secondary-700">{GARAGE_ROLE_LABELS[inv.role]}</span></td>
                    <td className="px-4 py-3 text-sm text-foreground-500">
                      {inv.sentAt ? new Date(inv.sentAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Not sent'}
                      {inv.sendCount > 1 && <span className="text-foreground-400 ml-1">(×{inv.sendCount})</span>}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground-500">{new Date(inv.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td>
                    {canManage && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={async () => {
                            const { data: { session } } = await supabase.auth.getSession();
                            if (!session) return;
                            await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/resend-garage-member-invitation`, {
                              method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
                              body: JSON.stringify({ invitation_id: inv.id }),
                            });
                            loadData();
                          }} className="px-2 py-1 text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded transition-colors whitespace-nowrap">
                            Resend
                          </button>
                          <button onClick={async () => {
                            if (!confirm('Revoke this invitation?')) return;
                            const { data: { session } } = await supabase.auth.getSession();
                            if (!session) return;
                            await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/revoke-garage-member-invitation`, {
                              method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
                              body: JSON.stringify({ invitation_id: inv.id }),
                            });
                            loadData();
                          }} className="px-2 py-1 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors whitespace-nowrap">
                            Revoke
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <InviteMemberModal open={inviteOpen} onClose={() => setInviteOpen(false)} onDone={loadData} isOwner={isOwner} isManager={isManager} />
      {manageTarget && (
        <ManageMemberModal member={manageTarget} open={!!manageTarget} onClose={() => setManageTarget(null)} onDone={loadData}
          actorRole={user?.garageRole || 'manager'} actorMemberId={''} />
      )}
    </div>
  );
}