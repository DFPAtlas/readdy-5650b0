import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { GarageMember, GarageMemberInvitation } from '@/types';
import { GARAGE_ROLE_LABELS, PLAN_MEMBER_LIMITS } from '@/types';
import InviteMemberModal from './components/InviteMemberModal';
import ManageMemberModal from './components/ManageMemberModal';
import { Skeleton } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

interface TeamStats {
  active: number;
  pending: number;
  suspended: number;
  limit: number;
  planId: string;
}

export default function TeamPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<GarageMember[]>([]);
  const [invitations, setInvitations] = useState<GarageMemberInvitation[]>([]);
  const [stats, setStats] = useState<TeamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [manageTarget, setManageTarget] = useState<GarageMember | null>(null);
  const [garageName, setGarageName] = useState('');

  const isOwner = user?.garageRole === 'owner';
  const isManager = user?.garageRole === 'manager';
  const canManage = isOwner || isManager;
  const canInvite = isOwner || isManager;

  const loadData = useCallback(async () => {
    if (!user?.garageId) return;
    setLoading(true);
    setError(null);
    try {
      const [membersRes, invitesRes, garageRes, subRes] = await Promise.all([
        supabase.from('garage_members').select('*').eq('garage_id', user.garageId).order('created_at', { ascending: true }),
        supabase.from('garage_member_invitations').select('*').eq('garage_id', user.garageId).in('status', ['pending', 'sent']).order('created_at', { ascending: false }),
        supabase.from('garages').select('name').eq('id', user.garageId).single(),
        supabase.from('garageflow_subscriptions').select('plan_id').eq('garage_id', user.garageId).eq('status', 'active').limit(1),
      ]);

      if (membersRes.error) throw new Error(membersRes.error.message);
      if (invitesRes.error) throw new Error(invitesRes.error.message);

      const rawMembers = (membersRes.data || []) as Record<string, any>[];
      const mappedMembers: GarageMember[] = rawMembers.map((m) => ({
        id: m.id,
        garageId: m.garage_id,
        userId: m.user_id,
        role: m.role,
        status: m.status,
        displayName: m.display_name,
        jobTitle: m.job_title,
        phone: m.phone,
        invitedAt: m.invited_at,
        joinedAt: m.joined_at,
        temporaryAccessExpiry: m.temporary_access_expiry,
        lastRoleChangedAt: m.last_role_changed_at,
        suspendedAt: m.suspended_at,
        suspendedByUserId: m.suspended_by_user_id,
        suspensionReason: m.suspension_reason,
        removedAt: m.removed_at,
        removedByUserId: m.removed_by_user_id,
        removedReason: m.removed_reason,
        createdAt: m.created_at,
        updatedAt: m.updated_at,
      }));

      const rawInvites = (invitesRes.data || []) as Record<string, any>[];
      const mappedInvites: GarageMemberInvitation[] = rawInvites.map((inv) => ({
        id: inv.id,
        garageId: inv.garage_id,
        emailNormalized: inv.email_normalized,
        displayName: inv.display_name,
        role: inv.role,
        jobTitle: inv.job_title,
        status: inv.status,
        expiresAt: inv.expires_at,
        createdByUserId: inv.created_by_user_id,
        sendCount: inv.send_count ?? 1,
        sentAt: inv.sent_at,
        firstViewedAt: inv.first_viewed_at,
        acceptedAt: inv.accepted_at,
        revokedAt: inv.revoked_at,
        revokedByUserId: inv.revoked_by_user_id,
        supersededById: inv.superseded_by_id,
        createdAt: inv.created_at,
        updatedAt: inv.updated_at,
      }));

      setMembers(mappedMembers);
      setInvitations(mappedInvites);

      if (garageRes.data) setGarageName(garageRes.data.name || '');

      const planId = (subRes.data && subRes.data.length > 0) ? (subRes.data[0].plan_id || 'starter') : 'starter';
      const limit = PLAN_MEMBER_LIMITS[planId] ?? 2;

      setStats({
        active: mappedMembers.filter((m) => m.status === 'active').length,
        pending: mappedInvites.length,
        suspended: mappedMembers.filter((m) => m.status === 'suspended').length,
        limit,
        planId,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load team data');
    } finally {
      setLoading(false);
    }
  }, [user?.garageId]);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = members.filter((m) => {
    if (m.status === 'removed') return false;
    const matchSearch = !search || m.displayName.toLowerCase().includes(search.toLowerCase()) || (m.jobTitle && m.jobTitle.toLowerCase().includes(search.toLowerCase()));
    const matchRole = roleFilter === 'all' || m.role === roleFilter;
    const matchStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const usedSlots = (stats?.active ?? 0) + (stats?.pending ?? 0) + (stats?.suspended ?? 0);
  const remainingSlots = Math.max(0, (stats?.limit ?? 2) - usedSlots);
  const isFull = stats ? (stats.limit < 999 && remainingSlots <= 0) : false;

  if (loading) return <Skeleton type="card" rows={4} />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">
            Your GarageFlow Team
          </h1>
          <p className="mt-1 text-sm text-foreground-500">
            Invite your workshop and office team, control access and see who has joined your garage.
          </p>
        </div>
        {canInvite && (
          <button
            onClick={() => setInviteOpen(true)}
            disabled={isFull}
            className="px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 disabled:bg-foreground-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <i className="ri-user-add-line mr-1.5" aria-hidden="true"></i>
            Invite Team Member
          </button>
        )}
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

      {isFull && canInvite && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <i className="ri-error-warning-line text-amber-600 text-lg shrink-0" aria-hidden="true"></i>
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-800">
              You have reached the team-member limit for your GarageFlow plan.
            </p>
            <a href="/pricing" className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-0.5 inline-block">
              View plans and upgrade &rarr;
            </a>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm" aria-hidden="true"></i>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or job title..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-300"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-200"
        >
          <option value="all">All roles</option>
          {Object.entries(GARAGE_ROLE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-200"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="invited">Invited</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-background-50 border border-background-200 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-background-200 bg-background-100/50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Team member</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Role</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Job title</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Date</th>
              {canManage && <th className="text-right px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={canManage ? 6 : 5} className="px-4 py-10 text-center text-sm text-foreground-500">
                  {search || roleFilter !== 'all' || statusFilter !== 'all'
                    ? 'No team members match your filters.'
                    : 'No team members yet. Invite your first team member.'}
                </td>
              </tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id} className="border-b border-background-100 last:border-0 hover:bg-background-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-foreground-900">{m.displayName}</p>
                    {m.temporaryAccessExpiry && (
                      <span className="inline-block mt-0.5 px-1.5 py-0.5 text-xs font-medium rounded bg-amber-50 text-amber-700">
                        Temporary
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
                      m.role === 'owner' ? 'bg-primary-50 text-primary-700' :
                      m.role === 'manager' ? 'bg-accent-50 text-accent-700' :
                      'bg-secondary-50 text-secondary-700'
                    }`}>
                      {GARAGE_ROLE_LABELS[m.role]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-600">{m.jobTitle || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      m.status === 'active' ? 'text-green-700' :
                      m.status === 'invited' ? 'text-amber-600' :
                      'text-foreground-500'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        m.status === 'active' ? 'bg-green-500' :
                        m.status === 'invited' ? 'bg-amber-500' :
                        'bg-foreground-400'
                      }`}></span>
                      {m.status === 'active' ? 'Active' : m.status === 'invited' ? 'Invited' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-500">
                    {m.joinedAt
                      ? new Date(m.joinedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                      : m.invitedAt
                        ? `Invited ${new Date(m.invitedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
                        : '—'}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {(m.role !== 'owner' || (isOwner && m.id !== manageTarget?.id)) && (
                          <button
                            onClick={() => setManageTarget(m)}
                            className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-500 hover:text-foreground-800 hover:bg-background-100 transition-colors"
                            aria-label={`Manage ${m.displayName}`}
                            title="Manage member"
                          >
                            <i className="ri-more-2-fill text-lg"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-background-50 border border-background-200 rounded-xl p-8 text-center text-sm text-foreground-500">
            {search || roleFilter !== 'all' || statusFilter !== 'all'
              ? 'No team members match your filters.'
              : 'No team members yet. Invite your first team member.'}
          </div>
        ) : (
          filtered.map((m) => (
            <div key={m.id} className="bg-background-50 border border-background-200 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground-900">{m.displayName}</p>
                  {m.jobTitle && <p className="text-xs text-foreground-500">{m.jobTitle}</p>}
                </div>
                <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
                  m.status === 'active' ? 'bg-green-50 text-green-700' :
                  m.status === 'invited' ? 'bg-amber-50 text-amber-700' :
                  'bg-foreground-100 text-foreground-600'
                }`}>
                  {m.status === 'active' ? 'Active' : m.status === 'invited' ? 'Invited' : 'Suspended'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
                  m.role === 'owner' ? 'bg-primary-50 text-primary-700' :
                  m.role === 'manager' ? 'bg-accent-50 text-accent-700' :
                  'bg-secondary-50 text-secondary-700'
                }`}>
                  {GARAGE_ROLE_LABELS[m.role]}
                </span>
                <span className="text-xs text-foreground-500">
                  {m.joinedAt
                    ? `Joined ${new Date(m.joinedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
                    : m.invitedAt
                      ? `Invited ${new Date(m.invitedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
                      : ''}
                </span>
              </div>
              {canManage && m.role !== 'owner' && (
                <button
                  onClick={() => setManageTarget(m)}
                  className="self-end px-3 py-1.5 text-xs font-medium text-foreground-600 hover:text-foreground-800 hover:bg-background-100 rounded-md transition-colors"
                >
                  Manage
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Pending Invitations Section */}
      {invitations.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading mb-4">
            Pending Invitations ({invitations.length})
          </h2>
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
            <div className="hidden md:block">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100/50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Name</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Email</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Role</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Expires</th>
                    {canManage && <th className="text-right px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {invitations.map((inv) => (
                    <tr key={inv.id} className="border-b border-background-100 last:border-0">
                      <td className="px-4 py-3 text-sm font-medium text-foreground-900">{inv.displayName}</td>
                      <td className="px-4 py-3 text-sm text-foreground-500">{inv.emailNormalized}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-secondary-50 text-secondary-700">
                          {GARAGE_ROLE_LABELS[inv.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          inv.status === 'sent' ? 'text-green-600' : 'text-amber-600'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${inv.status === 'sent' ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                          {inv.status === 'sent' ? 'Sent' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground-500">
                        {new Date(inv.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                      </td>
                      {canManage && (
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <ResendButton invitationId={inv.id} onDone={loadData} />
                            <RevokeButton invitationId={inv.id} onDone={loadData} />
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile invitations */}
            <div className="md:hidden divide-y divide-background-100">
              {invitations.map((inv) => (
                <div key={inv.id} className="p-4 flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-semibold text-foreground-900">{inv.displayName}</p>
                      <p className="text-xs text-foreground-500">{inv.emailNormalized}</p>
                    </div>
                    <span className={`text-xs font-medium ${inv.status === 'sent' ? 'text-green-600' : 'text-amber-600'}`}>
                      {inv.status === 'sent' ? 'Sent' : 'Pending'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-secondary-50 text-secondary-700">{GARAGE_ROLE_LABELS[inv.role]}</span>
                    <span className="text-xs text-foreground-500">Expires {new Date(inv.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                  </div>
                  {canManage && (
                    <div className="flex gap-2 mt-1">
                      <ResendButton invitationId={inv.id} onDone={loadData} />
                      <RevokeButton invitationId={inv.id} onDone={loadData} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <InviteMemberModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onDone={loadData}
        isOwner={isOwner}
        isManager={isManager}
      />

      {manageTarget && (
        <ManageMemberModal
          member={manageTarget}
          open={!!manageTarget}
          onClose={() => setManageTarget(null)}
          onDone={loadData}
          actorRole={user?.garageRole || 'manager'}
          actorMemberId={''}
        />
      )}
    </div>
  );
}

function ResendButton({ invitationId, onDone }: { invitationId: string; onDone: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleResend = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const functionUrl = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/resend-garage-member-invitation`;
      const res = await fetch(functionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ invitation_id: invitationId }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || 'Failed to resend invitation');
        return;
      }
      onDone();
    } catch (err: any) {
      alert(err.message || 'Failed to resend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleResend}
      disabled={loading}
      className="px-2.5 py-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-md transition-colors disabled:opacity-50 whitespace-nowrap"
    >
      {loading ? 'Sending...' : 'Resend'}
    </button>
  );
}

function RevokeButton({ invitationId, onDone }: { invitationId: string; onDone: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleRevoke = async () => {
    if (!confirm('Are you sure you want to revoke this invitation?')) return;
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const functionUrl = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/revoke-garage-member-invitation`;
      const res = await fetch(functionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ invitation_id: invitationId }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || 'Failed to revoke invitation');
        return;
      }
      onDone();
    } catch (err: any) {
      alert(err.message || 'Failed to revoke');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleRevoke}
      disabled={loading}
      className="px-2.5 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50 whitespace-nowrap"
    >
      {loading ? 'Revoking...' : 'Revoke'}
    </button>
  );
}