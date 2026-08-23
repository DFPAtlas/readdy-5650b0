import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { GarageMember, GarageMemberInvitation } from '@/types';
import { GARAGE_ROLE_LABELS } from '@/types';
import { Skeleton } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

interface AuditEntry {
  id: string;
  eventType: string;
  safeMetadata: Record<string, any> | null;
  createdAt: string;
  actorName?: string;
  targetName?: string;
}

const TEAM_AUDIT_TYPES = ['invitation_created', 'invitation_accepted', 'role_changed', 'member_suspended', 'member_restored', 'member_removed', 'ownership_transferred', 'temporary_access_set', 'temporary_access_ended'];

export default function SettingsSecurityPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<GarageMember[]>([]);
  const [invitations, setInvitations] = useState<GarageMemberInvitation[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'audit'>('overview');

  const isOwner = user?.garageRole === 'owner';

  const loadData = useCallback(async () => {
    if (!user?.garageId) return;
    setLoading(true);
    setError(null);
    try {
      const [membersRes, invitesRes, auditRes] = await Promise.all([
        supabase.from('garage_members').select('*').eq('garage_id', user.garageId).order('created_at', { ascending: true }),
        supabase.from('garage_member_invitations').select('*').eq('garage_id', user.garageId).in('status', ['pending', 'sent']).order('created_at', { ascending: false }),
        isOwner ? supabase.from('garage_audit_events').select('*').eq('garage_id', user.garageId).in('event_type', TEAM_AUDIT_TYPES).order('created_at', { ascending: false }).limit(50) : Promise.resolve({ data: [], error: null }),
      ]);

      if (membersRes.error) throw new Error(membersRes.error.message);

      setMembers((membersRes.data || []).map((m: any) => ({
        id: m.id, garageId: m.garage_id, userId: m.user_id, role: m.role, status: m.status,
        displayName: m.display_name, jobTitle: m.job_title, phone: m.phone,
        temporaryAccessExpiry: m.temporary_access_expiry,
        lastRoleChangedAt: m.last_role_changed_at,
        suspendedAt: m.suspended_at, suspendedByUserId: m.suspended_by_user_id,
        suspensionReason: m.suspension_reason,
        removedAt: m.removed_at, removedByUserId: m.removed_by_user_id,
        removedReason: m.removed_reason,
        invitedAt: m.invited_at, joinedAt: m.joined_at,
        createdAt: m.created_at, updatedAt: m.updated_at,
      })));

      setInvitations((invitesRes.data || []).map((inv: any) => ({
        id: inv.id, garageId: inv.garage_id, emailNormalized: inv.email_normalized,
        displayName: inv.display_name, role: inv.role, jobTitle: inv.job_title,
        status: inv.status, expiresAt: inv.expires_at,
        createdByUserId: inv.created_by_user_id, sendCount: inv.send_count ?? 1,
        sentAt: inv.sent_at, firstViewedAt: inv.first_viewed_at,
        acceptedAt: inv.accepted_at, revokedAt: inv.revoked_at,
        revokedByUserId: inv.revoked_by_user_id, supersededById: inv.superseded_by_id,
        createdAt: inv.created_at, updatedAt: inv.updated_at,
      })));

      if (auditRes.data) {
        setAuditLog(auditRes.data.map((a: any) => ({
          id: a.id, eventType: a.event_type,
          safeMetadata: a.safe_metadata, createdAt: a.created_at,
        })));
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load security data');
    } finally {
      setLoading(false);
    }
  }, [user?.garageId, isOwner]);

  useEffect(() => { loadData(); }, [loadData]);

  const activeMembers = members.filter((m) => m.status === 'active');
  const suspendedMembers = members.filter((m) => m.status === 'suspended');
  const tempAccessMembers = members.filter((m) => m.status === 'active' && m.temporaryAccessExpiry);

  const eventLabel = (t: string): string => {
    const map: Record<string, string> = {
      invitation_created: 'Invitation sent', invitation_accepted: 'Invitation accepted',
      role_changed: 'Role changed', member_suspended: 'Member suspended',
      member_restored: 'Member restored', member_removed: 'Member removed',
      ownership_transferred: 'Ownership transferred', temporary_access_set: 'Temp access set',
      temporary_access_ended: 'Temp access ended',
    };
    return map[t] || t;
  };

  if (loading) return <Skeleton type="card" rows={4} />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-foreground-500 uppercase tracking-wider mb-1">Settings</p>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Security</h1>
        <p className="mt-1 text-sm text-foreground-500">Team access, roles and security audit.</p>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-1 mb-8 border-b border-background-200 pb-0">
        {['General', 'Team', 'Billing', 'Security'].map((tab) => {
          const paths: Record<string, string> = { General: '/dashboard/settings', Team: '/dashboard/settings/team', Billing: '/dashboard/settings/billing', Security: '/dashboard/settings/security' };
          const isActive = tab === 'Security';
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

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-foreground-950">{activeMembers.length}</p>
          <p className="text-xs text-foreground-500">Active members</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-foreground-500">{suspendedMembers.length}</p>
          <p className="text-xs text-foreground-500">Suspended</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-amber-600">{invitations.length}</p>
          <p className="text-xs text-foreground-500">Pending invitations</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-accent-600">{tempAccessMembers.length}</p>
          <p className="text-xs text-foreground-500">Temporary access</p>
        </div>
      </div>

      {/* Tab buttons */}
      <div className="flex gap-1 mb-6">
        <button onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${activeTab === 'overview' ? 'bg-primary-50 text-primary-700' : 'text-foreground-500 hover:text-foreground-700 hover:bg-background-100'}`}>
          Overview
        </button>
        <button onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${activeTab === 'audit' ? 'bg-primary-50 text-primary-700' : 'text-foreground-500 hover:text-foreground-700 hover:bg-background-100'}`}>
          Audit Log
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Active members */}
          <div>
            <h3 className="text-sm font-semibold text-foreground-900 mb-3">Active Members ({activeMembers.length})</h3>
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100/50">
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Name</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Role</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Access</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {activeMembers.map((m) => (
                    <tr key={m.id} className="border-b border-background-100 last:border-0">
                      <td className="px-4 py-2.5 text-sm font-medium text-foreground-900">{m.displayName}</td>
                      <td className="px-4 py-2.5 text-sm text-foreground-600">{GARAGE_ROLE_LABELS[m.role]}</td>
                      <td className="px-4 py-2.5">
                        {m.temporaryAccessExpiry ? (
                          <span className="text-xs font-medium text-amber-700">
                            Expires {new Date(m.temporaryAccessExpiry).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-green-700">Permanent</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-sm text-foreground-500">
                        {m.joinedAt ? new Date(m.joinedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent role changes */}
          {auditLog.filter((a) => ['role_changed', 'ownership_transferred'].includes(a.eventType)).length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-3">Recent Role Changes</h3>
              <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-background-200 bg-background-100/50">
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Event</th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Details</th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLog.filter((a) => ['role_changed', 'ownership_transferred'].includes(a.eventType)).slice(0, 10).map((a) => (
                      <tr key={a.id} className="border-b border-background-100 last:border-0">
                        <td className="px-4 py-2.5">
                          <span className={`text-xs font-medium ${a.eventType === 'ownership_transferred' ? 'text-accent-700' : 'text-primary-700'}`}>
                            {eventLabel(a.eventType)}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-sm text-foreground-600">
                          {a.safeMetadata?.old_role && a.safeMetadata?.new_role ? `${a.safeMetadata.old_role} → ${a.safeMetadata.new_role}` : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-sm text-foreground-500">
                          {new Date(a.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-background-200 bg-background-100/50">
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Event</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Details</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Date</th>
              </tr>
            </thead>
            <tbody>
              {auditLog.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-sm text-foreground-500">No security audit events found.</td></tr>
              ) : (
                auditLog.map((a) => (
                  <tr key={a.id} className="border-b border-background-100 last:border-0">
                    <td className="px-4 py-2.5 text-sm font-medium text-foreground-700">{eventLabel(a.eventType)}</td>
                    <td className="px-4 py-2.5 text-sm text-foreground-500">
                      {a.safeMetadata ? JSON.stringify(a.safeMetadata).slice(0, 80) : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-sm text-foreground-500 whitespace-nowrap">
                      {new Date(a.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}