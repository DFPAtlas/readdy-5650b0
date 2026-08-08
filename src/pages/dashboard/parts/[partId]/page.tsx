import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getPart, listStockBalances, listStockMovements, updatePart, listSuppliers, listSupplierParts, createSupplierPart } from '@/lib/dataClient';
import type { Part, StockBalance, StockMovement, Supplier, SupplierPart as SupPart } from '@/types';
import { PART_CATEGORY_LABELS, PART_UNIT_LABELS, STOCK_MOVEMENT_LABELS, VAT_RATES } from '@/types';

export default function PartDetail() {
  const { partId } = useParams<{ partId: string }>();
  const { user } = useAuth();
  const [part, setPart] = useState<Part | null>(null);
  const [balances, setBalances] = useState<StockBalance[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [supParts, setSupParts] = useState<SupPart[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', currentCostMinor: 0, defaultSalePriceMinor: 0, vatRateBasisPoints: 2000, category: '', reorderLevelMilli: 1000, reorderQuantityMilli: 5000 });
  const [showSupForm, setShowSupForm] = useState(false);
  const [supForm, setSupForm] = useState({ supplierId: '', supplierPartNumber: '', lastCostMinor: 0, standardDeliveryDays: 7 });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.garageId || !partId) return;
    (async () => {
      try {
        const [p, b, m, s, sp] = await Promise.all([
          getPart(user.garageId!, partId), listStockBalances(user.garageId!), listStockMovements(user.garageId!, partId),
          listSuppliers(user.garageId!), listSupplierParts(user.garageId!),
        ]);
        setPart(p); setBalances(b.filter(bal => bal.partId === partId));
        setMovements(m); setSuppliers(s); setSupParts(sp.filter(sp => sp.partId === partId));
        if (p) setEditForm({ name: p.name, currentCostMinor: p.currentCostMinor, defaultSalePriceMinor: p.defaultSalePriceMinor, vatRateBasisPoints: p.vatRateBasisPoints, category: p.category, reorderLevelMilli: p.reorderLevelMilli, reorderQuantityMilli: p.reorderQuantityMilli });
      } catch (e) { /* silent */ }
      setLoading(false);
    })();
  }, [user?.garageId, partId]);

  async function handleSave() {
    if (!part || !user?.garageId) return;
    setError('');
    try {
      const updated = await updatePart(part.id, editForm);
      setPart({ ...part, ...updated });
      setEditing(false);
    } catch (e: any) { setError(e.message); }
  }

  async function handleAddSupPart() {
    if (!user?.garageId || !partId || !supForm.supplierId) { setError('Select a supplier'); return; }
    setError('');
    try {
      await createSupplierPart(user.garageId, { partId, ...supForm });
      setShowSupForm(false);
      const sp = await listSupplierParts(user.garageId);
      setSupParts(sp.filter(s => s.partId === partId));
    } catch (e: any) { setError(e.message); }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;
  if (!part) return <div className="text-center py-12"><p className="text-foreground-500">Part not found</p><Link to="/dashboard/parts/catalogue" className="text-primary-600 text-sm mt-2 inline-block">Back to Catalogue</Link></div>;

  function formatM(m: number) { return (m / 1000).toFixed(m % 1000 === 0 ? 0 : 1); }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard/parts/catalogue" className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-100 transition-colors"><i className="ri-arrow-left-line text-foreground-600"></i></Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-foreground-950 font-heading">{part.name}</h1>
          <p className="text-xs text-foreground-500">{part.sku} · {PART_CATEGORY_LABELS[part.category]}</p>
        </div>
        <button onClick={() => setEditing(!editing)} className="px-3 py-2 border border-background-200 rounded-md text-sm text-foreground-700 hover:bg-background-50 whitespace-nowrap">{editing ? 'Cancel' : 'Edit'}</button>
      </div>

      {error && <div className="p-3 rounded-md bg-red-50 text-red-600 text-sm">{error}</div>}

      {editing ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-6 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-foreground-600">Name</label><input type="text" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
            <div><label className="text-xs font-medium text-foreground-600">Category</label><select value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1">{Object.entries(PART_CATEGORY_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="text-xs font-medium text-foreground-600">Cost (£)</label><input type="number" step="0.01" value={(editForm.currentCostMinor / 100)} onChange={e => setEditForm({...editForm, currentCostMinor: Math.round(parseFloat(e.target.value || '0') * 100)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
            <div><label className="text-xs font-medium text-foreground-600">Sell Price (£)</label><input type="number" step="0.01" value={(editForm.defaultSalePriceMinor / 100)} onChange={e => setEditForm({...editForm, defaultSalePriceMinor: Math.round(parseFloat(e.target.value || '0') * 100)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
            <div><label className="text-xs font-medium text-foreground-600">VAT</label><select value={editForm.vatRateBasisPoints} onChange={e => setEditForm({...editForm, vatRateBasisPoints: parseInt(e.target.value)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1">{VAT_RATES.map(v => <option key={v.rate} value={v.rate}>{v.label}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-foreground-600">Reorder Level</label><input type="number" step="1" value={formatM(editForm.reorderLevelMilli)} onChange={e => setEditForm({...editForm, reorderLevelMilli: Math.round(parseFloat(e.target.value || '0') * 1000)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
            <div><label className="text-xs font-medium text-foreground-600">Reorder Qty</label><input type="number" step="1" value={formatM(editForm.reorderQuantityMilli)} onChange={e => setEditForm({...editForm, reorderQuantityMilli: Math.round(parseFloat(e.target.value || '0') * 1000)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
          </div>
          <button onClick={handleSave} className="px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">Save Changes</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-background-50 border border-background-200 rounded-lg p-4"><span className="text-xs text-foreground-500">Cost Price</span><p className="text-lg font-bold text-foreground-950">£{(part.currentCostMinor / 100).toFixed(2)}</p></div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4"><span className="text-xs text-foreground-500">Sell Price</span><p className="text-lg font-bold text-foreground-950">£{(part.defaultSalePriceMinor / 100).toFixed(2)}</p></div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4"><span className="text-xs text-foreground-500">VAT Rate</span><p className="text-lg font-bold text-foreground-950">{(part.vatRateBasisPoints / 100).toFixed(1)}%</p></div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4"><span className="text-xs text-foreground-500">Margin</span><p className="text-lg font-bold text-foreground-950">{part.currentCostMinor > 0 ? ((part.defaultSalePriceMinor - part.currentCostMinor) / part.currentCostMinor * 100).toFixed(0) : '-'}%</p></div>
        </div>
      )}

      <div className="bg-background-50 border border-background-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-foreground-700 mb-4">Stock Levels</h3>
        {balances.length > 0 ? (
          <div className="space-y-2">
            {balances.map(b => (
              <div key={b.id} className="flex items-center justify-between p-3 bg-background-50 border border-background-200 rounded-md">
                <div>
                  <span className="text-sm font-medium text-foreground-900">{b.locationName || 'Unknown location'}</span>
                  {b.binCode && <span className="text-xs text-foreground-500 ml-2">Bin: {b.binCode}</span>}
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-foreground-600">On Hand: <strong>{formatM(b.onHandMilli)}</strong></span>
                  <span className="text-accent-600">Reserved: <strong>{formatM(b.reservedMilli)}</strong></span>
                  <span className="text-primary-600">Available: <strong>{formatM(b.availableMilli)}</strong></span>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-foreground-400">No stock balances yet</p>}
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground-700">Supplier References</h3>
          <button onClick={() => setShowSupForm(true)} className="text-xs text-primary-600 hover:text-primary-700 whitespace-nowrap">Add Supplier</button>
        </div>
        {supParts.length > 0 ? (
          <div className="space-y-2">
            {supParts.map(sp => {
              const sup = suppliers.find(s => s.id === sp.supplierId);
              return (
                <div key={sp.id} className="flex items-center justify-between p-3 bg-background-50 border border-background-200 rounded-md">
                  <div><span className="text-sm font-medium text-foreground-900">{sup?.name || 'Unknown'}</span><span className="text-xs text-foreground-500 ml-2">{sp.supplierPartNumber}</span></div>
                  <div className="flex items-center gap-3 text-sm text-foreground-600">
                    <span>Cost: £{(sp.lastCostMinor / 100).toFixed(2)}</span>
                    {sp.isPreferred && <span className="text-xs px-2 py-0.5 rounded-full bg-accent-100 text-accent-700">Preferred</span>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : <p className="text-sm text-foreground-400">No supplier references</p>}
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-foreground-700 mb-4">Recent Movements</h3>
        {movements.length > 0 ? (
          <div className="space-y-1">
            {movements.slice(0, 20).map(m => (
              <div key={m.id} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-50 text-secondary-700">{STOCK_MOVEMENT_LABELS[m.movementType]}</span>
                  <span className="text-foreground-900">{m.quantityMilli > 0 ? '+' : ''}{formatM(m.quantityMilli)}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-foreground-500">
                  {m.locationName && <span>{m.locationName}</span>}
                  <span>{new Date(m.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-foreground-400">No movements recorded</p>}
      </div>

      {showSupForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowSupForm(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-4">Add Supplier Reference</h3>
            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-foreground-600">Supplier</label><select value={supForm.supplierId} onChange={e => setSupForm({...supForm, supplierId: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1"><option value="">Select...</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
              <div><label className="text-xs font-medium text-foreground-600">Supplier Part Number</label><input type="text" value={supForm.supplierPartNumber} onChange={e => setSupForm({...supForm, supplierPartNumber: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div><label className="text-xs font-medium text-foreground-600">Last Cost (£)</label><input type="number" step="0.01" value={(supForm.lastCostMinor / 100)} onChange={e => setSupForm({...supForm, lastCostMinor: Math.round(parseFloat(e.target.value || '0') * 100)})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div><label className="text-xs font-medium text-foreground-600">Delivery (days)</label><input type="number" value={supForm.standardDeliveryDays} onChange={e => setSupForm({...supForm, standardDeliveryDays: parseInt(e.target.value || '7')})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowSupForm(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm text-foreground-700 whitespace-nowrap">Cancel</button>
              <button onClick={handleAddSupPart} className="px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium whitespace-nowrap">Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}