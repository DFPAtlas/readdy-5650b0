import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { adminGetNetworks, adminCreateOrganisation } from '@/lib/dataClient';
import type { GarageOrganisation } from '@/types/network';

export default function AdminNetworksPage() {
  const [networks, setNetworks] = useState<GarageOrganisation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newOrg, setNewOrg] = useState({ name: '', legalName: '', primaryContactName: '', primaryContactEmail: '', billingReference: '' });

  useEffect(() => {
    async function load() {
      try {
        const n = await adminGetNetworks();
        setNetworks(n);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleCreate() {
    try {
      await adminCreateOrganisation(newOrg);
      setShowCreate(false);
      setNewOrg({ name: '', legalName: '', primaryContactName: '', primaryContactEmail: '', billingReference: '' });
      const n = await adminGetNetworks();
      setNetworks(n);
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading networks...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Network Organisations</h1>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
          <i className="ri-add-line mr-1"></i> New Organisation
        </button>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Create Organisation</h2>
            <div className="space-y-3">
              <input value={newOrg.name} onChange={(e) => setNewOrg({...newOrg, name: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Organisation Name" />
              <input value={newOrg.legalName} onChange={(e) => setNewOrg({...newOrg, legalName: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Legal Name" />
              <input value={newOrg.primaryContactName} onChange={(e) => setNewOrg({...newOrg, primaryContactName: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Contact Name" />
              <input value={newOrg.primaryContactEmail} onChange={(e) => setNewOrg({...newOrg, primaryContactEmail: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Contact Email" />
              <input value={newOrg.billingReference} onChange={(e) => setNewOrg({...newOrg, billingReference: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Billing Reference" />
            </div>
            <div className="flex items-center justify-end gap-3 mt-4">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm text-foreground-600 whitespace-nowrap">Cancel</button>
              <button onClick={handleCreate} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">Create</button>
            </div>
          </div>
        </div>
      )}

      {networks.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <i className="ri-building-2-line text-4xl text-foreground-400 mb-3 block"></i>
          <p className="text-foreground-500">No network organisations created yet.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-100 text-left">
              <tr>
                <th className="px-4 py-3 font-medium text-foreground-700">Name</th>
                <th className="px-4 py-3 font-medium text-foreground-700">Status</th>
                <th className="px-4 py-3 font-medium text-foreground-700">Locations</th>
                <th className="px-4 py-3 font-medium text-foreground-700">Members</th>
                <th className="px-4 py-3 font-medium text-foreground-700">Contact</th>
                <th className="px-4 py-3 font-medium text-foreground-700">Created</th>
              </tr>
            </thead>
            <tbody>
              {networks.map((n) => (
                <tr key={n.id} className="border-t border-background-200">
                  <td className="px-4 py-3">
                    <Link to={`/admin/networks/${n.id}`} className="font-medium text-primary-600 hover:text-primary-700">{n.name}</Link>
                  </td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${n.status === 'active' ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>{n.status}</span></td>
                  <td className="px-4 py-3 text-foreground-600">{n.locationCount || 0}</td>
                  <td className="px-4 py-3 text-foreground-600">{n.memberCount || 0}</td>
                  <td className="px-4 py-3 text-foreground-500">{n.primaryContactName || '-'}</td>
                  <td className="px-4 py-3 text-foreground-500">{new Date(n.createdAt).toLocaleDateString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}