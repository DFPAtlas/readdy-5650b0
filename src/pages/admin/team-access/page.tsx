import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { GARAGE_ROLE_LABELS } from '@/types';
import { Skeleton } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

interface GarageTeamInfo {
  garageId: string;
  garageName: string;
  activeMembers: number;
  suspendedMembers: number;
  pendingInvitations: number;
  hasOwner: boolean;
  tempAccessCount: number;
  lastActivity?: string;
}

export default function AdminTeamAccessPage() {
  const [garages, setGarages] = useState<GarageTeamInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'no_owner' | 'temp_access' | 'suspended'>('all');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: allGarages, error: gErr } = await supabase.from('garages').select('id, name, status').eq('status', 'active');
      if (gErr) throw new Error(gErr.message);

      const result: GarageTeamInfo[] = [];

      for (const g of allGarages || []) {
        const [membersRes, invitesRes] = await Promise.all([
          supabase.from('garage_members').select('id, role, status, temporary_access_expiry, updated_at').eq('garage_id', g.id).order('updated_at', { ascending: false }),
          supabase.from('garage_member_invitations').select('id').eq('garage_id', g.id).in('status', ['pending', 'sent']),
        ]);

        const members = membersRes.data || [];
        const activeMembers = members.filter((m: any) => m.status === 'active');
        const suspendedMembers = members.filter((m: any) => m.status === 'suspended');
        const hasOwner = activeMembers.some((m: any) => m.role === 'owner');
        const tempAccess = activeMembers.filter((m: any) => m.temporary_access_expiry && new Date(m.temporary_access_expiry) > new Date());
        const lastActivity = members.length > 0 ? (membersRes.data || [])[0]?.updated_at : null;

        result.push({
          garageId: g.id,
          garageName: g.name,
          activeMembers: activeMembers.length,
          suspendedMembers: suspendedMembers.length,
          pendingInvitations: (invitesRes.data || []).length,
          hasOwner,
          tempAccessCount: tempAccess.length,
          lastActivity,
        });
      }

      setGarages(result);
    } catch (err: any) {
      setError(err.message || 'Failed to load team access data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = garages.filter((g) => {
    switch (filter) {
      case 'no_owner': return !g.hasOwner && g.activeMembers > 0;
      case 'temp_access': return g.tempAccessCount > 0;
      case 'suspended': return g.suspendedMembers > 0;
      default: return true;
    }
  });

  const stats = {
    total: garages.length,
    noOwner: garages.filter((g) => !g.hasOwner && g.activeMembers > 0).length,
    withTempAccess: garages.filter((g) => g.tempAccessCount > 0).length,
    withSuspended: garages.filter((g) => g.suspendedMembers > 0).length,
  };

  if (loading) return <Skeleton type="card" rows={5} />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-foreground-500 uppercase tracking-wider mb-1">Admin</p>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Team Access Overview</h1>
        <p className="mt-1 text-sm text-foreground-500">Monitor team access across all garages — spot orphaned memberships, missing owners, and security concerns.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-foreground-950">{stats.total}</p>
          <p className="text-xs text-foreground-500">Active garages</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className={`text-2xl font-bold ${stats.noOwner > 0 ? 'text-accent-600' : 'text-primary-600'}`}>{stats.noOwner}</p>
          <p className="text-xs text-foreground-500">No active owner</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-secondary-600">{stats.withTempAccess}</p>
          <p className="text-xs text-foreground-500">With temp access</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-2xl font-bold text-foreground-500">{stats.withSuspended}</p>
          <p className="text-xs text-foreground-500">With suspended members</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[
          { key: 'all', label: 'All' },
          { key: 'no_owner', label: 'No Owner' },
          { key: 'temp_access', label: 'Temp Access' },
          { key: 'suspended', label: 'Suspended' },
        ].map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key as any)}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${
              filter === f.key ? 'bg-primary-50 text-primary-700' : 'text-foreground-500 hover:text-foreground-700 hover:bg-background-100'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-background-200 bg-background-100/50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Garage</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Active</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Suspended</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Pending</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Owner</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Temp</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider">Last Active</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-foreground-500">No garages match this filter.</td></tr>
            ) : (
              filtered.map((g) => (
                <tr key={g.garageId} className="border-b border-background-100 last:border-0 hover:bg-background-50 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-foreground-900">{g.garageName}</td>
                  <td className="px-4 py-3 text-sm text-foreground-600">{g.activeMembers}</td>
                  <td className="px-4 py-3">
                    {g.suspendedMembers > 0 ? (
                      <span className="text-sm font-medium text-foreground-600">{g.suspendedMembers}</span>
                    ) : <span className="text-sm text-foreground-400">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    {g.pendingInvitations > 0 ? (
                      <span className="text-sm font-medium text-secondary-600">{g.pendingInvitations}</span>
                    ) : <span className="text-sm text-foreground-400">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    {g.hasOwner ? (
                      <span className="inline-flex items-center gap-1 text-sm text-primary-700"><span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>Yes</span>
                    ) : g.activeMembers === 0 ? (
                      <span className="text-sm text-foreground-400">Empty</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-sm text-accent-600"><span className="w-1.5 h-1.5 rounded-full bg-accent-500"></span>Missing</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {g.tempAccessCount > 0 ? (
                      <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-secondary-50 text-secondary-700">{g.tempAccessCount}</span>
                    ) : <span className="text-sm text-foreground-400">—</span>}
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-500">
                    {g.lastActivity ? new Date(g.lastActivity).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}