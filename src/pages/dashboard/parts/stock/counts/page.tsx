import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listInventoryCounts, createInventoryCount, addCountItems } from '@/lib/dataClientInventory';
import { listStockBalances } from '@/lib/dataClient';
import type { InventoryCount, InventoryCountType } from '@/types/inventory';
import { INVENTORY_COUNT_TYPE_LABELS, INVENTORY_COUNT_STATUS_LABELS } from '@/types/inventory';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function InventoryCountsList() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState<InventoryCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ countType: 'full' as InventoryCountType, locationId: '', categoryFilter: '', notes: '' });
  const [creating, setCreating] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setCounts(await listInventoryCounts('')); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const count = await createInventoryCount('', {
        countType: createForm.countType,
        locationId: createForm.locationId || undefined,
        categoryFilter: createForm.categoryFilter || undefined,
        notes: createForm.notes || undefined,
      });
      // Auto-populate items from stock balances
      const balances = await listStockBalances('');
      const items = balances
        .filter((b: any) => {
          if (createForm.locationId && b.stockLocationId !== createForm.locationId) return false;
          if (createForm.categoryFilter && b.partCategory !== createForm.categoryFilter) return false;
          return true;
        })
        .map((b: any) => ({
          partId: b.partId,
          stockLocationId: b.stockLocationId,
          stockBinId: b.stockBinId,
          expectedQuantityMilli: b.onHandMilli,
        }));
      if (items.length > 0) {
        await addCountItems('', { countId: count.id, items });
      }
      setShowCreate(false);
      setCreateForm({ countType: 'full', locationId: '', categoryFilter: '', notes: '' });
      await load();
      navigate(`/dashboard/parts/stock/counts/${count.id}`);
    } catch (e: any) { setError(e.message); }
    finally { setCreating(false); }
  };

  const filtered = statusFilter === 'all' ? counts : counts.filter(c => c.status === statusFilter);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Inventory Counts</h1>
          <p className="mt-1 text-sm text-foreground-500">Manage stock counting, variance review, and adjustment approval</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/dashboard/parts/stock" className="px-3 py-1.5 rounded-full text-sm font-medium bg-background-100 text-foreground-600 hover:bg-background-200 whitespace-nowrap transition-colors">
            <i className="ri-arrow-left-line mr-1"></i> Stock
          </Link>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium whitespace-nowrap hover:bg-primary-600 transition-colors">
            <i className="ri-add-line"></i> New Count
          </button>
        </div>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {['all', 'draft', 'in_progress', 'counting_complete', 'variance_review', 'approved', 'cancelled'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${statusFilter===s?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
            {s === 'all' ? 'All' : INVENTORY_COUNT_STATUS_LABELS[s as keyof typeof INVENTORY_COUNT_STATUS_LABELS]}
          </button>
        ))}
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 w-full max-w-md mx-4 shadow-lg">
            <h3 className="text-lg font-semibold text-foreground-900 mb-4">New Inventory Count</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-foreground-500 mb-1">Count Type</label>
                <select value={createForm.countType} onChange={e => setCreateForm(f => ({ ...f, countType: e.target.value as InventoryCountType }))} className="w-full border border-background-200 rounded-md px-3 py-2 text-sm bg-background-50 text-foreground-900">
                  {Object.entries(INVENTORY_COUNT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-foreground-500 mb-1">Location (optional)</label>
                <input value={createForm.locationId} onChange={e => setCreateForm(f => ({ ...f, locationId: e.target.value }))} placeholder="All locations" className="w-full border border-background-200 rounded-md px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-foreground-500 mb-1">Category Filter (optional)</label>
                <input value={createForm.categoryFilter} onChange={e => setCreateForm(f => ({ ...f, categoryFilter: e.target.value }))} placeholder="e.g. brakes, tyres" className="w-full border border-background-200 rounded-md px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-foreground-500 mb-1">Notes</label>
                <textarea value={createForm.notes} onChange={e => setCreateForm(f => ({ ...f, notes: e.target.value }))} rows={2} className="w-full border border-background-200 rounded-md px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Cancel</button>
              <button onClick={handleCreate} disabled={creating} className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50">
                {creating ? 'Creating...' : 'Create Count'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Counts list */}
      {filtered.length === 0 ? (
        <div className="p-8 text-center bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-sm text-foreground-500 mb-2">No inventory counts found.</p>
          <button onClick={() => setShowCreate(true)} className="text-sm text-accent-600 hover:text-accent-700 font-medium">Start your first count</button>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Count #</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Type</th>
                <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Location</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Created</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Completed</th>
              </tr></thead>
              <tbody>
                {filtered.map((c, i) => (
                  <tr key={c.id} onClick={() => navigate(`/dashboard/parts/stock/counts/${c.id}`)} className={`border-b border-background-100 cursor-pointer hover:bg-background-100 transition-colors ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3 font-medium text-foreground-800">{c.countNumber}</td>
                    <td className="px-4 py-3 text-foreground-600">{INVENTORY_COUNT_TYPE_LABELS[c.countType]}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        c.status === 'approved' ? 'bg-green-100 text-green-700' :
                        c.status === 'counting_complete' || c.status === 'variance_review' ? 'bg-amber-100 text-amber-700' :
                        c.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                        c.status === 'cancelled' ? 'bg-background-200 text-foreground-500' :
                        'bg-background-100 text-foreground-600'
                      }`}>
                        {INVENTORY_COUNT_STATUS_LABELS[c.status as keyof typeof INVENTORY_COUNT_STATUS_LABELS]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-foreground-600">{c.locationName || 'All'}</td>
                    <td className="px-4 py-3 text-foreground-600">{c.createdAt?.slice(0,10)}</td>
                    <td className="px-4 py-3 text-foreground-600">{c.completedAt?.slice(0,10) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}