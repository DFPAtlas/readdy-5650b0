import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, searchNetworkVehicles, listVehicleLinks, createVehicleLink } from '@/lib/dataClient';
import type { GarageOrganisation, NetworkVehicleSearchResult, OrganisationVehicleLink } from '@/types/network';

export default function NetworkVehiclesPage() {
  const [organisations, setOrganisations] = useState<GarageOrganisation[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NetworkVehicleSearchResult[]>([]);
  const [links, setLinks] = useState<OrganisationVehicleLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    async function load() {
      const orgs = await getOrganisations();
      setOrganisations(orgs);
      if (orgs.length > 0) {
        setSelectedOrgId(orgs[0].id);
        const l = await listVehicleLinks(orgs[0].id);
        setLinks(l);
      }
    }
    load();
  }, []);

  async function handleSearch() {
    if (!query.trim() || !selectedOrgId) return;
    setLoading(true);
    try {
      const res = await searchNetworkVehicles(selectedOrgId, query.trim());
      setResults(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function toggleSelect(id: string) {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  async function handleLink() {
    if (selected.length < 2 || !selectedOrgId) return;
    const registration = results.find((r) => r.id === selected[0])?.registration?.replace(/\s/g, '').toUpperCase() || '';
    const garageIds = results.filter((r) => selected.includes(r.id)).map((r) => r.garageId);
    try {
      await createVehicleLink({ organisationId: selectedOrgId, vehicleIds: selected, garageIds, registrationNormalised: registration });
      setSelected([]);
      const l = await listVehicleLinks(selectedOrgId);
      setLinks(l);
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (organisations.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Vehicle Search</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <p className="text-foreground-500">No network access available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Vehicle Search</h1>

      <div className="flex gap-3 mb-6">
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} className="flex-1 px-4 py-2 border border-background-200 rounded-md text-sm bg-background-50" placeholder="Search by registration, make or model..." />
        <button onClick={handleSearch} disabled={loading} className="px-5 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={handleSearch} />}

      {results.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-foreground-900">Results ({results.length})</h2>
            {selected.length >= 2 && (
              <button onClick={handleLink} className="px-4 py-1.5 bg-secondary-500 text-background-50 rounded-md text-xs font-medium hover:bg-secondary-600 transition-colors whitespace-nowrap">Link Selected ({selected.length})</button>
            )}
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-background-100 text-left"><tr><th className="px-4 py-3 w-10"></th><th className="px-4 py-3 font-medium text-foreground-700">Registration</th><th className="px-4 py-3 font-medium text-foreground-700">Make</th><th className="px-4 py-3 font-medium text-foreground-700">Model</th><th className="px-4 py-3 font-medium text-foreground-700">Location</th></tr></thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} className="border-t border-background-200">
                    <td className="px-4 py-3"><input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleSelect(r.id)} className="w-4 h-4 rounded border-background-300" /></td>
                    <td className="px-4 py-3 font-medium text-foreground-800">{r.registration}</td>
                    <td className="px-4 py-3 text-foreground-500">{r.make || '-'}</td>
                    <td className="px-4 py-3 text-foreground-500">{r.model || '-'}</td>
                    <td className="px-4 py-3 text-foreground-500">{r.garages?.name || r.garageId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {links.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-foreground-900 mb-3">Linked Vehicles</h2>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4">
            <div className="space-y-2">
              {links.map((link) => (
                <div key={link.id} className="flex items-center justify-between p-2 bg-background-100 rounded">
                  <span className="text-sm font-medium text-foreground-800">{link.registrationNormalised}</span>
                  <span className="text-xs text-foreground-500">{(link.members || []).length} locations</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}