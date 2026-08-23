import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { listPrivacyRequests, createPrivacyRequest } from '@/lib/dataClientPrivacy';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import { PrivacyBanner, PageHeader, StatusBadge, EmptyRow } from '@/pages/admin/privacy/components/privacyUi';
import { formatPrivacyDate, PRIVACY_REQUEST_TYPE_LABELS, PRIVACY_REQUEST_STATUS_LABELS } from '@/types/privacy';
import type { PrivacyRequest } from '@/types/privacy';

const REQUEST_TYPE_OPTIONS = [
  { value: 'access', label: 'Access (SAR)' }, { value: 'rectification', label: 'Rectification' },
  { value: 'erasure', label: 'Erasure' }, { value: 'restriction', label: 'Restriction' },
  { value: 'portability', label: 'Portability' }, { value: 'objection', label: 'Objection' },
  { value: 'marketing_opt_out', label: 'Marketing opt-out' }, { value: 'other', label: 'Other enquiry' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...Object.entries(PRIVACY_REQUEST_STATUS_LABELS).map(([value, label]) => ({ value, label })),
];

export default function PrivacyRequestsPage() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<PrivacyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [requestType, setRequestType] = useState('');
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ requestType: 'access', requesterName: '', requesterContact: '', requesterKind: 'individual', subjectName: '', subjectCustomerId: '', scope: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { setRequests(await listPrivacyRequests({ status: status || undefined, requestType: requestType || undefined, search: search || undefined })); }
    catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [status, requestType, search]);

  useEffect(() => { load(); }, [load]);

  async function handleCreate() {
    if (!form.requesterName) { addToast('error', 'Requester name is required'); return; }
    setSaving(true);
    try {
      await createPrivacyRequest(form);
      addToast('success', 'Request logged');
      setShowNew(false);
      setForm({ requestType: 'access', requesterName: '', requesterContact: '', requesterKind: 'individual', subjectName: '', subjectCustomerId: '', scope: '' });
      load();
    } catch (e: any) { addToast('error', e.message); } finally { setSaving(false); }
  }

  return (
    <div>
      <PrivacyBanner />
      <PageHeader
        title="Data-rights requests"
        description="Access, rectification, erasure and other data-rights requests"
        actions={<Button size="sm" leadingIcon="ri-add-line" onClick={() => setShowNew(true)}>Log request</Button>}
      />

      {error && <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>}

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="sm:w-72"><Input leadingIcon="ri-search-line" placeholder="Search reference, name..." value={search} onChange={(e) => setSearch(e.target.value)} inputClassName="text-sm" /></div>
        <div className="sm:w-48"><Select options={REQUEST_TYPE_OPTIONS} placeholder="All types" value={requestType} onChange={(e) => setRequestType(e.target.value)} /></div>
        <div className="sm:w-48"><Select options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value)} /></div>
      </div>

      {showNew && (
        <div className="mb-6 bg-background-50 border border-background-200/70 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground-900 mb-4">Log a data-rights request</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Request type" options={REQUEST_TYPE_OPTIONS} value={form.requestType} onChange={(e) => setForm({ ...form, requestType: e.target.value })} />
            <Select label="Requester kind" options={[{ value: 'individual', label: 'Individual' }, { value: 'authorised_rep', label: 'Authorised representative' }]} value={form.requesterKind} onChange={(e) => setForm({ ...form, requesterKind: e.target.value })} />
            <Input label="Requester name" required value={form.requesterName} onChange={(e) => setForm({ ...form, requesterName: e.target.value })} />
            <Input label="Requester contact" value={form.requesterContact} onChange={(e) => setForm({ ...form, requesterContact: e.target.value })} />
            <Input label="Subject name (if different)" value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} />
            <Input label="Subject customer ID (optional, for search)" value={form.subjectCustomerId} onChange={(e) => setForm({ ...form, subjectCustomerId: e.target.value })} placeholder="Paste customer UUID to link records" />
            <div className="md:col-span-2"><Textarea label="Scope of request" value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} /></div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button size="sm" loading={saving} onClick={handleCreate}>Log request</Button>
            <Button size="sm" variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-foreground-500"><i className="ri-loader-4-line animate-spin mr-2"></i>Loading...</div>
      ) : requests.length === 0 ? (
        <div className="bg-background-50 border border-background-200/70 rounded-xl"><EmptyRow message="No requests match your filters" /></div>
      ) : (
        <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200/70 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Reference</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Type</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Requester / subject</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Identity</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Status</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Due date</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id} className="border-b border-background-100/50 hover:bg-background-50 cursor-pointer" onClick={() => navigate(`/admin/privacy/requests/${r.id}`)}>
                    <td className="px-4 py-2.5 font-medium text-primary-700">{r.reference}</td>
                    <td className="px-4 py-2.5 text-foreground-700 whitespace-nowrap">{PRIVACY_REQUEST_TYPE_LABELS[r.requestType]}</td>
                    <td className="px-4 py-2.5 text-foreground-700">{r.subjectName || r.requesterName || '—'}</td>
                    <td className="px-4 py-2.5"><StatusBadge value={r.identityVerificationStatus} /></td>
                    <td className="px-4 py-2.5"><StatusBadge value={r.status} /></td>
                    <td className="px-4 py-2.5 text-foreground-700 whitespace-nowrap">{formatPrivacyDate(r.dueDate)}</td>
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