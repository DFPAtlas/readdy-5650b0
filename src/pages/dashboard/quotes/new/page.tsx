import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { createQuote, addQuoteLine, deleteQuoteLine, sendCustomerQuote, listCustomers, listVehicles, listJobsDetailed, listJobFindings } from '@/lib/dataClient';
import type { Customer, Vehicle, Job, JobFinding } from '@/types';
import { QUOTE_LINE_TYPE_LABELS, QUOTE_LINE_CATEGORY_LABELS, VAT_RATES } from '@/types';

function formatPounds(minor: number): string { return `£${(minor / 100).toFixed(2)}`; }

export default function NewQuotePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jobIdFromUrl = searchParams.get('jobId');

  // State
  const [step, setStep] = useState(1);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [findings, setFindings] = useState<JobFinding[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [quoteId, setQuoteId] = useState<string | null>(null);

  // Form
  const [customerId, setCustomerId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [jobId, setJobId] = useState(jobIdFromUrl || '');
  const [title, setTitle] = useState('');
  const [approvalMode, setApprovalMode] = useState<'whole' | 'item_selectable'>('whole');
  const [customerMessage, setCustomerMessage] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [expiresDays, setExpiresDays] = useState(30);

  // Line items (local state until server-saved)
  const [lines, setLines] = useState<Array<{
    key: string; lineType: string; category: string; customerChoice: string; description: string;
    quantity: number; unit: string; unitPriceMinor: number; vatRateBP: number;
    estimatedMinutes: number; findingId: string; saved: boolean; id?: string;
  }>>([]);

  useEffect(() => {
    if (!user?.garageId) return;
    const gid = user.garageId;
    Promise.all([listCustomers(gid), listVehicles(gid), listJobsDetailed(gid)])
      .then(([c, v, j]) => { setCustomers(c); setVehicles(v); setJobs(j); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [user?.garageId]);

  // Pre-select job data
  useEffect(() => {
    if (jobIdFromUrl && jobs.length) {
      const job = jobs.find(j => j.id === jobIdFromUrl);
      if (job) {
        setCustomerId(job.customerId);
        setVehicleId(job.vehicleId);
        if (!title) setTitle(job.title || '');
      }
    }
  }, [jobIdFromUrl, jobs, title]);

  // Load findings when job selected
  useEffect(() => {
    if (jobId && user?.garageId) {
      listJobFindings(user.garageId, jobId)
        .then(f => setFindings(f.filter(x => x.status === 'ready_for_quote' && x.customerVisible)))
        .catch(() => {});
    } else { setFindings([]); }
  }, [jobId, user?.garageId]);

  function addEmptyLine() {
    setLines([...lines, { key: crypto.randomUUID(), lineType: 'labour', category: 'required', customerChoice: 'mandatory', description: '', quantity: 1, unit: 'each', unitPriceMinor: 0, vatRateBP: 2000, estimatedMinutes: 0, findingId: '', saved: false }]);
  }

  function updateLine(idx: number, field: string, value: any) {
    const updated = [...lines];
    (updated[idx] as any)[field] = value;
    setLines(updated);
  }

  function removeLine(idx: number) {
    setLines(lines.filter((_, i) => i !== idx));
  }

  function addFindingLine(f: JobFinding) {
    setLines([...lines, {
      key: crypto.randomUUID(), lineType: 'service', category: 'recommended', customerChoice: 'selectable',
      description: f.title, quantity: 1, unit: 'each', unitPriceMinor: 0, vatRateBP: 2000,
      estimatedMinutes: 0, findingId: f.id, saved: false,
    }]);
  }

  function calcLineNet(line: typeof lines[0]) {
    return Math.round(line.quantity * line.unitPriceMinor);
  }

  function calcLineVat(line: typeof lines[0]) {
    return Math.round(calcLineNet(line) * line.vatRateBP / 10000);
  }

  function calcTotal() {
    return lines.reduce((sum, l) => sum + calcLineNet(l) + calcLineVat(l), 0);
  }

  async function handleCreateQuote() {
    if (!user?.garageId || !customerId || !vehicleId || !title) {
      setError('Please fill in customer, vehicle and title fields');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const expiresAt = expiresDays > 0 ? new Date(Date.now() + expiresDays * 86400000).toISOString() : undefined;
      const q = await createQuote({
        garageId: user.garageId, jobId: jobId || undefined, customerId, vehicleId, title,
        approvalMode, customerMessage, internalNotes, expiresAt,
      });
      setQuoteId(q.id);

      // Save line items
      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        if (!l.description.trim()) continue;
        await addQuoteLine({
          garageId: user.garageId, quoteId: q.id, lineType: l.lineType,
          category: l.category, customerChoice: l.customerChoice,
          description: l.description, quantityMilli: Math.round(l.quantity * 1000),
          unit: l.unit, unitPriceMinor: l.unitPriceMinor,
          vatRateBasisPoints: l.vatRateBP, estimatedMinutes: l.estimatedMinutes || undefined,
          findingId: l.findingId || undefined, sortOrder: i,
        });
      }

      navigate(`/dashboard/quotes/${q.id}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="text-center py-12 text-sm text-foreground-500">Loading...</div>;

  const customerVehicles = vehicles.filter(v => v.customerId === customerId);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">New Quote</h1>
        <p className="text-sm text-foreground-600 mt-1">Create a quote for a customer</p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2">
        {['Details', 'Line Items', 'Review'].map((label, i) => (
          <button key={label} onClick={() => setStep(i + 1)}
            className={`flex-1 py-2 text-xs font-medium rounded-full text-center transition-colors ${step === i + 1 ? 'bg-primary-500 text-white' : step > i + 1 ? 'bg-primary-100 text-primary-700' : 'bg-background-100 text-foreground-600'}`}>
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm">{error}</div>
      )}

      {/* Step 1: Quote Details */}
      {step === 1 && (
        <div className="space-y-4 p-5 rounded-lg border border-background-200 bg-background-50">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Customer</label>
              <select value={customerId} onChange={e => { setCustomerId(e.target.value); setVehicleId(''); }} className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-300">
                <option value="">Select customer...</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}{c.email ? ` (${c.email})` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Vehicle</label>
              <select value={vehicleId} onChange={e => setVehicleId(e.target.value)} className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-300">
                <option value="">Select vehicle...</option>
                {customerVehicles.map(v => <option key={v.id} value={v.id}>{v.registration} — {v.make} {v.model}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Job (optional)</label>
            <select value={jobId} onChange={e => setJobId(e.target.value)} className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-300">
              <option value="">No job linked</option>
              {jobs.filter(j => j.status !== 'cancelled' && j.status !== 'completed').map(j => <option key={j.id} value={j.id}>{j.jobNumber || j.id.slice(0, 8)} — {j.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Quote Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Major Service + Brake Replacement" className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Approval Mode</label>
              <select value={approvalMode} onChange={e => setApprovalMode(e.target.value as any)} className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-300">
                <option value="whole">Approve or decline whole quote</option>
                <option value="item_selectable">Customer can choose individual items</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Expires in</label>
              <select value={expiresDays} onChange={e => setExpiresDays(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-300">
                <option value={7}>7 days</option>
                <option value={14}>14 days</option>
                <option value={30}>30 days</option>
                <option value={60}>60 days</option>
                <option value={0}>No expiry</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Customer Message</label>
            <textarea value={customerMessage} onChange={e => setCustomerMessage(e.target.value)} rows={2} placeholder="Visible to the customer on the quote page" className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Internal Notes</label>
            <textarea value={internalNotes} onChange={e => setInternalNotes(e.target.value)} rows={2} placeholder="Garage-only notes, not shown to customer" className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
          </div>
          <div className="flex justify-end pt-2">
            <button onClick={() => setStep(2)} className="px-4 py-2 bg-primary-500 text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">Continue to Line Items</button>
          </div>
        </div>
      )}

      {/* Step 2: Line Items */}
      {step === 2 && (
        <div className="space-y-4">
          {/* Add from findings */}
          {findings.length > 0 && (
            <div className="p-4 rounded-lg border border-accent-200 bg-accent-50">
              <p className="text-sm font-medium text-accent-800 mb-2">Findings ready for quote</p>
              <div className="flex flex-wrap gap-2">
                {findings.filter(f => !lines.some(l => l.findingId === f.id)).map(f => (
                  <button key={f.id} onClick={() => addFindingLine(f)}
                    className="px-3 py-1.5 text-xs rounded-full bg-accent-100 text-accent-700 hover:bg-accent-200 transition-colors whitespace-nowrap">
                    + {f.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {lines.map((line, idx) => (
            <div key={line.key} className="p-4 rounded-lg border border-background-200 bg-background-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground-500">Line {idx + 1}</span>
                <button onClick={() => removeLine(idx)} className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-50 text-foreground-400 hover:text-red-600">
                  <i className="ri-delete-bin-line text-sm" aria-hidden="true"></i>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Type</label>
                  <select value={line.lineType} onChange={e => updateLine(idx, 'lineType', e.target.value)} className="w-full px-2 py-1.5 text-xs border border-background-200 rounded-md bg-background-50">
                    {Object.entries(QUOTE_LINE_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Category</label>
                  <select value={line.category} onChange={e => updateLine(idx, 'category', e.target.value)} className="w-full px-2 py-1.5 text-xs border border-background-200 rounded-md bg-background-50">
                    {Object.entries(QUOTE_LINE_CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">VAT</label>
                  <select value={line.vatRateBP} onChange={e => updateLine(idx, 'vatRateBP', Number(e.target.value))} className="w-full px-2 py-1.5 text-xs border border-background-200 rounded-md bg-background-50">
                    {VAT_RATES.map(r => <option key={r.rate} value={r.rate}>{r.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Customer choice</label>
                  <select value={line.customerChoice} onChange={e => updateLine(idx, 'customerChoice', e.target.value)} className="w-full px-2 py-1.5 text-xs border border-background-200 rounded-md bg-background-50">
                    <option value="mandatory">Mandatory</option>
                    <option value="selectable">Selectable</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-foreground-500 mb-1">Description</label>
                <input type="text" value={line.description} onChange={e => updateLine(idx, 'description', e.target.value)} placeholder="E.g. Brake pad replacement — front axle" className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Qty</label>
                  <input type="number" value={line.quantity} onChange={e => updateLine(idx, 'quantity', Number(e.target.value))} min={0.1} step={0.1} className="w-full px-2 py-1.5 text-xs border border-background-200 rounded-md bg-background-50" />
                </div>
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Unit</label>
                  <select value={line.unit} onChange={e => updateLine(idx, 'unit', e.target.value)} className="w-full px-2 py-1.5 text-xs border border-background-200 rounded-md bg-background-50">
                    <option value="each">each</option>
                    <option value="hours">hours</option>
                    <option value="set">set</option>
                    <option value="litre">litre</option>
                    <option value="fixed">fixed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Unit Price (£)</label>
                  <input type="number" value={line.unitPriceMinor / 100} onChange={e => updateLine(idx, 'unitPriceMinor', Math.round(Number(e.target.value) * 100))} min={0} step={0.01} className="w-full px-2 py-1.5 text-xs border border-background-200 rounded-md bg-background-50" />
                </div>
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Est. mins</label>
                  <input type="number" value={line.estimatedMinutes || ''} onChange={e => updateLine(idx, 'estimatedMinutes', Number(e.target.value) || 0)} min={0} placeholder="0" className="w-full px-2 py-1.5 text-xs border border-background-200 rounded-md bg-background-50" />
                </div>
                <div className="flex items-end">
                  <span className="text-sm font-medium text-foreground-700">{formatPounds(calcLineNet(line) + calcLineVat(line))}</span>
                </div>
              </div>
            </div>
          ))}

          <button onClick={addEmptyLine} className="w-full py-2.5 border-2 border-dashed border-background-200 rounded-lg text-sm text-foreground-500 hover:border-primary-300 hover:text-primary-600 transition-colors whitespace-nowrap">
            <i className="ri-add-line mr-1" aria-hidden="true"></i>Add Line Item
          </button>

          {lines.length > 0 && (
            <div className="text-right text-sm">
              <span className="text-foreground-500">Estimated total: </span>
              <span className="font-bold text-foreground-950">{formatPounds(calcTotal())}</span>
            </div>
          )}

          <div className="flex justify-between pt-2">
            <button onClick={() => setStep(1)} className="px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-900 rounded-md hover:bg-background-100 whitespace-nowrap">Back</button>
            <button onClick={() => setStep(3)} disabled={lines.length === 0 || !lines.some(l => l.description.trim())} className="px-4 py-2 bg-primary-500 text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap">Review Quote</button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg border border-background-200 bg-background-50 space-y-3">
            <h3 className="font-bold text-foreground-950">Quote Summary</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-foreground-500">Customer:</span> <span className="text-foreground-900">{customers.find(c => c.id === customerId)?.name || '—'}</span></div>
              <div><span className="text-foreground-500">Vehicle:</span> <span className="text-foreground-900">{customerVehicles.find(v => v.id === vehicleId)?.registration || '—'}</span></div>
              <div><span className="text-foreground-500">Title:</span> <span className="text-foreground-900">{title}</span></div>
              <div><span className="text-foreground-500">Approval:</span> <span className="text-foreground-900">{approvalMode === 'whole' ? 'Whole quote' : 'Item selectable'}</span></div>
              <div><span className="text-foreground-500">Expires:</span> <span className="text-foreground-900">{expiresDays > 0 ? `${expiresDays} days` : 'No expiry'}</span></div>
              <div><span className="text-foreground-500">Lines:</span> <span className="text-foreground-900">{lines.length} items</span></div>
            </div>
          </div>

          <div className="p-5 rounded-lg border border-background-200 bg-background-50">
            <h4 className="font-medium text-foreground-800 mb-3">Line Items</h4>
            <div className="space-y-2">
              {lines.filter(l => l.description.trim()).map(l => (
                <div key={l.key} className="flex items-center justify-between text-sm py-1.5 border-b border-background-100 last:border-0">
                  <div>
                    <span className="text-foreground-800">{l.description}</span>
                    <span className="text-foreground-400 ml-2 text-xs">×{l.quantity}</span>
                  </div>
                  <span className="font-medium text-foreground-900 whitespace-nowrap">{formatPounds(calcLineNet(l) + calcLineVat(l))}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-3 pt-3 border-t border-background-200">
              <span className="text-sm font-bold text-foreground-950">Gross Total (inc. VAT)</span>
              <span className="text-lg font-bold text-foreground-950">{formatPounds(calcTotal())}</span>
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button onClick={() => setStep(2)} className="px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-900 rounded-md hover:bg-background-100 whitespace-nowrap">Back</button>
            <button onClick={handleCreateQuote} disabled={saving} className="px-4 py-2 bg-primary-500 text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap">
              {saving ? 'Creating...' : 'Create Quote'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}