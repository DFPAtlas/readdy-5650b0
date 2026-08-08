import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listSuppliers, createSupplier } from '@/lib/dataClient';
import type { Supplier } from '@/types';

export default function SuppliersList() {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', contactName: '', email: '', phone: '', accountNumber: '', paymentTermsDays: 30, city: '', postcode: '', deliveryNotes: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.garageId) return;
    listSuppliers(user.garageId).then(setSuppliers).finally(() => setLoading(false));
  }, [user?.garageId]);

  async function handleCreate() {
    if (!form.name) { setError('Supplier name is required'); return; }
    setSaving(true); setError('');
    try {
      await createSupplier(user!.garageId!, form);
      setShowCreate(false);
      setForm({ name: '', contactName: '', email: '', phone: '', accountNumber: '', paymentTermsDays: 30, city: '', postcode: '', deliveryNotes: '' });
      const s = await listSuppliers(user!.garageId!);
      setSuppliers(s);
    } catch (e: any) { setError(e.message); }
    setSaving(false);
  }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Suppliers</h1>
          <p className="text-sm text-foreground-500 mt-1">{suppliers.length} active suppliers</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/parts" className="text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap">Dashboard</Link>
          <button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
            <i className="ri-add-line"></i> Add Supplier
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map(s => (
          <Link key={s.id} to={`/dashboard/parts/suppliers/${s.id}`} className="bg-background-50 border border-background-200 rounded-lg p-5 hover:border-primary-200 transition-colors">
            <h3 className="text-sm font-semibold text-foreground-900">{s.name}</h3>
            {s.contactName && <p className="text-xs text-foreground-500 mt-1">{s.contactName}</p>}
            <div className="flex flex-wrap gap-2 mt-3 text-xs text-foreground-500">
              {s.email && <span className="flex items-center gap-1"><i className="ri-mail-line"></i> {s.email}</span>}
              {s.phone && <span className="flex items-center gap-1"><i className="ri-phone-line"></i> {s.phone}</span>}
              {s.city && <span className="flex items-center gap-1"><i className="ri-map-pin-line"></i> {s.city}</span>}
            </div>
            {s.paymentTermsDays && <p className="text-xs text-foreground-400 mt-2">Terms: {s.paymentTermsDays} days</p>}
          </Link>
        ))}
      </div>
      {suppliers.length === 0 && <p className="text-sm text-foreground-400 py-12 text-center">No suppliers yet</p>}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowCreate(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-md max-h-[85vh] overflow-y-auto p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-4">Add Supplier</h3>
            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
            <div className="space-y-3">
              <div><label className="text-xs font-medium text-foreground-600">Name *</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div><label className="text-xs font-medium text-foreground-600">Contact Name</label><input type="text" value={form.contactName} onChange={e => setForm({...form, contactName: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Phone</label><input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">Account Number</label><input type="text" value={form.accountNumber} onChange={e => setForm({...form, accountNumber: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Payment Terms (days)</label><input type="number" value={form.paymentTermsDays} onChange={e => setForm({...form, paymentTermsDays: parseInt(e.target.value || '30')})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-foreground-600">City</label><input type="text" value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
                <div><label className="text-xs font-medium text-foreground-600">Postcode</label><input type="text" value={form.postcode} onChange={e => setForm({...form, postcode: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" /></div>
              </div>
              <div><label className="text-xs font-medium text-foreground-600">Delivery Notes</label><textarea value={form.deliveryNotes} onChange={e => setForm({...form, deliveryNotes: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" rows={2} /></div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm text-foreground-700 whitespace-nowrap">Cancel</button>
              <button onClick={handleCreate} disabled={saving} className="px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium whitespace-nowrap">{saving ? 'Creating...' : 'Create Supplier'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}