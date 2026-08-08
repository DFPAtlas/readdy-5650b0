import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFleetPortalTeam } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetPortalMembership } from '@/types/fleet';
import { FLEET_PORTAL_ROLE_LABELS } from '@/types/fleet';

export default function FleetPortalTeamPage() {
  const [members, setMembers] = useState<FleetPortalMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    try { setLoading(true); setError(''); setMembers(await getFleetPortalTeam()); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <div className="p-4 text-red-600">{error}</div>;

  return (
    <div className="space-y-6 max-w-3xl mx-auto p-4 md:p-6">
      <div>
        <Link to="/fleet" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Dashboard</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Team</h1>
      </div>

      {!members.length ? (
        <EmptyState title="No team members" message="Fleet portal team members will appear here" />
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Role</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Joined</th>
              </tr>
            </thead>
            <tbody>
              {members.map(m => (
                <tr key={m.id} className="border-b border-background-100">
                  <td className="px-4 py-3 font-medium text-foreground-900">{m.displayName || m.email || m.authUserId}</td>
                  <td className="px-4 py-3 text-foreground-700">{FLEET_PORTAL_ROLE_LABELS[m.role] || m.role}</td>
                  <td className="px-4 py-3"><span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${m.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{m.status}</span></td>
                  <td className="px-4 py-3 text-foreground-700">{m.activatedAt ? new Date(m.activatedAt).toLocaleDateString('en-GB') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}