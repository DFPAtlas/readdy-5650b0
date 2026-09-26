import { useState, useEffect, useCallback, type ChangeEvent, type ReactNode } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getPrivacyRequest, updatePrivacyRequest, recordPrivacyExtension, verifyPrivacyIdentity,
  runPrivacySearch, updatePrivacyRequestRecord, generatePrivacyExport, getPrivacyExportDownload,
  uploadIdentityEvidence, getEvidenceDownloadUrl, recordPrivacyRectification, decidePrivacyRectification,
  buildErasureReview, decideErasureReview, approveErasure, listPrivacyAuditEvents,
} from '@/lib/dataClientPrivacy';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import { PrivacyBanner, PageHeader, StatusBadge, EmptyRow } from '@/pages/admin/privacy/components/privacyUi';
import { formatPrivacyDate, PRIVACY_REQUEST_TYPE_LABELS, PRIVACY_REQUEST_STATUS_LABELS, ERASURE_ACTION_LABELS } from '@/types/privacy';
import type { PrivacyRequest } from '@/types/privacy';

type Tab = 'overview' | 'records' | 'erasure' | 'exports' | 'rectifications' | 'audit';

const STATUS_OPTIONS = Object.entries(PRIVACY_REQUEST_STATUS_LABELS).map(([value, label]) => ({ value, label }));

export default function PrivacyRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [tab, setTab] = useState<Tab>('overview');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true); setError(null);
    try { setData(await getPrivacyRequest(id)); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function act(fn: () => Promise<any>, successMsg?: string) {
    setBusy(true); setError(null);
    try { await fn(); if (successMsg) addToast('success', successMsg); await load(); } catch (e: any) { addToast('error', e.message); } finally { setBusy(false); }
  }

  if (loading) return <div className="py-20 text-center text-foreground-500"><i className="ri-loader-4-line animate-spin mr-2"></i>Loading request...</div>;
  if (!data) return <div className="py-10 text-center text-foreground-500">Request not found.</div>;

  const req: PrivacyRequest = data.request;

  return (
    <div>
      <PrivacyBanner />
      <PageHeader
        title={req.reference}
        description={`${PRIVACY_REQUEST_TYPE_LABELS[req.requestType]} · due ${formatPrivacyDate(req.dueDate)}`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge value={req.status} />
            <Button size="sm" variant="outline" onClick={() => navigate('/admin/privacy/requests')}>Back</Button>
          </div>
        }
      />

      {error && <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>}

      <div className="flex gap-1 mb-6 bg-background-100 rounded-full p-1 w-fit overflow-x-auto max-w-full">
        {(['overview', 'records', 'erasure', 'exports', 'rectifications', 'audit'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap cursor-pointer transition-colors ${tab === t ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewTab req={req} data={data} busy={busy} act={act} />}
      {tab === 'records' && <RecordsTab req={req} data={data} busy={busy} act={act} />}
      {tab === 'erasure' && <ErasureTab req={req} data={data} busy={busy} act={act} />}
      {tab === 'exports' && <ExportsTab req={req} data={data} busy={busy} act={act} />}
      {tab === 'rectifications' && <RectificationsTab req={req} data={data} busy={busy} act={act} />}
      {tab === 'audit' && <AuditTab req={req} data={data} />}
    </div>
  );
}

function OverviewTab({ req, data, busy, act }: { req: PrivacyRequest; data: any; busy: boolean; act: (fn: () => Promise<any>, msg?: string) => Promise<void> }) {
  const [subjectId, setSubjectId] = useState(req.subjectCustomerId ?? '');
  const [status, setStatus] = useState(req.status);
  const [reason, setReason] = useState('');
  const [extDays, setExtDays] = useState('30');
  const [extReason, setExtReason] = useState('');

  const overdue = req.dueDate && new Date(req.dueDate) < new Date();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-background-50 border border-background-200/70 rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-semibold text-foreground-900">Request facts</h2>
        <Fact label="Requester" value={`${req.requesterName ?? '—'} (${req.requesterKind})`} />
        <Fact label="Contact" value={req.requesterContact ?? '—'} />
        <Fact label="Received" value={formatPrivacyDate(req.receivedAt)} />
        <Fact label="Due date" value={`${formatPrivacyDate(req.dueDate)}${overdue ? ' · OVERDUE' : ''}`} warn={overdue} />
        <Fact label="Identity" value={<StatusBadge value={req.identityVerificationStatus} />} />
        <div>
          <label className="text-xs text-foreground-500 block mb-1">Subject customer ID (link to enable search)</label>
          <div className="flex gap-2">
            <Input value={subjectId} onChange={(e) => setSubjectId(e.target.value)} placeholder="Customer UUID" inputClassName="text-sm" />
            <Button size="sm" variant="outline" disabled={busy} onClick={() => act(() => updatePrivacyRequest({ requestId: req.id, subjectCustomerId: subjectId || null }), 'Subject linked')}>Link</Button>
          </div>
        </div>
      </div>

      <div className="bg-background-50 border border-background-200/70 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground-900">Workflow</h2>
        <Select label="Status" options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value as typeof status)} />
        {['refused', 'cancelled'].includes(status) && (
          <Input label="Reason (required)" value={reason} onChange={(e) => setReason(e.target.value)} />
        )}
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" disabled={busy} onClick={() => act(() => updatePrivacyRequest({ requestId: req.id, status, reason: reason || undefined }), 'Status updated')}>Update status</Button>
          {req.identityVerificationStatus !== 'verified' && (
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => act(() => verifyPrivacyIdentity(req.id, 'verified'), 'Identity verified')}>Verify identity</Button>
          )}
        </div>

        <div className="border-t border-background-100 pt-4">
          <h3 className="text-sm font-medium text-foreground-800 mb-2">Record permitted extension</h3>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Days" type="number" value={extDays} onChange={(e) => setExtDays(e.target.value)} />
            <Input label="Reason" value={extReason} onChange={(e) => setExtReason(e.target.value)} />
          </div>
          <Button size="sm" variant="outline" className="mt-3" disabled={busy} onClick={() => act(() => recordPrivacyExtension({ requestId: req.id, extensionDays: Number(extDays), reason: extReason }), 'Extension recorded')}>Record extension</Button>
        </div>
      </div>
    </div>
  );
}

function RecordsTab({ req, data, busy, act }: { req: PrivacyRequest; data: any; busy: boolean; act: (fn: () => Promise<any>, msg?: string) => Promise<void> }) {
  const records = data.records ?? [];
  const verified = req.identityVerificationStatus === 'verified';

  return (
    <div>
      <div className="bg-secondary-50 border border-secondary-200/60 rounded-lg px-4 py-3 mb-4">
        <p className="text-xs text-secondary-900">
          <i className="ri-information-line mr-1"></i>
          Search runs server-side across the current garage only. It flags third-party information for human review and redaction before export.
        </p>
      </div>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Button size="sm" variant="secondary" disabled={busy || !verified} onClick={() => act(() => runPrivacySearch(req.id), 'Search complete')}>Run subject search</Button>
        {!verified && <span className="text-xs text-secondary-700">Verify identity first</span>}
        {!req.subjectCustomerId && <span className="text-xs text-secondary-700">Link a subject customer first</span>}
      </div>

      {records.length === 0 ? (
        <div className="bg-background-50 border border-background-200/70 rounded-xl"><EmptyRow message="No records yet — run the search" /></div>
      ) : (
        <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200/70 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Type</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Reference</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Summary</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Third party</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Decision</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r: any) => (
                  <tr key={r.id} className="border-b border-background-100/50">
                    <td className="px-4 py-2.5 text-foreground-700 capitalize">{r.record_type}</td>
                    <td className="px-4 py-2.5 text-foreground-900">{r.record_reference ?? '—'}</td>
                    <td className="px-4 py-2.5 text-foreground-600 text-xs max-w-xs">{r.record_summary ?? '—'}</td>
                    <td className="px-4 py-2.5">{r.third_party_flag ? <i className="ri-alert-line text-secondary-600" aria-hidden="true"></i> : <span className="text-foreground-300">—</span>}</td>
                    <td className="px-4 py-2.5">
                      <select
                        value={r.include_decision}
                        onChange={(e) => act(() => updatePrivacyRequestRecord({ recordId: r.id, includeDecision: e.target.value }), 'Decision saved')}
                        className="text-xs border border-background-300 rounded-md px-2 py-1 bg-background-50 cursor-pointer"
                      >
                        <option value="include">Include</option>
                        <option value="exclude">Exclude</option>
                        <option value="redact">Redact</option>
                      </select>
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

function ErasureTab({ req, data, busy, act }: { req: PrivacyRequest; data: any; busy: boolean; act: (fn: () => Promise<any>, msg?: string) => Promise<void> }) {
  const reviews = data.erasureReviews ?? [];

  return (
    <div>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => act(() => buildErasureReview(req.id), 'Review built')}>Build erasure review</Button>
        {reviews.length > 0 && req.requestType === 'erasure' && (
          <Button size="sm" variant="danger" disabled={busy} onClick={() => act(() => approveErasure(req.id), 'Erasure executed')}>Approve & execute erasure</Button>
        )}
      </div>
      <p className="text-xs text-foreground-500 mb-4">Erasure requires owner approval. Financial and operational records are retained by default; personal identity is anonymised where the record must remain.</p>

      {reviews.length === 0 ? (
        <div className="bg-background-50 border border-background-200/70 rounded-xl"><EmptyRow message="No erasure review built yet" /></div>
      ) : (
        <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200/70 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Record type</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Reference</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Hold</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Action</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r: any) => (
                  <tr key={r.id} className="border-b border-background-100/50">
                    <td className="px-4 py-2.5 text-foreground-700 capitalize">{r.record_type}</td>
                    <td className="px-4 py-2.5 text-foreground-900">{r.record_reference ?? '—'}</td>
                    <td className="px-4 py-2.5">{r.has_active_hold ? <span className="text-xs text-secondary-700">On hold</span> : <span className="text-foreground-300">—</span>}</td>
                    <td className="px-4 py-2.5">
                      <select
                        value={r.action}
                        onChange={(e) => act(() => decideErasureReview(r.id, e.target.value), 'Action set')}
                        className="text-xs border border-background-300 rounded-md px-2 py-1 bg-background-50 cursor-pointer"
                      >
                        {(['retain', 'anonymise', 'delete'] as const).map((a) => <option key={a} value={a}>{ERASURE_ACTION_LABELS[a]}</option>)}
                      </select>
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

function ExportsTab({ req, data, busy, act }: { req: PrivacyRequest; data: any; busy: boolean; act: (fn: () => Promise<any>, msg?: string) => Promise<void> }) {
  const { addToast } = useToast();
  const exports = data.exports ?? [];
  const evidence = data.evidence ?? [];
  const [fileBase64, setFileBase64] = useState('');
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [evType, setEvType] = useState('document');

  async function download(exportId: string) {
    try {
      const { url } = await getPrivacyExportDownload(exportId);
      window.open(url, '_blank', 'noopener,noreferrer');
      addToast('success', 'Download started');
    } catch (e: any) { addToast('error', e.message); }
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setMimeType(f.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => setFileBase64(String(reader.result));
    reader.readAsDataURL(f);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-background-50 border border-background-200/70 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground-900">Response packages</h2>
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => act(() => generatePrivacyExport(req.id), 'Export generated')}>Generate export</Button>
        </div>
        {exports.length === 0 ? (
          <EmptyRow message="No exports generated yet" />
        ) : (
          <ul className="space-y-2">
            {exports.map((e: any) => (
              <li key={e.id} className="flex items-center justify-between border-b border-background-100 pb-2">
                <div>
                  <div className="text-sm font-medium text-foreground-800 uppercase">{e.format}</div>
                  <div className="text-xs text-foreground-500">Expires {formatPrivacyDate(e.expiresAt)} · {e.downloadCount} downloads</div>
                </div>
                <Button size="sm" variant="outline" onClick={() => download(e.id)}>Download</Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-background-50 border border-background-200/70 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-foreground-900 mb-3">Identity evidence</h2>
        <div className="space-y-3 mb-4">
          <Select label="Evidence type" options={[{ value: 'document', label: 'Document' }, { value: 'passport', label: 'Passport' }, { value: 'driving_licence', label: 'Driving licence' }, { value: 'authority_letter', label: 'Authority letter' }]} value={evType} onChange={(e) => setEvType(e.target.value)} />
          <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={onFile} className="text-xs text-foreground-600" />
        </div>
        <Button size="sm" variant="outline" disabled={busy || !fileBase64} onClick={() => act(() => uploadIdentityEvidence({ requestId: req.id, fileBase64, mimeType, evidenceType: evType }), 'Evidence uploaded')}>Upload evidence</Button>
        {evidence.length > 0 && (
          <ul className="mt-4 space-y-2">
            {evidence.map((e: any) => (
              <li key={e.id} className="flex items-center justify-between text-sm border-b border-background-100 pb-2">
                <div>
                  <div className="text-foreground-800">{e.evidence_type} {e.evidence_notes ? `· ${e.evidence_notes}` : ''}</div>
                  <div className="text-xs text-foreground-500">Retain until {formatPrivacyDate(e.retention_until)}</div>
                </div>
                <button onClick={async () => { try { const { url } = await getEvidenceDownloadUrl(e.id); window.open(url, '_blank', 'noopener,noreferrer'); } catch (err: any) { addToast('error', err.message); } }} className="text-xs text-primary-700 hover:text-primary-800 cursor-pointer whitespace-nowrap">View</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function RectificationsTab({ req, data, busy, act }: { req: PrivacyRequest; data: any; busy: boolean; act: (fn: () => Promise<any>, msg?: string) => Promise<void> }) {
  const rects = data.rectifications ?? [];
  const [form, setForm] = useState({ recordType: 'customer', fieldName: '', currentValue: '', requestedValue: '', evidence: '' });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-background-50 border border-background-200/70 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-foreground-900 mb-3">Record a correction</h2>
        <div className="space-y-3">
          <Input label="Record type" value={form.recordType} onChange={(e) => setForm({ ...form, recordType: e.target.value })} />
          <Input label="Field name" value={form.fieldName} onChange={(e) => setForm({ ...form, fieldName: e.target.value })} />
          <Input label="Current value" value={form.currentValue} onChange={(e) => setForm({ ...form, currentValue: e.target.value })} />
          <Input label="Requested correction" value={form.requestedValue} onChange={(e) => setForm({ ...form, requestedValue: e.target.value })} />
          <Textarea label="Evidence" value={form.evidence} onChange={(e) => setForm({ ...form, evidence: e.target.value })} />
          <Button size="sm" disabled={busy} onClick={() => act(() => recordPrivacyRectification({ requestId: req.id, ...form }), 'Correction recorded')}>Record</Button>
        </div>
      </div>
      <div className="bg-background-50 border border-background-200/70 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-foreground-900 mb-3">Correction decisions</h2>
        {rects.length === 0 ? (
          <EmptyRow message="No corrections recorded" />
        ) : (
          <ul className="space-y-3">
            {rects.map((r: any) => (
              <li key={r.id} className="border-b border-background-100 pb-3">
                <div className="text-sm font-medium text-foreground-800">{r.field_name ?? 'Field'} · {r.record_type}</div>
                <div className="text-xs text-foreground-500">{r.current_value ?? '—'} → {r.requested_value ?? '—'}</div>
                <div className="flex items-center gap-2 mt-1">
                  <StatusBadge value={r.decision} />
                  {r.decision === 'pending' && (
                    <>
                      <button onClick={() => act(() => decidePrivacyRectification(r.id, 'approved'), 'Correction approved')} className="text-xs text-primary-700 hover:text-primary-800 cursor-pointer">Approve</button>
                      <button onClick={() => act(() => decidePrivacyRectification(r.id, 'rejected'), 'Correction rejected')} className="text-xs text-accent-700 hover:text-accent-800 cursor-pointer">Reject</button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function AuditTab({ req, data }: { req: PrivacyRequest; data: any }) {
  const [events, setEvents] = useState<any[] | null>(null);

  useEffect(() => { listPrivacyAuditEvents(req.id).then(setEvents).catch(() => setEvents([])); }, [req.id]);

  return (
    <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-background-200/70"><h2 className="text-sm font-semibold text-foreground-900">Audit trail</h2></div>
      {events === null ? (
        <div className="px-4 py-8 text-center text-foreground-400 text-sm">Loading...</div>
      ) : events.length === 0 ? (
        <EmptyRow message="No audit events for this request" />
      ) : (
        <ul className="divide-y divide-background-100">
          {events.map((e: any) => (
            <li key={e.id} className="px-4 py-3 flex items-start gap-3">
              <i className="ri-history-line text-foreground-400 mt-0.5" aria-hidden="true"></i>
              <div className="min-w-0">
                <div className="text-sm text-foreground-800">{e.event_type}</div>
                <div className="text-xs text-foreground-500">{formatPrivacyDate(e.created_at)}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Fact({ label, value, warn }: { label: string; value: ReactNode; warn?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-background-100 pb-2">
      <span className="text-xs text-foreground-500 whitespace-nowrap">{label}</span>
      <span className={`text-sm text-right ${warn ? 'text-accent-700 font-medium' : 'text-foreground-800'}`}>{value}</span>
    </div>
  );
}