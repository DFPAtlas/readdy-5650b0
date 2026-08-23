import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { supabase } from '@/lib/supabase';
import type { AdminGroupEntry, AdminGroupStats } from '@/types/branch';

export default function AdminGarageGroupsPage() {
  const [groups, setGroups] = useState<AdminGroupEntry[]>([]);
  const [stats, setStats] = useState<AdminGroupStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => { loadGroups(); }, []);

  async function loadGroups() {
    setLoading(true);
    setError('');
    try {
      const { data: orgs, error: orgErr } = await supabase
        .from('garage_organisations')
        .select('*')
        .order('created_at', { ascending: false });

      if (orgErr) throw new Error(orgErr.message);

      const entries: AdminGroupEntry[] = [];
      for (const org of orgs || []) {
        // Branch count
        const { count: branchCount } = await supabase
          .from('organisation_locations')
          .select('id', { count: 'exact', head: true })
          .eq('organisation_id', org.id);

        // Member count
        const { count: memberCount } = await supabase
          .from('organisation_memberships')
          .select('id', { count: 'exact', head: true })
          .eq('organisation_id', org.id)
          .eq('status', 'active');

        // Check for owner
        const { count: ownerCount } = await supabase
          .from('organisation_memberships')
          .select('id', { count: 'exact', head: true })
          .eq('organisation_id', org.id)
          .eq('role', 'network_owner')
          .eq('status', 'active');

        // Default branch check
        const { count: defaultCount } = await supabase
          .from('organisation_locations')
          .select('id', { count: 'exact', head: true })
          .eq('organisation_id', org.id)
          .eq('is_head_office', true);

        // Plan info - find any garage linked to this org and check its subscription
        const { data: loc } = await supabase
          .from('organisation_locations')
          .select('garage_id')
          .eq('organisation_id', org.id)
          .limit(1)
          .maybeSingle();

        let planKey = '';
        let subscriptionStatus = '';
        if (loc) {
          const { data: sub } = await supabase
            .from('garage_subscriptions')
            .select('*, billing_plans:garage_subscriptions(billing_plans!inner(plan_key))')
            .eq('garage_id', loc.garage_id)
            .maybeSingle();
          planKey = sub?.plan_key || '';
          subscriptionStatus = sub?.access_status || '';
        }

        entries.push({
          id: org.id,
          name: org.name,
          status: org.status,
          branchCount: branchCount || 0,
          memberCount: memberCount || 0,
          planKey,
          subscriptionStatus,
          hasOwner: (ownerCount || 0) > 0,
          hasDefaultBranch: (defaultCount || 0) > 0,
          orphanedRecords: 0,
          lastActivity: org.updated_at,
          createdAt: org.created_at,
        });
      }

      setGroups(entries);
      setStats({
        totalGroups: entries.length,
        totalBranches: entries.reduce((s, g) => s + g.branchCount, 0),
        activeGroups: entries.filter((g) => g.status === 'active').length,
        suspendedGroups: entries.filter((g) => g.status === 'suspended').length,
        networksWithoutOwner: entries.filter((g) => !g.hasOwner).length,
        archivedBranchesWithActiveWork: 0,
        orphanedRecordCount: 0,
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const filtered = filter === 'all' ? groups :
    filter === 'no_owner' ? groups.filter((g) => !g.hasOwner) :
    filter === 'suspended' ? groups.filter((g) => g.status === 'suspended') :
    filter === 'active' ? groups.filter((g) => g.status === 'active') :
    groups;

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading groups...</p></div>;
  if (error) return <ErrorState message={error} onRetry={loadGroups} />;

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-2">Garage Groups</h1>
      <p className="text-sm text-foreground-500 mb-6">Multi-site group oversight and management</p>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Total Groups</p>
            <p className="text-xl font-bold text-foreground-950 font-heading">{stats.totalGroups}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Total Branches</p>
            <p className="text-xl font-bold text-foreground-950 font-heading">{stats.totalBranches}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">No Owner</p>
            <p className={`text-xl font-bold font-heading ${stats.networksWithoutOwner > 0 ? 'text-accent-700' : 'text-foreground-950'}`}>{stats.networksWithoutOwner}</p>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
            <p className="text-xs text-foreground-500 mb-1">Suspended</p>
            <p className="text-xl font-bold text-foreground-950 font-heading">{stats.suspendedGroups}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-2 mb-4">
        {[
          { key: 'all', label: 'All' },
          { key: 'active', label: 'Active' },
          { key: 'no_owner', label: 'No Owner' },
          { key: 'suspended', label: 'Suspended' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filter === f.key ? 'bg-primary-100 text-primary-700' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <i className="ri-building-2-line text-4xl text-foreground-400 mb-3 block"></i>
          <p className="text-foreground-500">No garage groups found.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-100 text-left">
              <tr>
                <th className="px-4 py-3 font-medium text-foreground-700 whitespace-nowrap">Group</th>
                <th className="px-4 py-3 font-medium text-foreground-700 text-center whitespace-nowrap">Branches</th>
                <th className="px-4 py-3 font-medium text-foreground-700 text-center whitespace-nowrap">Members</th>
                <th className="px-4 py-3 font-medium text-foreground-700 whitespace-nowrap">Plan</th>
                <th className="px-4 py-3 font-medium text-foreground-700 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 font-medium text-foreground-700 whitespace-nowrap">Alerts</th>
                <th className="px-4 py-3 font-medium text-foreground-700 whitespace-nowrap">Last Activity</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((g) => (
                <tr key={g.id} className="border-t border-background-200">
                  <td className="px-4 py-3">
                    <Link to={`/admin/networks/${g.id}`} className="font-medium text-foreground-800 hover:text-primary-600 whitespace-nowrap">{g.name}</Link>
                  </td>
                  <td className="px-4 py-3 text-center text-foreground-700 whitespace-nowrap">{g.branchCount}</td>
                  <td className="px-4 py-3 text-center text-foreground-700 whitespace-nowrap">{g.memberCount}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {g.planKey ? (
                      <span className="px-2 py-0.5 bg-secondary-100 text-secondary-700 rounded-full text-xs font-medium capitalize">{g.planKey}</span>
                    ) : (
                      <span className="text-xs text-foreground-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${g.status === 'active' ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>{g.status}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      {!g.hasOwner && <span className="px-1.5 py-0.5 bg-accent-100 text-accent-700 rounded text-[10px] font-medium">No Owner</span>}
                      {!g.hasDefaultBranch && <span className="px-1.5 py-0.5 bg-secondary-100 text-secondary-700 rounded text-[10px] font-medium">No Default</span>}
                      {g.orphanedRecords > 0 && <span className="px-1.5 py-0.5 bg-secondary-200 text-secondary-800 rounded text-[10px] font-medium">Orphaned</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-foreground-500 whitespace-nowrap">{g.lastActivity ? new Date(g.lastActivity).toLocaleDateString('en-GB') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}