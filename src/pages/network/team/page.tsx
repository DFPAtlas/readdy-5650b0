import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, getNetworkTeam, inviteNetworkMember, removeNetworkMember, updateNetworkMemberRole } from '@/lib/dataClient';
import type { GarageOrganisation, OrganisationMembership } from '@/types/network';
import { ORG_ROLE_LABELS } from '@/types/network';

export default function NetworkTeamPage() {
  const [organisations, setOrganisations] = useState<GarageOrganisation[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [members, setMembers] = useState<OrganisationMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('location_staff');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const orgs = await getOrganisations();
        if (cancelled) return;
        setOrganisations(orgs);
        if (orgs.length > 0) {
          setSelectedOrgId(orgs[0].id);
          const mems = await getNetworkTeam(orgs[0].id);
          if (!cancelled) setMembers(mems);
        }
      } catch (e: any) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  async function handleInvite() {
    if (!inviteEmail.trim() || !selectedOrgId) return;
    setInviting(true);
    try {
      await inviteNetworkMember({ organisationId: selectedOrgId, email: inviteEmail.trim(), role: inviteRole });
      const mems = await getNetworkTeam(selectedOrgId);
      setMembers(mems);
      setShowInvite(false);
      setInviteEmail('');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setInviting(false);
    }
  }

  async function handleRemove(membershipId: string) {
    try {
      await removeNetworkMember(membershipId, selectedOrgId);
      setMembers(members.filter((m) => m.id !== membershipId));
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading team...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Team</h1>
        </div>
        <button onClick={() => setShowInvite(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
          <i className="ri-user-add-line mr-1"></i> Invite Member
        </button>
      </div>

      {/* Invite modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Invite Network Member</h2>
            <div className="space-y-3">
              <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Email address" />
              <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50">
                {Object.entries(ORG_ROLE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </div>
            <div className="flex items-center justify-end gap-3 mt-4">
              <button onClick={() => setShowInvite(false)} className="px-4 py-2 text-sm text-foreground-600 hover:text-foreground-800 whitespace-nowrap">Cancel</button>
              <button onClick={handleInvite} disabled={inviting || !inviteEmail.trim()} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap">
                {inviting ? 'Sending...' : 'Send Invitation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {members.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <i className="ri-group-line text-4xl text-foreground-400 mb-3 block"></i>
          <p className="text-foreground-500">No team members yet.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-100 text-left">
              <tr>
                <th className="px-4 py-3 font-medium text-foreground-700">Role</th>
                <th className="px-4 py-3 font-medium text-foreground-700">Status</th>
                <th className="px-4 py-3 font-medium text-foreground-700">Assigned Locations</th>
                <th className="px-4 py-3 font-medium text-foreground-700">Joined</th>
                <th className="px-4 py-3 font-medium text-foreground-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="border-t border-background-200">
                  <td className="px-4 py-3 font-medium text-foreground-800">{ORG_ROLE_LABELS[m.role] || m.role}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${m.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{m.status}</span></td>
                  <td className="px-4 py-3 text-foreground-500">{(m.locations || []).map((l: any) => l.garageName || l.garageId).join(', ') || 'All'}</td>
                  <td className="px-4 py-3 text-foreground-500">{new Date(m.joinedAt).toLocaleDateString('en-GB')}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleRemove(m.id)} className="text-xs text-red-600 hover:text-red-700 font-medium whitespace-nowrap">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}