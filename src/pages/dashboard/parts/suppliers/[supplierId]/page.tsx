import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getSupplier, linkSupplierPart, unlinkSupplierPart, updateSupplier } from '@/lib/dataClientInventory';
import { searchParts } from '@/lib/dataClientInventory';
import type { Part } from '@/types';
import type { SupplierReturn } from '@/types/inventory';
import { listSupplierReturns } from '@/lib/dataClientInventory';

export default function SupplierDetail() {
  const { user } = useAuth();
  const { supplierId } = useParams<{ supplierId: string }>();
  const [supplier, setSupplier] = useState<any>(null);
  const [returns, setReturns] = useState<SupplierReturn[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'parts' | 'orders' | 'returns'>('details');
  const [linkModal, setLinkModal] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState<Part[]>([]);
  const [linkForm, setLinkForm] = useState({ partId: '', supplierPartNumber: '', lastCostMinor: 0, isPreferred: false });
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>();

  useEffect(() => {
    if (!user?.garageId || !supplierId) return;
    (async () => {
      const [s, r] = await Promise.all([
        getSupplier(user.garageId!, supplierId),
        listSupplierReturns(user.garageId!),
      ]);
      setSupplier(s);
      setReturns(r.filter((rt: any) => rt.supplierId === supplierId));
      setEditForm(s || {});
      setLoading(false);
    })();
  }, [user?.garageId, supplierId]);

  async function handleSearch(q: string) {
    setSearchQ(q);
    if (q.length < 2) { setSearchResults([]); return; }
    const r = await searchParts(user!.garageId!, q);
    setSearchResults(r);
  }

  async function handleLinkPart() {
    if (!linkForm.partId) return;
    await linkSupplierPart(user!.garageId!, { supplierId, ...linkForm, lastCostMinor: linkForm.lastCostMinor || 0 });
    setLinkModal(false);
    setLinkForm({ partId: '', supplierPartNumber: '', lastCostMinor: 0, isPreferred: false });
    const s = await getSupplier(user!.garageId!, supplierId!);
    setSupplier(s);
  }

  async function handleUnlink(spId: string) {
    await unlinkSupplierPart(user!.garageId!, spId);
    const s = await getSupplier(user!.garageId!, supplierId!);
    setSupplier(s);
  }

  async function handleSaveEdit() {
    await updateSupplier(user!.garageId!, { supplierId, ...editForm });
    setEditing(false);
    const s = await getSupplier(user!.garageId!, supplierId!);
    setSupplier(s);
  }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;
  if (!supplier) return <div className="text-center py-12"><p className="text-foreground-500">Supplier not found</p><Link to="/dashboard/parts/suppliers" className="text-primary-600 text-sm">Back to Suppliers</Link></div>;

  const tabs = [
    { key: 'details', label: 'Details', icon: 'ri-information-line' },
    { key: 'parts', label: `Parts Catalogue (${(supplier.supplier_parts || []).length})`, icon: 'ri-tools-line' },
    { key: 'orders', label: 'Purchase Orders', icon: 'ri-file-list-3-line' },
    { key: 'returns', label: `Returns (${returns.length})`, icon: 'ri-arrow-go-back-line' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/dashboard/parts/suppliers" className="text-sm text-primary-600 hover:text-primary-700"><i className="ri-arrow-left-line"></i> Suppliers</Link>
          <span className="text-foreground-300">/</span>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">{supplier.name}</h1>
          <span className={`text-xs px-2 py-0.5 rounded-full ${supplier.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{supplier.is_active ? 'Active' : 'Inactive'}</span>
        </div>
        <button onClick={() => setEditing(true)} className="inline-flex items-center gap-2 px-4 py-2.5 border border-background-200 rounded-md text-sm hover:bg-background-50 whitespace-nowrap"><i className="ri-edit-line"></i> Edit</button>
      </div>

      <div className="flex gap-1 bg-background-100 rounded-lg p-1 w-fit">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)} className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.key ? 'bg-background-50 text-foreground-950' : 'text-foreground-500 hover:text-foreground-700'}`}>
            <i className={tab.icon}></i> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'details' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-background-50 border border-background-200 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-foreground-700 mb-4">Contact Information</h3>
            <dl className="space-y-3 text-sm">
              {supplier.contactName && <div className="flex justify-between"><dt className="text-foreground-500">Contact</dt><dd className="text-foreground-900 font-medium">{supplier.contactName}</dd></div>}
              {supplier.email && <div className="flex justify-between"><dt className="text-foreground-500">Email</dt><dd className="text-foreground-900">{supplier.email}</dd></div>}
              {supplier.phone && <div className="flex justify-between"><dt className="text-foreground-500">Phone</dt><dd className="text-foreground-900">{supplier.phone}</dd></div>}
              {supplier.website && <div className="flex justify-between"><dt className="text-foreground-500">Website</dt><dd className="text-foreground-900">{supplier.website}</dd></div>}
              {supplier.accountNumber && <div className="flex justify-between"><dt className="text-foreground-500">Account No.</dt><dd className="text-foreground-900 font-mono">{supplier.accountNumber}</dd></div>}
            </dl>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg p-6">
            <h3 className="text-sm font-semibold text-foreground-700 mb-4">Address & Terms</h3>
            <dl className="space-y-3 text-sm">
              {(supplier.addressLine1 || supplier.city) && <div className="flex justify-between"><dt className="text-foreground-500">Address</dt><dd className="text-foreground-900">{[supplier.addressLine1, supplier.addressLine2, supplier.city, supplier.postcode, supplier.country].filter(Boolean).join(', ')}</dd></div>}
              {supplier.paymentTermsDays != null && <div className="flex justify-between"><dt className="text-foreground-500">Payment Terms</dt><dd className="text-foreground-900">{supplier.paymentTermsDays} days</dd></div>}
              {supplier.deliveryNotes && <div className="flex justify-between"><dt className="text-foreground-500">Delivery Notes</dt><dd className="text-foreground-900">{supplier.deliveryNotes}</dd></div>}
            </dl>
          </div>
          {supplier.notes && (
            <div className="md:col-span-2 bg-background-50 border border-background-200 rounded-lg p-6">
              <h3 className="text-sm font-semibold text-foreground-700 mb-2">Internal Notes</h3>
              <p className="text-sm text-foreground-600">{supplier.notes}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'parts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground-700">Linked Parts</h3>
            <button onClick={() => setLinkModal(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap"><i className="ri-link"></i> Link Part</button>
          </div>
          <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-background-50 border-b border-background-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-foreground-600">Part</th>
                  <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Supplier Ref</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-600">Last Cost</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Lead (days)</th>
                  <th className="text-center px-4 py-3 font-semibold text-foreground-600">Preferred</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-600"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-background-100">
                {(supplier.supplier_parts || []).map((sp: any) => (
                  <tr key={sp.id} className="hover:bg-background-50">
                    <td className="px-4 py-3">
                      <Link to={`/dashboard/parts/${sp.part?.id}`} className="text-sm font-medium text-foreground-900 hover:text-primary-600">{sp.part?.name || '—'}</Link>
                      <p className="text-xs text-foreground-400">{sp.part?.sku}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-sm text-foreground-600 font-mono">{sp.supplierPartNumber}</td>
                    <td className="px-4 py-3 text-right font-medium">£{(sp.lastCostMinor / 100).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right hidden md:table-cell">{sp.standardDeliveryDays ?? '—'}</td>
                    <td className="px-4 py-3 text-center">{sp.isPreferred ? <i className="ri-star-fill text-accent-500"></i> : <i className="ri-star-line text-foreground-300"></i>}</td>
                    <td className="px-4 py-3 text-right"><button onClick={() => handleUnlink(sp.id)} className="text-xs text-red-500 hover:text-red-700 whitespace-nowrap">Unlink</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!supplier.supplier_parts || supplier.supplier_parts.length === 0) && <p className="text-sm text-foreground-400 py-8 text-center">No parts linked yet</p>}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-6">
          <p className="text-sm text-foreground-500">Purchase order history is available on the <Link to="/dashboard/parts/purchase-orders" className="text-primary-600">Purchase Orders</Link> page.</p>
        </div>
      )}

      {activeTab === 'returns' && (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-50 border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">Return #</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Part</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600">Qty</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-100">
              {returns.map(r => (
                <tr key={r.id} className="hover:bg-background-50">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-foreground-900">{r.returnNumber}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-sm">{r.partName || r.partSku || '—'}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${r.status === 'credit_received' ? 'bg-green-100 text-green-700' : r.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-accent-100 text-accent-700'}`}>{r.status.replace(/_/g, ' ')}</span></td>
                  <td className="px-4 py-3 text-right font-medium">{(r.quantityMilli / 1000).toFixed(r.quantityMilli % 1000 === 0 ? 0 : 1)}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-xs text-foreground-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {returns.length === 0 && <p className="text-sm text-foreground-400 py-8 text-center">No returns</p>}
        </div>
      )}

      {linkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setLinkModal(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-4">Link Part to Supplier</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-foreground-600">Search Part</label>
                <input type="text" value={searchQ} onChange={e => handleSearch(e.target.value)} placeholder="Search by name or SKU..." className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" />
                {searchResults.length > 0 && (
                  <div className="mt-2 border border-background-200 rounded-md divide-y max-h-40 overflow-y-auto">
                    {searchResults.map(p => (
                      <button key={p.id} onClick={() => { setLinkForm({ ...linkForm, partId: p.id }); setSearchQ(p.name); setSearchResults([]); }} className="w-full text-left px-3 py-2 text-sm hover:bg-background-50">
                        <span className="font-medium text-foreground-900">{p.name}</span> <span className="text-foreground-400 ml-2">{p.sku}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">Supplier Part Number</label><input type="text" value={linkForm.supplierPartNumber} onChange={e => setLinkForm({ ...linkForm, supplierPartNumber: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Last Cost (£)</label><input type="number" step="0.01" value={(linkForm.lastCostMinor / 100).toFixed(2)} onChange={e => setLinkForm({ ...linkForm, lastCostMinor: Math.round(parseFloat(e.target.value || '0') * 100) })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={linkForm.isPreferred} onChange={e => setLinkForm({ ...linkForm, isPreferred: e.target.checked })} className="rounded" /> Set as preferred supplier for this part</label>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setLinkModal(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm whitespace-nowrap">Cancel</button>
              <button onClick={handleLinkPart} disabled={!linkForm.partId} className="px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium disabled:opacity-50 whitespace-nowrap">Link Part</button>
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setEditing(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-lg max-h-[85vh] overflow-y-auto p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-4">Edit Supplier</h3>
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-foreground-600">Name *</label><input type="text" value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">Contact Name</label><input type="text" value={editForm.contactName || ''} onChange={e => setEditForm({ ...editForm, contactName: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Account Number</label><input type="text" value={editForm.accountNumber || ''} onChange={e => setEditForm({ ...editForm, accountNumber: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">Email</label><input type="email" value={editForm.email || ''} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Phone</label><input type="text" value={editForm.phone || ''} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">Payment Terms (days)</label><input type="number" value={editForm.paymentTermsDays ?? 30} onChange={e => setEditForm({ ...editForm, paymentTermsDays: parseInt(e.target.value || '30') })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Active</label><select value={editForm.isActive ? 'true' : 'false'} onChange={e => setEditForm({ ...editForm, isActive: e.target.value === 'true' })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1"><option value="true">Active</option><option value="false">Inactive</option></select></div>
              </div>
              <div><label className="text-xs font-medium text-foreground-600">Delivery Notes</label><textarea value={editForm.deliveryNotes || ''} onChange={e => setEditForm({ ...editForm, deliveryNotes: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" rows={2} /></div>
              <div><label className="text-xs font-medium text-foreground-600">Internal Notes</label><textarea value={editForm.notes || ''} onChange={e => setEditForm({ ...editForm, notes: e.target.value })} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" rows={3} /></div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setEditing(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm whitespace-nowrap">Cancel</button>
              <button onClick={handleSaveEdit} disabled={!editForm.name} className="px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium disabled:opacity-50 whitespace-nowrap">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}