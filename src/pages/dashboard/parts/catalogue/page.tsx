import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listParts, createPart, listStockBalances, listSuppliers } from '@/lib/dataClient';
import type { Part, Supplier } from '@/types';
import { PART_CATEGORIES, PART_CATEGORY_LABELS, PART_UNIT_LABELS, VAT_RATES } from '@/types';

export default function PartsCatalogue() {
  const { user } = useAuth();
  const [parts, setParts] = useState<Part[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', sku: '', category: 'other' as string, unit: 'each', currentCostMinor: 0, defaultSalePriceMinor: 0, vatRateBasisPoints: 2000, trackStock: true, reorderLevelMilli: 1000, reorderQuantityMilli: 5000, defaultSupplierId: '', manufacturer: '', manufacturerPartNumber: '', barcode: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.garageId) return;
    (async () => {
      try {
        const [p, s] = await Promise.all([listParts(user.garageId!), listSuppliers(user.garageId!)]);
        setParts(p); setSuppliers(s);
      } catch (e) { /* silent */ }
      setLoading(false);
    })();
  }, [user?.garageId]);

  async function handleCreate() {
    if (!form.name) { setError('Part name is required'); return; }
    setSaving(true); setError('');
    try {
      await createPart(form);
      setShowCreate(false);
      setForm({ name: '', sku: '', category: 'other', unit: 'each', currentCostMinor: 0, defaultSalePriceMinor: 0, vatRateBasisPoints: 2000, trackStock: true, reorderLevelMilli: 1000, reorderQuantityMilli: 5000, defaultSupplierId: '', manufacturer: '', manufacturerPartNumber: '', barcode: '', description: '' });
      const p = await listParts(user!.garageId!);
      setParts(p);
    } catch (e: any) { setError(e.message); }
    setSaving(false);
  }

  const filtered = parts.filter(p => {
    if (categoryFilter && p.category !== categoryFilter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.sku.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Parts Catalogue</h1>
          <p className="text-sm text-foreground-500 mt-1">{parts.length} active parts</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/parts" className="inline-flex items-center gap-2 px-4 py-2.5 border border-background-200 rounded-md text-sm font-medium text-foreground-700 hover:bg-background-50 transition-colors whitespace-nowrap">
            <i className="ri-arrow-left-line"></i> Dashboard
          </Link>
          <button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
            <i className="ri-add-line"></i> Add Part
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or SKU..." className="flex-1 px-4 py-2.5 border border-background-200 rounded-md text-sm bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-300" />
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="">All Categories</option>
          {PART_CATEGORIES.map(c => <option key={c} value={c}>{PART_CATEGORY_LABELS[c]}</option>)}
        </select>
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-50 border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">SKU</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">Part Name</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Category</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Cost</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600">Sell Price</th>
                <th className="text-right px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-100">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-background-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-foreground-600 whitespace-nowrap">{p.sku}</td>
                  <td className="px-4 py-3">
                    <Link to={`/dashboard/parts/${p.id}`} className="text-sm font-medium text-foreground-900 hover:text-primary-600">{p.name}</Link>
                    {p.manufacturer && <p className="text-xs text-foreground-400">{p.manufacturer} {p.manufacturerPartNumber}</p>}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell"><span className="text-xs px-2 py-0.5 rounded-full bg-secondary-50 text-secondary-700">{PART_CATEGORY_LABELS[p.category]}</span></td>
                  <td className="px-4 py-3 text-right hidden md:table-cell text-foreground-600">£{(p.currentCostMinor / 100).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-foreground-900 font-medium">£{(p.defaultSalePriceMinor / 100).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/dashboard/parts/${p.id}`} className="text-xs text-primary-600 hover:text-primary-700 whitespace-nowrap">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-sm text-foreground-400 py-8 text-center">No parts found</p>}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowCreate(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-lg max-h-[85vh] overflow-y-auto p-6">
            <h2 className="text-lg font-bold text-foreground-950 mb-4">Add New Part</h2>
            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-foreground-600">Part Name *</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">SKU</label><input type="text" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} placeholder="Auto-generated" className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Category</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1">{PART_CATEGORIES.map(c => <option key={c} value={c}>{PART_CATEGORY_LABELS[c]}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">Cost (£)</label><input type="number" step="0.01" value={(form.currentCostMinor / 100)} onChange={e => setForm({...form, currentCostMinor: Math.round(parseFloat(e.target.value || '0') * 100)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Sell Price (£)</label><input type="number" step="0.01" value={(form.defaultSalePriceMinor / 100)} onChange={e => setForm({...form, defaultSalePriceMinor: Math.round(parseFloat(e.target.value || '0') * 100)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              </div>
              <div><label className="text-xs font-medium text-foreground-600">VAT Rate</label><select value={form.vatRateBasisPoints} onChange={e => setForm({...form, vatRateBasisPoints: parseInt(e.target.value)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1">{VAT_RATES.map(v => <option key={v.rate} value={v.rate}>{v.label}</option>)}</select></div>
              <div><label className="text-xs font-medium text-foreground-600">Supplier</label><select value={form.defaultSupplierId} onChange={e => setForm({...form, defaultSupplierId: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1"><option value="">None</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
              <div><label className="text-xs font-medium text-foreground-600">Manufacturer</label><input type="text" value={form.manufacturer} onChange={e => setForm({...form, manufacturer: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div><label className="text-xs font-medium text-foreground-600">Manufacturer Part Number</label><input type="text" value={form.manufacturerPartNumber} onChange={e => setForm({...form, manufacturerPartNumber: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div><label className="text-xs font-medium text-foreground-600">Barcode</label><input type="text" value={form.barcode} onChange={e => setForm({...form, barcode: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={form.trackStock} onChange={e => setForm({...form, trackStock: e.target.checked})} id="trackStock" />
                <label htmlFor="trackStock" className="text-xs font-medium text-foreground-600">Track Stock</label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm text-foreground-700 hover:bg-background-50 whitespace-nowrap">Cancel</button>
              <button onClick={handleCreate} disabled={saving} className="px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap">{saving ? 'Creating...' : 'Create Part'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}