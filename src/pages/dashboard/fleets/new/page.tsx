import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createFleetAccount } from '@/lib/dataClient';
import { useAuth } from '@/contexts/AuthContext';

export default function NewFleetPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    businessName: '', legalName: '', email: '', billingEmail: '', phone: '',
    billingAddress: '', tradingAddress: '', companyNumber: '', vatNumber: '',
    paymentTermsDays: '30', poRequired: false, authorisationRequired: true,
    notes: '',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.businessName.trim()) { setError('Business name is required'); return; }
    try {
      setSubmitting(true); setError('');
      const result = await createFleetAccount({
        businessName: form.businessName, legalName: form.legalName || null,
        email: form.email || null, billingEmail: form.billingEmail || null,
        phone: form.phone || null, billingAddress: form.billingAddress || null,
        tradingAddress: form.tradingAddress || null, companyNumber: form.companyNumber || null,
        vatNumber: form.vatNumber || null, paymentTermsDays: parseInt(form.paymentTermsDays),
        poRequired: form.poRequired, authorisationRequired: form.authorisationRequired,
        notes: form.notes || null,
      });
      navigate(`/dashboard/fleets/${result.id}`);
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">New Fleet Account</h1>
        <p className="text-sm text-foreground-600 mt-1">Create a business fleet account</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-background-50 border border-background-200 rounded-lg p-6 space-y-5">
        {error && <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Business Name *</label>
            <input type="text" value={form.businessName} onChange={e => setForm({...form, businessName: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Legal Name</label>
            <input type="text" value={form.legalName} onChange={e => setForm({...form, legalName: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Email</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Billing Email</label>
            <input type="email" value={form.billingEmail} onChange={e => setForm({...form, billingEmail: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Phone</label>
            <input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Company Number</label>
            <input type="text" value={form.companyNumber} onChange={e => setForm({...form, companyNumber: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">VAT Number</label>
            <input type="text" value={form.vatNumber} onChange={e => setForm({...form, vatNumber: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Payment Terms (days)</label>
            <input type="number" value={form.paymentTermsDays} onChange={e => setForm({...form, paymentTermsDays: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
        </div>

        <div className="flex items-center gap-6 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-foreground-700 cursor-pointer">
            <input type="checkbox" checked={form.poRequired} onChange={e => setForm({...form, poRequired: e.target.checked})} className="rounded border-background-300" /> Purchase Order Required
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground-700 cursor-pointer">
            <input type="checkbox" checked={form.authorisationRequired} onChange={e => setForm({...form, authorisationRequired: e.target.checked})} className="rounded border-background-300" /> Work Authorisation Required
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground-700 mb-1">Billing Address</label>
          <textarea value={form.billingAddress} onChange={e => setForm({...form, billingAddress: e.target.value})} rows={2} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground-700 mb-1">Notes</label>
          <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={3} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/dashboard/fleets')} className="whitespace-nowrap px-4 py-2.5 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Cancel</button>
          <button type="submit" disabled={submitting} className="whitespace-nowrap px-6 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors">
            {submitting ? 'Creating...' : 'Create Fleet Account'}
          </button>
        </div>
      </form>
    </div>
  );
}