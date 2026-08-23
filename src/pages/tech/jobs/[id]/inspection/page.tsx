import { useEffect, useState, useCallback, ReactNode, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  getTechJobWorkspace, listTechTemplates, startTechInspection, getTechInspectionResponses,
  respondTechInspection, completeTechInspection, shareTechInspection, uploadTechMedia,
  deleteTechMedia, convertInspectionToEstimate, getCustomerInspectionReport,
} from '@/lib/dataClient';
import type {
  TechJobWorkspace, TechTemplateData, TechInspectionDetail, TechInspectionResponse, CustomerInspectionReport, InspectionCondition,
} from '@/types/techWorkspace';
import { INSPECTION_CONDITIONS, INSPECTION_CONDITION_LABELS, INSPECTION_CONDITION_COLORS } from '@/types/techWorkspace';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export default function TechInspectionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [job, setJob] = useState<TechJobWorkspace | null>(null);
  const [templates, setTemplates] = useState<TechTemplateData | null>(null);
  const [inspectionId, setInspectionId] = useState<string | null>(searchParams.get('inspection'));
  const [detail, setDetail] = useState<TechInspectionDetail | null>(null);
  const [report, setReport] = useState<CustomerInspectionReport | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [mileage, setMileage] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const [j, t] = await Promise.all([getTechJobWorkspace(id), listTechTemplates()]);
      setJob(j);
      setTemplates(t);
      if (!inspectionId && j.inspections.length > 0) {
        const active = j.inspections.find((i) => i.status === 'in_progress' || i.status === 'reopened') ?? j.inspections[0];
        setInspectionId(active.id);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id, inspectionId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!inspectionId) {
      setDetail(null);
      return;
    }
    getTechInspectionResponses(inspectionId)
      .then(setDetail)
      .catch((e) => addToast('error', e.message));
  }, [inspectionId, addToast]);

  async function handleStart() {
    if (!id || !selectedTemplate) return;
    try {
      const m = mileage ? Number(mileage) : undefined;
      const res = await startTechInspection(id, selectedTemplate, m);
      setInspectionId(res.inspectionId);
      addToast('info', 'Inspection started');
      refresh();
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handleCondition(response: TechInspectionResponse, condition: InspectionCondition) {
    if (!inspectionId) return;
    try {
      await respondTechInspection({
        inspectionId, responseId: response.templateItemId, condition,
        technicianNote: response.technicianNote ?? undefined,
        recommendedWork: response.recommendedWork ?? undefined,
        estimatedLabourMinutes: response.estimatedLabourMinutes ?? undefined,
        estimatedPartsMinor: response.estimatedPartsMinor ?? undefined,
      });
      const d = await getTechInspectionResponses(inspectionId);
      setDetail(d);
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handleSaveDetails(response: TechInspectionResponse) {
    if (!inspectionId) return;
    try {
      await respondTechInspection({
        inspectionId, responseId: response.templateItemId, condition: response.condition ?? 'not_checked',
        technicianNote: response.technicianNote ?? undefined,
        recommendedWork: response.recommendedWork ?? undefined,
        estimatedLabourMinutes: response.estimatedLabourMinutes ?? undefined,
        estimatedPartsMinor: response.estimatedPartsMinor ?? undefined,
      });
      setExpandedItem(null);
      const d = await getTechInspectionResponses(inspectionId);
      setDetail(d);
      addToast('info', 'Saved');
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  function updateResponse(responseId: string, patch: Partial<TechInspectionResponse>) {
    setDetail((prev) => prev ? {
      ...prev,
      responses: prev.responses.map((r) => r.templateItemId === responseId ? { ...r, ...patch } : r),
    } : prev);
  }

  async function handleComplete() {
    if (!inspectionId) return;
    try {
      await completeTechInspection(inspectionId);
      addToast('info', 'Inspection completed');
      const d = await getTechInspectionResponses(inspectionId);
      setDetail(d);
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handleShare() {
    if (!inspectionId) return;
    try {
      await shareTechInspection(inspectionId);
      addToast('info', 'Inspection shared with customer');
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handleConvert(response: TechInspectionResponse) {
    if (!inspectionId) return;
    try {
      await convertInspectionToEstimate(inspectionId, response.templateItemId);
      addToast('info', 'Added to estimate for review');
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handleUpload(file: File) {
    if (!inspectionId || !id) return;
    try {
      setBusy(true);
      const b64 = await fileToBase64(file);
      await uploadTechMedia({ inspectionId, jobId: id, fileBase64: b64, mimeType: file.type, customerVisible: false });
      addToast('info', 'Photo uploaded');
      const d = await getTechInspectionResponses(inspectionId);
      setDetail(d);
    } catch (e: any) {
      addToast('error', e.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteMedia(mediaId: string) {
    try {
      await deleteTechMedia(mediaId);
      addToast('info', 'Photo removed');
      if (inspectionId) setDetail(await getTechInspectionResponses(inspectionId));
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handleViewReport() {
    if (!inspectionId) return;
    try {
      setReport(await getCustomerInspectionReport(inspectionId));
      setShowReport(true);
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (error) {
    return <EmptyState icon="ri-wifi-off-line" title="Couldn't load inspection" description={error} primaryAction={{ label: 'Try again', onClick: refresh }} />;
  }

  // Start a new inspection
  if (!inspectionId) {
    return (
      <div className="space-y-5">
        <button onClick={() => navigate(`/tech/jobs/${id}`)} className="flex items-center gap-1 text-sm text-foreground-500 hover:text-foreground-700 cursor-pointer">
          <i className="ri-arrow-left-line" aria-hidden="true"></i> Job
        </button>
        <div>
          <h1 className="text-xl font-bold text-foreground-950 font-heading">Start Inspection</h1>
          <p className="text-sm text-foreground-500 mt-0.5">{job?.job.vehicleRegistration} {job?.job.vehicleMake} {job?.job.vehicleModel}</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground-700">Mileage (optional)</label>
          <input value={mileage} onChange={(e) => setMileage(e.target.value)} inputMode="numeric" placeholder="e.g. 54000"
            className="w-full px-3 py-2.5 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground-700">Choose a template</label>
          {(templates?.templates ?? []).length === 0 && (
            <p className="text-sm text-foreground-500">No templates available. An owner or manager can create one.</p>
          )}
          {(templates?.templates ?? []).map((t) => (
            <button key={t.id} onClick={() => setSelectedTemplate(t.id)}
              className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${selectedTemplate === t.id ? 'border-primary-400 bg-primary-50' : 'border-background-200 bg-background-50 hover:border-background-300'}`}>
              <div className="text-sm font-semibold text-foreground-800">{t.name}</div>
              {t.description && <div className="text-xs text-foreground-500 mt-0.5">{t.description}</div>}
            </button>
          ))}
        </div>

        <Button variant="primary" size="md" className="w-full" onClick={handleStart} disabled={!selectedTemplate}>Start Inspection</Button>
      </div>
    );
  }

  // Group responses by section
  const sections = (detail?.responses ?? []).reduce<Record<string, TechInspectionResponse[]>>((acc, r) => {
    const s = r.itemSection || 'General';
    if (!acc[s]) acc[s] = [];
    acc[s].push(r);
    return acc;
  }, {});

  const completed = detail?.inspection.status === 'completed';

  return (
    <div className="space-y-5 pb-4">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(`/tech/jobs/${id}`)} className="flex items-center gap-1 text-sm text-foreground-500 hover:text-foreground-700 cursor-pointer">
          <i className="ri-arrow-left-line" aria-hidden="true"></i> Job
        </button>
        <span className="text-xs font-medium text-foreground-500 capitalize">{detail?.inspection.status.replace(/_/g, ' ')}</span>
      </div>

      <div>
        <h1 className="text-xl font-bold text-foreground-950 font-heading">{detail?.inspection.templateName ?? 'Inspection'}</h1>
        <p className="text-sm text-foreground-500 mt-0.5">
          {job?.job.vehicleRegistration} {job?.job.vehicleMake} {job?.job.vehicleModel}
          {detail?.inspection.mileage != null && <span> · {detail.inspection.mileage.toLocaleString()} mi</span>}
          {detail?.inspection.versionNumber != null && detail.inspection.versionNumber > 1 && <span> · v{detail.inspection.versionNumber}</span>}
        </p>
      </div>

      {/* Media upload */}
      <div className="flex items-center gap-2">
        <input ref={fileInputRef} type="file" accept="image/*,video/*" capture="environment" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); e.target.value = ''; }} />
        <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()} leadingIcon="ri-camera-line" disabled={busy}>
          {busy ? 'Uploading…' : 'Add Photo'}
        </Button>
        {(detail?.media ?? []).length > 0 && (
          <div className="flex gap-2 overflow-x-auto flex-1">
            {detail.media.map((m) => (
              <div key={m.id} className="relative shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-background-100 border border-background-200">
                {m.signedUrl && <img src={m.signedUrl} alt={m.caption ?? 'evidence'} className="w-full h-full object-cover" />}
                <button onClick={() => handleDeleteMedia(m.id)} className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center cursor-pointer" aria-label="Remove">
                  <i className="ri-close-line text-white text-xs" aria-hidden="true"></i>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sections */}
      <div className="space-y-5">
        {Object.entries(sections).map(([sectionName, items]) => (
          <section key={sectionName}>
            <h2 className="text-sm font-semibold text-foreground-700 uppercase tracking-wide mb-2">{sectionName}</h2>
            <div className="space-y-2">
              {items.map((r) => (
                <InspectionItem
                  key={r.templateItemId}
                  response={r}
                  disabled={completed}
                  expanded={expandedItem === r.templateItemId}
                  onToggleExpand={() => setExpandedItem(expandedItem === r.templateItemId ? null : r.templateItemId)}
                  onCondition={(c) => handleCondition(r, c)}
                  onChange={(patch) => updateResponse(r.templateItemId, patch)}
                  onSave={() => handleSaveDetails(r)}
                  onConvert={() => handleConvert(r)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Actions */}
      <div className="space-y-2 pt-2">
        {!completed ? (
          <Button variant="primary" size="md" className="w-full" onClick={handleComplete} leadingIcon="ri-check-line">Complete Inspection</Button>
        ) : (
          <>
            <Button variant="primary" size="md" className="w-full" onClick={handleShare} leadingIcon="ri-send-plane-line">Share with Customer</Button>
            <Button variant="outline" size="md" className="w-full" onClick={handleViewReport} leadingIcon="ri-file-text-line">Preview Customer Report</Button>
          </>
        )}
      </div>

      {/* Customer report modal */}
      {showReport && report && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowReport(false)} aria-hidden="true" />
          <div className="relative w-full sm:max-w-lg max-h-[85vh] overflow-y-auto bg-background-50 rounded-t-2xl sm:rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-foreground-950 font-heading">Customer Inspection Report</h3>
              <button onClick={() => setShowReport(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-background-100 cursor-pointer" aria-label="Close">
                <i className="ri-close-line" aria-hidden="true"></i>
              </button>
            </div>
            <p className="text-sm text-foreground-500 mb-1">{report.garage?.name}</p>
            <p className="text-sm font-medium text-foreground-800">
              {report.vehicle.registration} {report.vehicle.make} {report.vehicle.model} {report.vehicle.year ?? ''}
            </p>
            <p className="text-xs text-foreground-500 mt-1">Mileage: {report.mileage?.toLocaleString() ?? '—'} · {report.inspectionDate ? new Date(report.inspectionDate).toLocaleDateString('en-GB') : ''}</p>

            <div className="grid grid-cols-3 gap-2 mt-3">
              <Stat label="Checked" value={report.summary.total} />
              <Stat label="Advisory" value={report.summary.advisory} tone="amber" />
              <Stat label="Urgent" value={report.summary.urgent} tone="red" />
            </div>

            {report.urgentItems.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-red-700 mb-1.5">Urgent items</h4>
                {report.urgentItems.map((it, i) => <ReportItem key={i} item={it} />)}
              </div>
            )}
            {report.advisoryItems.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-amber-700 mb-1.5">Advisory items</h4>
                {report.advisoryItems.map((it, i) => <ReportItem key={i} item={it} />)}
              </div>
            )}
            {report.urgentItems.length === 0 && report.advisoryItems.length === 0 && (
              <p className="text-sm text-foreground-500 mt-4">All checked items passed.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function InspectionItem({ response, disabled, expanded, onToggleExpand, onCondition, onChange, onSave, onConvert }: {
  response: TechInspectionResponse;
  disabled: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onCondition: (c: InspectionCondition) => void;
  onChange: (patch: Partial<TechInspectionResponse>) => void;
  onSave: () => void;
  onConvert: () => void;
}) {
  const cond = response.condition ?? 'not_checked';
  return (
    <div className="p-3 bg-background-50 border border-background-200 rounded-lg">
      <div className="flex items-start justify-between gap-2">
        <button onClick={onToggleExpand} className="flex-1 text-left cursor-pointer min-w-0">
          <div className="text-sm font-medium text-foreground-800">{response.itemLabel}</div>
          {response.itemHelpText && <div className="text-xs text-foreground-400 mt-0.5">{response.itemHelpText}</div>}
          {response.itemIsRequired && <span className="text-xs text-red-500 font-medium">Required</span>}
        </button>
        <i className={`${expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'} text-foreground-400 mt-0.5`} aria-hidden="true"></i>
      </div>

      <div className="flex gap-1.5 mt-2 flex-wrap">
        {INSPECTION_CONDITIONS.map((c) => (
          <button
            key={c}
            onClick={() => onCondition(c)}
            disabled={disabled}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${cond === c ? INSPECTION_CONDITION_COLORS[c] : 'bg-background-100 text-foreground-500 hover:bg-background-200'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {INSPECTION_CONDITION_LABELS[c]}
          </button>
        ))}
      </div>

      {(cond === 'advisory' || cond === 'urgent') && (
        <button onClick={onConvert} className="mt-2 text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 cursor-pointer">
          <i className="ri-add-circle-line" aria-hidden="true"></i> Add to estimate
        </button>
      )}

      {expanded && (
        <div className="space-y-2 mt-3 pt-3 border-t border-background-100">
          <textarea value={response.technicianNote ?? ''} onChange={(e) => onChange({ technicianNote: e.target.value })} rows={2} placeholder="Technician note" disabled={disabled}
            className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 resize-none" />
          <textarea value={response.recommendedWork ?? ''} onChange={(e) => onChange({ recommendedWork: e.target.value })} rows={2} placeholder="Recommended work" disabled={disabled}
            className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 resize-none" />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-foreground-500">Est. labour (min)</label>
              <input type="number" value={response.estimatedLabourMinutes ?? ''} onChange={(e) => onChange({ estimatedLabourMinutes: e.target.value ? Number(e.target.value) : null })} disabled={disabled}
                className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
            </div>
            <div>
              <label className="text-xs text-foreground-500">Est. parts (£)</label>
              <input type="number" value={response.estimatedPartsMinor != null ? response.estimatedPartsMinor / 100 : ''} onChange={(e) => onChange({ estimatedPartsMinor: e.target.value ? Math.round(Number(e.target.value) * 100) : null })} disabled={disabled}
                className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
            </div>
          </div>
          {!disabled && <Button variant="secondary" size="sm" onClick={onSave}>Save details</Button>}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: 'amber' | 'red' }) {
  const color = tone === 'red' ? 'text-red-700' : tone === 'amber' ? 'text-amber-700' : 'text-foreground-900';
  return (
    <div className="p-3 bg-background-100 rounded-lg text-center">
      <div className={`text-xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-foreground-500">{label}</div>
    </div>
  );
}

function ReportItem({ item }: { item: { label: string | null; section: string | null; note: string | null; recommendedWork: string | null } }) {
  return (
    <div className="p-2.5 bg-background-100 rounded-lg mb-1.5">
      <div className="text-sm font-medium text-foreground-800">{item.label}</div>
      {item.section && <div className="text-xs text-foreground-400">{item.section}</div>}
      {item.note && <div className="text-xs text-foreground-600 mt-1">{item.note}</div>}
      {item.recommendedWork && <div className="text-xs text-foreground-600 mt-1"><span className="font-medium">Recommended:</span> {item.recommendedWork}</div>}
    </div>
  );
}