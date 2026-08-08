import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, getOrganisationLocations } from '@/lib/dataClient';
import type { GarageOrganisation, OrganisationLocation } from '@/types/network';

export default function LocationDetailPage() {
  const { locationId } = useParams<{ locationId: string }>();
  const [organisation, setOrganisation] = useState<GarageOrganisation | null>(null);
  const [location, setLocation] = useState<OrganisationLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const orgs = await getOrganisations();
        if (cancelled || orgs.length === 0) return;
        const orgId = orgs[0].id;
        const locs = await getOrganisationLocations(orgId);
        if (cancelled) return;
        setOrganisation(orgs[0]);
        const found = locs.find((l: any) => l.garage_id === locationId);
        setLocation(found || null);
      } catch (e: any) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [locationId]);

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading location...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!location) return <ErrorState message="Location not found" />;

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/network/locations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Locations</Link>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">{location.displayName || location.garageName || 'Location Detail'}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 mb-4">Location Info</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-foreground-500">Name</dt><dd className="text-foreground-800 font-medium">{location.garageName || 'Unknown'}</dd></div>
            {location.displayName && <div className="flex justify-between"><dt className="text-foreground-500">Display Name</dt><dd className="text-foreground-800">{location.displayName}</dd></div>}
            {location.locationCode && <div className="flex justify-between"><dt className="text-foreground-500">Code</dt><dd className="text-foreground-800">{location.locationCode}</dd></div>}
            <div className="flex justify-between"><dt className="text-foreground-500">Status</dt><dd><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${location.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{location.status}</span></dd></div>
            <div className="flex justify-between"><dt className="text-foreground-500">Head Office</dt><dd className="text-foreground-800">{location.isHeadOffice ? 'Yes' : 'No'}</dd></div>
            <div className="flex justify-between"><dt className="text-foreground-500">Joined</dt><dd className="text-foreground-800">{new Date(location.joinedAt).toLocaleDateString('en-GB')}</dd></div>
          </dl>
        </div>

        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Link to={`/dashboard/workshop?garage=${location.garageId}`} className="flex items-center gap-2 p-3 bg-background-100 rounded-md text-sm text-foreground-700 hover:bg-secondary-50 transition-colors">
              <i className="ri-tools-line"></i> Open Workshop
            </Link>
            <Link to={`/dashboard/jobs?garage=${location.garageId}`} className="flex items-center gap-2 p-3 bg-background-100 rounded-md text-sm text-foreground-700 hover:bg-secondary-50 transition-colors">
              <i className="ri-file-list-3-line"></i> View Jobs
            </Link>
            <Link to={`/dashboard/customers?garage=${location.garageId}`} className="flex items-center gap-2 p-3 bg-background-100 rounded-md text-sm text-foreground-700 hover:bg-secondary-50 transition-colors">
              <i className="ri-team-line"></i> View Customers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}