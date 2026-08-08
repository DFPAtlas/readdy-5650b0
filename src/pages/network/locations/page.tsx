import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, getOrganisationLocations } from '@/lib/dataClient';
import type { GarageOrganisation, OrganisationLocation } from '@/types/network';

export default function NetworkLocationsPage() {
  const [organisations, setOrganisations] = useState<GarageOrganisation[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [locations, setLocations] = useState<OrganisationLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const orgs = await getOrganisations();
        if (cancelled) return;
        setOrganisations(orgs);
        if (orgs.length > 0) {
          setSelectedOrgId(orgs[0].id);
          const locs = await getOrganisationLocations(orgs[0].id);
          if (!cancelled) setLocations(locs);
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

  async function handleOrgChange(orgId: string) {
    setSelectedOrgId(orgId);
    setLoading(true);
    try {
      const locs = await getOrganisationLocations(orgId);
      setLocations(locs);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading locations...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Locations</h1>
        </div>
        {organisations.length > 1 && (
          <select value={selectedOrgId} onChange={(e) => handleOrgChange(e.target.value)} className="px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50 text-foreground-800">
            {organisations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}
          </select>
        )}
      </div>

      {locations.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <i className="ri-map-pin-line text-4xl text-foreground-400 mb-3 block"></i>
          <p className="text-foreground-500">No locations in this organisation yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {locations.map((loc) => (
            <Link key={loc.id} to={`/network/locations/${loc.garageId}`} className="bg-background-50 border border-background-200 rounded-lg p-5 hover:border-primary-300 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-secondary-100 flex items-center justify-center">
                  <i className="ri-store-2-line text-secondary-600 text-lg"></i>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground-900">{loc.displayName || loc.garageName || 'Unnamed'}</p>
                  {loc.locationCode && <p className="text-xs text-foreground-500">{loc.locationCode}</p>}
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-foreground-500">
                {loc.isHeadOffice && <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">Head Office</span>}
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${loc.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{loc.status}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}