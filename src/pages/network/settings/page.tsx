import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, getNetworkSettings, updateNetworkSettings } from '@/lib/dataClient';
import type { GarageOrganisation } from '@/types/network';

export default function NetworkSettingsPage() {
  const [organisation, setOrganisation] = useState<GarageOrganisation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', legalName: '', primaryContactName: '', primaryContactEmail: '', billingReference: '' });

  useEffect(() => {
    async function load() {
      try {
        const orgs = await getOrganisations();
        if (orgs.length > 0) {
          const settings = await getNetworkSettings(orgs[0].id);
          setOrganisation(settings);
          setForm({ name: settings.name, legalName: settings.legalName || '', primaryContactName: settings.primaryContactName || '', primaryContactEmail: settings.primaryContactEmail || '', billingReference: settings.billingReference || '' });
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave() {
    if (!organisation) return;
    setSaving(true);
    try {
      await updateNetworkSettings(organisation.id, form);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading settings...</p></div>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!organisation) return <ErrorState message="No organisation found" />;

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Network Settings</h1>

      <div className="space-y-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-6">
          <h2 className="text-base font-semibold text-foreground-900 mb-4">Organisation Details</h2>
          <div className="space-y-3">
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Organisation Name</label><input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" /></div>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Legal Name</label><input type="text" value={form.legalName} onChange={(e) => setForm({...form, legalName: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium text-foreground-700 mb-1">Contact Name</label><input type="text" value={form.primaryContactName} onChange={(e) => setForm({...form, primaryContactName: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" /></div>
              <div><label className="block text-sm font-medium text-foreground-700 mb-1">Contact Email</label><input type="email" value={form.primaryContactEmail} onChange={(e) => setForm({...form, primaryContactEmail: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" /></div>
            </div>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Billing Reference</label><input type="text" value={form.billingReference} onChange={(e) => setForm({...form, billingReference: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm bg-background-50" /></div>
          </div>
          <button onClick={handleSave} disabled={saving} className="mt-4 px-5 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors whitespace-nowrap">
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        <div className="bg-background-50 border border-background-200 rounded-lg p-6">
          <h2 className="text-base font-semibold text-foreground-900 mb-4">Network Policies</h2>
          <div className="space-y-3 text-sm text-foreground-500">
            <p>Configure shared templates, customer-linking policy, referral policy, stock-transfer approval rules, and role permissions through the admin panel.</p>
            <Link to="/admin/networks" className="text-primary-600 hover:text-primary-700 font-medium">Open Admin Panel</Link>
          </div>
        </div>
      </div>
    </div>
  );
}