import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisation, adminAttachLocation, adminDetachLocation } from '@/lib/dataClient';
import type { GarageOrganisation, OrganisationLocation, OrganisationMembership } from '@/types/network';
import { ORG_ROLE_LABELS } from '@/types/network';

export default function AdminNetworkDetailPage() {
  const { organisationId } = useParams<{ organisationId: string }>();
  const [organisation, setOrganisation] = useState<(GarageOrganisation & { locations: OrganisationLocation[]; memberships: OrganisationMembership[] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAttach, setShowAttach] = useState(false);
  const [attachGarageId, setAttachGarageId] = useState('');
  const [attachDisplayName, setAttachDisplayName] = useState('');

  useEffect(() => {
    if (!organisationId) return;
    async function load() {
      try {
        const org = await getOrganisation(organisationId);
        setOrganisation(org);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [organisationId]);

  async function handleAttach() {
    if (!organisationId || !attachGarageId) return;
    try {
      await adminAttachLocation({ organisationId, garageId: attachGarageId, displayName: attachDisplayName });
      setShowAttach(false);
      setAttachGarageId('');
      setAttachDisplayName('');
      const org = await getOrganisation(organisationId);
      setOrganisation(org);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleDetach(garageId: string) {
    if (!organisationId) return;
    try {
      await adminDetachLocation(organisationId, garageId);
      const org = await getOrganisation(organisationId);
      setOrganisation(org);
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading organisation...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!organisation) return <ErrorState message="Organisation not found" />;

  return (
    <div className="max-w-5xl mx-auto">
      <Link to="/admin/networks" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Networks</Link>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">{organisation.name}</h1>
          {organisation.legalName && <p className="text-sm text-foreground-500">{organisation.legalName}</p>}
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${organisation.status === 'active' ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>{organisation.status}</span>
      </div>

      {/* Locations */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-foreground-900">Locations ({organisation.locations.length})</h2>
          <button onClick={() => setShowAttach(true)} className="px-3 py-1.5 bg-primary-500 text-background-50 rounded-md text-xs font-medium hover:bg-primary-600 whitespace-nowrap">Attach Location</button>
        </div>

        {showAttach && (
          <div className="mb-4 p-4 bg-background-100 rounded-md">
            <div className="flex items-center gap-3">
              <input value={attachGarageId} onChange={(e) => setAttachGarageId(e.target.value)} className="flex-1 px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Garage ID" />
              <input value={attachDisplayName} onChange={(e) => setAttachDisplayName(e.target.value)} className="flex-1 px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Display Name" />
              <button onClick={handleAttach} className="px-4 py-2 bg-primary-600 text-background-50 rounded-md text-sm font-medium hover:bg-primary-700 whitespace-nowrap">Attach</button>
              <button onClick={() => setShowAttach(false)} className="px-4 py-2 text-sm text-foreground-600 whitespace-nowrap">Cancel</button>
            </div>
          </div>
        )}

        {organisation.locations.length === 0 ? (
          <p className="text-sm text-foreground-500">No locations attached.</p>
        ) : (
          <div className="space-y-2">
            {organisation.locations.map((loc) => (
              <div key={loc.id} className="flex items-center justify-between p-3 bg-background-100 rounded-md">
                <div>
                  <span className="text-sm font-medium text-foreground-800">{loc.displayName || loc.garageName || loc.garageId}</span>
                  {loc.isHeadOffice && <span className="ml-2 px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-xs">HQ</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs ${loc.status === 'active' ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>{loc.status}</span>
                  <button onClick={() => handleDetach(loc.garageId)} className="text-xs text-accent-600 hover:text-accent-700 font-medium whitespace-nowrap">Detach</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Members */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5">
        <h2 className="text-base font-semibold text-foreground-900 mb-4">Members ({organisation.memberships.length})</h2>
        {organisation.memberships.length === 0 ? (
          <p className="text-sm text-foreground-500">No members yet.</p>
        ) : (
          <div className="space-y-2">
            {organisation.memberships.map((m) => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-background-100 rounded-md">
                <div>
                  <span className="text-sm font-medium text-foreground-800">{ORG_ROLE_LABELS[m.role] || m.role}</span>
                  <span className="ml-2 text-xs text-foreground-500">{m.authUserId}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs ${m.status === 'active' ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>{m.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}