import { useState, useEffect, useCallback } from 'react';
import { getConsentSummary, listConsentEvents, updateConsentPreference, listPolicyVersions, publishPolicyVersion } from '@/lib/dataClientPrivacy';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import { PrivacyBanner, PageHeader, StatusBadge, EmptyRow } from '@/pages/admin/privacy/components/privacyUi';
import { formatPrivacyDate, CONSENT_CHANNEL_LABELS, CONSENT_PURPOSE_LABELS } from '@/types/privacy';
import type { ConsentEvent, PrivacyPolicyVersion } from '@/types/privacy';

const CHANNEL_OPTIONS = Object.entries(CONSENT_CHANNEL_LABELS).map(([value, label]) => ({ value, label }));
const PURPOSE_OPTIONS = Object.entries(CONSENT_PURPOSE_LABELS).map(([value, label]) => ({ value, label }));

export default function PrivacyConsentPage() {
  const { addToast } = useToast();
  const [preferences, setPreferences] = useState<any[]>([]);
  const [events, setEvents] = useState<ConsentEvent[]>([]);
  const [policies, setPolicies] = useState<PrivacyPolicyVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [updateForm, setUpdateForm] = useState({ customerId: '', channel: 'email', purpose: 'marketing', newValue: 'true' });
  const [policyForm, setPolicyForm] = useState({ version: '', title: 'Privacy Notice', changeSummary: '' });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, ev, pv] = await Promise.all([getConsentSummary(), listConsentEvents(), listPolicyVersions()]);
      setPreferences(s.preferences ?? []); setEvents(ev); setPolicies(pv);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleUpdate() {
    if (!updateForm.customerId) { addToast('error', 'Customer ID is required'); return; }
    try {
      await updateConsentPreference({
        customerId: updateForm.customerId, channel: updateForm.channel, purpose: updateForm.purpose,
        newValue: updateForm.newValue === 'true', source: 'privacy_centre',
      });
      addToast('success', 'Preference updated and logged');
      load();
    } catch (e: any) { addToast('error', e.message); }
  }

  async function handlePublish() {
    if (!policyForm.version) { addToast('error', 'Version is required'); return; }
    try {
      await publishPolicyVersion({ version: policyForm.version, title: policyForm.title, changeSummary: policyForm.changeSummary });
      addToast('success', 'Privacy notice version published');
      setPolicyForm({ version: '', title: 'Privacy Notice', changeSummary: '' });
      load();
    } catch (e: any) { addToast('error', e.message); }
  }

  return (
    <div>
      <PrivacyBanner />
      <PageHeader title="Consent & preferences" description="Purpose-specific communication preferences and change history" />

      {error && <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Update preference */}
        <div className="bg-background-50 border border-background-200/70 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground-900 mb-3">Record a preference change</h2>
          <div className="space-y-3">
            <Input label="Customer ID" value={updateForm.customerId} onChange={(e) => setUpdateForm({ ...updateForm, customerId: e.target.value })} placeholder="UUID" />
            <Select label="Channel" options={CHANNEL_OPTIONS} value={updateForm.channel} onChange={(e) => setUpdateForm({ ...updateForm, channel: e.target.value })} />
            <Select label="Purpose" options={PURPOSE_OPTIONS} value={updateForm.purpose} onChange={(e) => setUpdateForm({ ...updateForm, purpose: e.target.value })} />
            <Select label="New value" options={[{ value: 'true', label: 'Opted in' }, { value: 'false', label: 'Opted out' }]} value={updateForm.newValue} onChange={(e) => setUpdateForm({ ...updateForm, newValue: e.target.value })} />
            <Button size="sm" onClick={handleUpdate}>Save change</Button>
          </div>
        </div>

        {/* Policy versions */}
        <div className="bg-background-50 border border-background-200/70 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground-900 mb-3">Privacy notice versions</h2>
          <div className="space-y-3 mb-4">
            <Input label="Version" value={policyForm.version} onChange={(e) => setPolicyForm({ ...policyForm, version: e.target.value })} placeholder="e.g. 1.0" />
            <Input label="Title" value={policyForm.title} onChange={(e) => setPolicyForm({ ...policyForm, title: e.target.value })} />
            <Input label="Change summary" value={policyForm.changeSummary} onChange={(e) => setPolicyForm({ ...policyForm, changeSummary: e.target.value })} />
            <Button size="sm" variant="secondary" onClick={handlePublish}>Publish version</Button>
          </div>
          <div className="space-y-2">
            {policies.length === 0 ? <p className="text-xs text-foreground-400">No versions recorded</p> : policies.map((p) => (
              <div key={p.id} className="text-xs border-b border-background-100 pb-2">
                <span className="font-medium text-foreground-800">v{p.version}</span>
                <span className="text-foreground-500"> · {formatPrivacyDate(p.publishedAt)}</span>
                {p.changeSummary && <div className="text-foreground-500 mt-0.5">{p.changeSummary}</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Preferences summary */}
        <div className="bg-background-50 border border-background-200/70 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground-900 mb-3">Current preferences ({preferences.length})</h2>
          {preferences.length === 0 ? (
            <EmptyRow message="No preferences captured yet" />
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {preferences.map((p: any) => (
                <div key={p.id} className="text-xs border-b border-background-100 pb-2">
                  <div className="font-medium text-foreground-800">{p.customer_id?.slice(0, 8)}...</div>
                  <div className="text-foreground-500 mt-0.5">
                    Email service: <StatusBadge value={p.email_service_updates ? 'verified' : 'cancelled'} label={p.email_service_updates ? 'On' : 'Off'} /> ·{' '}
                    Email marketing: <StatusBadge value={p.email_marketing ? 'verified' : 'cancelled'} label={p.email_marketing ? 'On' : 'Off'} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Consent event history */}
      <div className="mt-6 bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200/70"><h2 className="text-sm font-semibold text-foreground-900">Preference change history</h2></div>
        {events.length === 0 ? (
          <EmptyRow message="No consent changes recorded" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200/70 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">When</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Channel</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Purpose</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Previous → New</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Source</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.id} className="border-b border-background-100/50">
                    <td className="px-4 py-2.5 text-foreground-700 whitespace-nowrap">{formatPrivacyDate(e.createdAt)}</td>
                    <td className="px-4 py-2.5 text-foreground-700">{CONSENT_CHANNEL_LABELS[e.channel]}</td>
                    <td className="px-4 py-2.5 text-foreground-700">{CONSENT_PURPOSE_LABELS[e.purpose]}</td>
                    <td className="px-4 py-2.5 text-foreground-700 whitespace-nowrap">{e.previousValue} → {e.newValue}</td>
                    <td className="px-4 py-2.5 text-foreground-500">{e.source ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}