import { useState, useEffect, useCallback } from 'react';
import { listPrivacyDataMap, upsertPrivacyDataMapEntry, updatePrivacyDataMapStatus, seedPrivacyDataMap } from '@/lib/dataClientPrivacy';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import { PrivacyBanner, PageHeader, StatusBadge, EmptyRow } from '@/pages/admin/privacy/components/privacyUi';
import { DATA_MAP_STATUS_LABELS } from '@/types/privacy';
import type { PrivacyDataMapEntry } from '@/types/privacy';

interface FormState {
  id?: string;
  systemFeature: string;
  dataCategory: string;
  dataSubjects: string;
  purpose: string;
  lawfulBasis: string;
  source: string;
  internalRecipients: string;
  externalProcessor: string;
  storageLocation: string;
  retentionRule: string;
  securityClassification: string;
  owner: string;
  notes: string;
}

const emptyForm: FormState = {
  systemFeature: '', dataCategory: '', dataSubjects: '', purpose: '', lawfulBasis: '',
  source: '', internalRecipients: '', externalProcessor: '', storageLocation: '',
  retentionRule: '', securityClassification: '', owner: '', notes: '',
};

export default function PrivacyDataMapPage() {
  const { addToast } = useToast();
  const [entries, setEntries] = useState<PrivacyDataMapEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { setEntries(await listPrivacyDataMap()); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = entries.filter((e) =>
    !search || e.systemFeature.toLowerCase().includes(search.toLowerCase()) || e.dataCategory.toLowerCase().includes(search.toLowerCase()));

  async function handleSeed() {
    try {
      const r = await seedPrivacyDataMap();
      addToast('success', r.seeded ? `Seeded ${r.count} starter entries` : r.message || 'Data map already populated');
      load();
    } catch (e: any) { addToast('error', e.message); }
  }

  function openEdit(e: PrivacyDataMapEntry) {
    setForm({
      id: e.id, systemFeature: e.systemFeature, dataCategory: e.dataCategory, dataSubjects: e.dataSubjects ?? '',
      purpose: e.purpose ?? '', lawfulBasis: e.lawfulBasis ?? '', source: e.source ?? '',
      internalRecipients: e.internalRecipients ?? '', externalProcessor: e.externalProcessor ?? '',
      storageLocation: e.storageLocation ?? '', retentionRule: e.retentionRule ?? '',
      securityClassification: e.securityClassification ?? '', owner: e.owner ?? '', notes: e.notes ?? '',
    });
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.systemFeature || !form.dataCategory) { addToast('error', 'System/feature and data category are required'); return; }
    setSaving(true);
    try {
      await upsertPrivacyDataMapEntry({
        id: form.id, systemFeature: form.systemFeature, dataCategory: form.dataCategory,
        dataSubjects: form.dataSubjects || null, purpose: form.purpose || null, lawfulBasis: form.lawfulBasis || null,
        source: form.source || null, internalRecipients: form.internalRecipients || null,
        externalProcessor: form.externalProcessor || null, storageLocation: form.storageLocation || null,
        retentionRule: form.retentionRule || null, securityClassification: form.securityClassification || null,
        owner: form.owner || null, notes: form.notes || null,
      });
      addToast('success', 'Data map entry saved');
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (e: any) { addToast('error', e.message); } finally { setSaving(false); }
  }

  async function handleStatus(e: PrivacyDataMapEntry, status: string) {
    try { await updatePrivacyDataMapStatus(e.id, status); addToast('success', `Marked ${status}`); load(); } catch (err: any) { addToast('error', err.message); }
  }

  return (
    <div>
      <PrivacyBanner />
      <PageHeader
        title="Data map"
        description="Searchable inventory of the personal data GarageFlow holds"
        actions={
          <>
            {entries.length === 0 && <Button variant="outline" size="sm" leadingIcon="ri-magic-line" onClick={handleSeed}>Seed starter entries</Button>}
            <Button size="sm" leadingIcon="ri-add-line" onClick={() => { setForm(emptyForm); setShowForm(true); }}>Add entry</Button>
          </>
        }
      />

      {error && <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>}

      <div className="mb-4 max-w-sm">
        <Input leadingIcon="ri-search-line" placeholder="Search systems or categories..." value={search} onChange={(e) => setSearch(e.target.value)} inputClassName="text-sm" />
      </div>

      {showForm && (
        <div className="mb-6 bg-background-50 border border-background-200/70 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground-900 mb-4">{form.id ? 'Edit entry' : 'New data map entry'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="System / feature" required value={form.systemFeature} onChange={(e) => setForm({ ...form, systemFeature: e.target.value })} />
            <Input label="Data category" required value={form.dataCategory} onChange={(e) => setForm({ ...form, dataCategory: e.target.value })} />
            <Input label="Data subjects" value={form.dataSubjects} onChange={(e) => setForm({ ...form, dataSubjects: e.target.value })} />
            <Input label="Lawful basis (review, don't assume)" value={form.lawfulBasis} onChange={(e) => setForm({ ...form, lawfulBasis: e.target.value })} placeholder="e.g. Contract / legal obligation / consent" />
            <Input label="Source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
            <Input label="Storage location" value={form.storageLocation} onChange={(e) => setForm({ ...form, storageLocation: e.target.value })} />
            <Input label="External processor / integration" value={form.externalProcessor} onChange={(e) => setForm({ ...form, externalProcessor: e.target.value })} />
            <Input label="Retention rule" value={form.retentionRule} onChange={(e) => setForm({ ...form, retentionRule: e.target.value })} />
            <Input label="Security classification" value={form.securityClassification} onChange={(e) => setForm({ ...form, securityClassification: e.target.value })} />
            <Input label="Owner" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
            <div className="md:col-span-2">
              <Textarea label="Purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button size="sm" loading={saving} onClick={handleSave}>Save entry</Button>
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-foreground-500"><i className="ri-loader-4-line animate-spin mr-2"></i>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200/70 rounded-xl"><EmptyRow message="No data map entries yet" /></div>
      ) : (
        <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200/70 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">System</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Category</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Subjects</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Lawful basis</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Status</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium text-foreground-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id} className="border-b border-background-100/50 hover:bg-background-50">
                    <td className="px-4 py-2.5 text-foreground-900 font-medium">{e.systemFeature}</td>
                    <td className="px-4 py-2.5 text-foreground-700">{e.dataCategory}</td>
                    <td className="px-4 py-2.5 text-foreground-700">{e.dataSubjects ?? '—'}</td>
                    <td className="px-4 py-2.5 text-foreground-700">{e.lawfulBasis ?? '—'}</td>
                    <td className="px-4 py-2.5"><StatusBadge value={e.status} label={DATA_MAP_STATUS_LABELS[e.status]} /></td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(e)} className="text-xs text-primary-700 hover:text-primary-800 cursor-pointer mr-2"><i className="ri-edit-line mr-1"></i>Edit</button>
                      {e.status !== 'reviewed' && (
                        <button onClick={() => handleStatus(e, 'reviewed')} className="text-xs text-primary-700 hover:text-primary-800 cursor-pointer mr-2">Mark reviewed</button>
                      )}
                      {e.status !== 'retired' && (
                        <button onClick={() => handleStatus(e, 'retired')} className="text-xs text-foreground-500 hover:text-foreground-700 cursor-pointer">Retire</button>
                      )}
                    </td>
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