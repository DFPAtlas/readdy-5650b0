import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { listPrivacyIncidents, createPrivacyIncident } from '@/lib/dataClientPrivacy';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import { PrivacyBanner, PageHeader, StatusBadge, EmptyRow } from '@/pages/admin/privacy/components/privacyUi';
import { formatPrivacyDate } from '@/types/privacy';
import type { PrivacyIncident } from '@/types/privacy';

const INCIDENT_TYPE_OPTIONS = [
  { value: 'unauthorised_access', label: 'Unauthorised access' }, { value: 'accidental_loss', label: 'Accidental loss' },
  { value: 'data_breach', label: 'Data breach' }, { value: 'ransomware', label: 'Ransomware' },
  { value: 'theft', label: 'Theft' }, { value: 'human_error', label: 'Human error' },
  { value: 'system_failure', label: 'System failure' }, { value: 'third_party', label: 'Third-party incident' },
  { value: 'other', label: 'Other' },
];

export default function PrivacyIncidentsPage() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState<PrivacyIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ incidentType: 'data_breach', title: '', description: '', systemsAffected: '', approxPeopleAffected: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setIncidents(await listPrivacyIncidents()); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreate() {
    if (!form.title) { addToast('error', 'Title is required'); return; }
    setSaving(true);
    try {
      const created = await createPrivacyIncident({
        incidentType: form.incidentType, title: form.title, description: form.description,
        systemsAffected: form.systemsAffected ? form.systemsAffected.split(',').map((s) => s.trim()).filter(Boolean) : null,
        approxPeopleAffected: form.approxPeopleAffected ? Number(form.approxPeopleAffected) : null,
      });
      addToast('success', `Incident ${created.reference} logged — 72-hour timer started`);
      setShowNew(false);
      setForm({ incidentType: 'data_breach', title: '', description: '', systemsAffected: '', approxPeopleAffected: '' });
      load();
      navigate(`/admin/privacy/incidents/${created.id}`);
    } catch (e: any) { addToast('error', e.message); } finally { setSaving(false); }
  }

  return (
    <div>
      <PrivacyBanner />
      <PageHeader
        title="Privacy incidents"
        description="Internal breach register with documented assessment and escalation"
        actions={<Button size="sm" variant="danger" leadingIcon="ri-alert-line" onClick={() => setShowNew(true)}>Log incident</Button>}
      />

      {error && <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>}

      {showNew && (
        <div className="mb-6 bg-accent-50 border border-accent-200/60 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-accent-900 mb-1">Log a privacy incident</h2>
          <p className="text-xs text-accent-700 mb-4">The 72-hour ICO assessment timer starts from the recorded awareness time.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Incident type" options={INCIDENT_TYPE_OPTIONS} value={form.incidentType} onChange={(e) => setForm({ ...form, incidentType: e.target.value })} />
            <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Input label="Approximate people affected" type="number" value={form.approxPeopleAffected} onChange={(e) => setForm({ ...form, approxPeopleAffected: e.target.value })} />
            <Input label="Systems affected (comma separated)" value={form.systemsAffected} onChange={(e) => setForm({ ...form, systemsAffected: e.target.value })} />
            <div className="md:col-span-2"><Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button size="sm" variant="danger" loading={saving} onClick={handleCreate}>Log incident</Button>
            <Button size="sm" variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-foreground-500"><i className="ri-loader-4-line animate-spin mr-2"></i>Loading...</div>
      ) : incidents.length === 0 ? (
        <div className="bg-background-50 border border-background-200/70 rounded-xl"><EmptyRow message="No privacy incidents recorded" /></div>
      ) : (
        <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200/70 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Reference</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Title</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Type</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Aware since</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">ICO status</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((i) => (
                  <tr key={i.id} className="border-b border-background-100/50 hover:bg-background-50 cursor-pointer" onClick={() => navigate(`/admin/privacy/incidents/${i.id}`)}>
                    <td className="px-4 py-2.5 font-medium text-accent-700">{i.reference}</td>
                    <td className="px-4 py-2.5 text-foreground-900">{i.title || '—'}</td>
                    <td className="px-4 py-2.5 text-foreground-700 whitespace-nowrap">{i.incidentType?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-2.5 text-foreground-700 whitespace-nowrap">{formatPrivacyDate(i.awarenessAt)}</td>
                    <td className="px-4 py-2.5 text-foreground-700 whitespace-nowrap">{i.icoNotificationStatus ?? 'Not decided'}</td>
                    <td className="px-4 py-2.5"><StatusBadge value={i.status} /></td>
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