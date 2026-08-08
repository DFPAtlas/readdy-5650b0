import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { createInvoice, listCustomers, listVehicles, listJobsDetailed, getJobDetailed, listJobParts, listQuoteLines } from '@/lib/dataClient';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import { useToast } from '@/components/feature/Toast';
import type { Customer, Vehicle, Job, InvoiceLineItem } from '@/types';
import { VAT_RATES } from '@/types';

interface DraftLine {
  key: string;
  description: string;
  lineType: string;
  quantity: number;
  unit: string;
  unitPriceMinor: number;
  vatRateBasisPoints: number;
  sourceLabourId?: string;
  sourcePartId?: string;
  sourceQuoteLineId?: string;
}

function calcLine(line: DraftLine) {
  const net = Math.round(line.quantity * line.unitPriceMinor);
  const vat = Math.round(net * line.vatRateBasisPoints / 10000);
  return { net, vat, gross: net + vat };
}

export default function NewInvoicePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();
  const garageId = user?.garageId || '';

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);

  const [customerId, setCustomerId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [jobId, setJobId] = useState(searchParams.get('jobId') || '');
  const [title, setTitle] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 14); return d.toISOString().slice(0, 10);
  });
  const [lines, setLines] = useState<DraftLine[]>([{ key: '1', description: '', lineType: 'service', quantity: 1, unit: 'each', unitPriceMinor: 0, vatRateBasisPoints: 2000 }]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!garageId) return;
    Promise.all([listCustomers(garageId), listVehicles(garageId), listJobsDetailed(garageId)])
      .then(([c, v, j]) => { setCustomers(c); setVehicles(v); setJobs(j); })
      .catch(() => {});
  }, [garageId]);

  // Pre-fill from job
  useEffect(() => {
    if (!jobId || !garageId) return;
    setLoading(true);
    (async () => {
      try {
        const job = await getJobDetailed(garageId, jobId);
        if (job) {
          setCustomerId(job.customerId);
          setVehicleId(job.vehicleId);
          setTitle(job.title || '');
          // Load job parts as line items
          const parts = await listJobParts(garageId, jobId);
          if (parts.length > 0) {
            const newLines: DraftLine[] = parts.filter(p => p.status === 'fitted' || p.status === 'issued').map((p, i) => ({
              key: `part-${i}`,
              description: p.descriptionSnapshot || p.partName || 'Part',
              lineType: 'part',
              quantity: Math.max(1, p.quantityIssuedMilli / 1000 || p.quantityRequiredMilli / 1000),
              unit: 'each',
              unitPriceMinor: p.unitSalePriceMinor,
              vatRateBasisPoints: p.vatRateBasisPoints,
              sourcePartId: p.id,
            }));
            if (newLines.length > 0) setLines(newLines);
          }
        }
      } catch { /* pre-fill failed, continue with manual entry */ } finally { setLoading(false); }
    })();
  }, [jobId, garageId]);

  function addLine() {
    setLines([...lines, { key: String(Date.now()), description: '', lineType: 'service', quantity: 1, unit: 'each', unitPriceMinor: 0, vatRateBasisPoints: 2000 }]);
  }

  function removeLine(key: string) {
    if (lines.length <= 1) return;
    setLines(lines.filter(l => l.key !== key));
  }

  function updateLine(key: string, field: string, value: unknown) {
    setLines(lines.map(l => l.key === key ? { ...l, [field]: value } : l));
  }

  const totals = lines.reduce((acc, l) => {
    const { net, vat, gross } = calcLine(l);
    return { net: acc.net + net, vat: acc.vat + vat, gross: acc.gross + gross };
  }, { net: 0, vat: 0, gross: 0 });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!customerId) { addToast('error', 'Please select a customer'); return; }
    if (!title.trim()) { addToast('error', 'Please enter a title'); return; }
    setSubmitting(true);
    try {
      const result = await createInvoice({
        garageId, customerId, vehicleId: vehicleId || null, jobId: jobId || null,
        title: title.trim(), customerNote: customerNote.trim() || null,
        internalNote: internalNote.trim() || null, dueDate,
        lines: lines.filter(l => l.description.trim()).map((l, i) => ({
          description: l.description.trim(), lineType: l.lineType, quantity: l.quantity,
          unit: l.unit, unitPriceMinor: l.unitPriceMinor, vatRateBasisPoints: l.vatRateBasisPoints,
          sourceLabourId: l.sourceLabourId, sourcePartId: l.sourcePartId,
          sourceQuoteLineId: l.sourceQuoteLineId, displayOrder: i,
        })),
      });
      addToast('success', `Invoice ${result.invoiceNumber} created`);
      navigate(`/dashboard/invoices/${result.id}`);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to create invoice');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">New Invoice</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading job data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">New Invoice</h1>
        <p className="mt-1 text-sm text-foreground-500">Create a new customer invoice.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            {/* Details */}
            <div className="bg-background-50 border border-background-200 rounded-lg p-5">
              <h2 className="text-base font-semibold text-foreground-900 font-heading mb-4">Invoice Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select label="Customer *" value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
                  <option value="">Select customer...</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
                <Select label="Vehicle" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                  <option value="">Select vehicle...</option>
                  {vehicles.filter(v => !customerId || v.customerId === customerId).map(v => <option key={v.id} value={v.id}>{v.registration} — {v.make} {v.model}</option>)}
                </Select>
                <Select label="Link to Job" value={jobId} onChange={(e) => setJobId(e.target.value)}>
                  <option value="">No job</option>
                  {jobs.map(j => <option key={j.id} value={j.id}>{j.jobNumber} — {j.title}</option>)}
                </Select>
                <Input label="Title *" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Full Service & MOT" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <Input label="Due Date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
              <Textarea label="Customer Note" value={customerNote} onChange={(e) => setCustomerNote(e.target.value)} placeholder="Appears on the invoice sent to the customer" rows={2} className="mt-4" />
              <Textarea label="Internal Note" value={internalNote} onChange={(e) => setInternalNote(e.target.value)} placeholder="Not visible to the customer" rows={2} className="mt-4" />
            </div>

            {/* Line Items */}
            <div className="bg-background-50 border border-background-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-foreground-900 font-heading">Line Items</h2>
                <Button type="button" variant="outline" size="sm" onClick={addLine} leadingIcon="ri-add-line">Add Line</Button>
              </div>
              <div className="space-y-4">
                {lines.map((line, idx) => {
                  const { net, vat, gross } = calcLine(line);
                  return (
                    <div key={line.key} className="flex flex-col gap-3 p-4 border border-background-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Select value={line.lineType} onChange={(e) => updateLine(line.key, 'lineType', e.target.value)} className="w-28">
                          <option value="service">Service</option>
                          <option value="labour">Labour</option>
                          <option value="part">Part</option>
                          <option value="fee">Fee</option>
                          <option value="discount">Discount</option>
                        </Select>
                        <Input value={line.description} onChange={(e) => updateLine(line.key, 'description', e.target.value)} placeholder="Description" className="flex-1" />
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <Input type="number" value={line.quantity} onChange={(e) => updateLine(line.key, 'quantity', parseFloat(e.target.value) || 1)} placeholder="Qty" className="w-20" min="0.01" step="0.5" />
                        <Select value={line.unit} onChange={(e) => updateLine(line.key, 'unit', e.target.value)} className="w-24">
                          <option value="each">each</option>
                          <option value="hrs">hrs</option>
                          <option value="set">set</option>
                          <option value="L">L</option>
                          <option value="fixed">fixed</option>
                        </Select>
                        <div className="relative flex-1 min-w-[100px]">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400">£</span>
                          <Input type="number" value={line.unitPriceMinor / 100} onChange={(e) => updateLine(line.key, 'unitPriceMinor', Math.round(parseFloat(e.target.value || '0') * 100))} placeholder="0.00" className="pl-8" min="0" step="0.01" />
                        </div>
                        <Select value={String(line.vatRateBasisPoints)} onChange={(e) => updateLine(line.key, 'vatRateBasisPoints', parseInt(e.target.value))} className="w-40">
                          {VAT_RATES.map(r => <option key={r.rate} value={String(r.rate)}>{r.label}</option>)}
                        </Select>
                        <span className="text-sm font-medium text-foreground-700 whitespace-nowrap">£{(gross / 100).toFixed(2)}</span>
                        {lines.length > 1 && (
                          <button type="button" onClick={() => removeLine(line.key)} className="text-red-500 hover:text-red-700 p-1" aria-label="Remove line">
                            <i className="ri-delete-bin-line" aria-hidden="true"></i>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-background-50 border border-background-200 rounded-lg p-5 sticky top-6">
              <h3 className="text-sm font-semibold text-foreground-700 uppercase tracking-wide mb-4">Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-foreground-500">Net Total</span><span className="font-medium text-foreground-900">£{(totals.net / 100).toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-foreground-500">VAT</span><span className="font-medium text-foreground-900">£{(totals.vat / 100).toFixed(2)}</span></div>
                <div className="border-t border-background-200 pt-2 flex justify-between"><span className="font-semibold text-foreground-900">Gross Total</span><span className="font-semibold text-foreground-900 text-lg">£{(totals.gross / 100).toFixed(2)}</span></div>
                <div className="flex justify-between text-xs text-foreground-400"><span>{lines.length} line{lines.length !== 1 ? 's' : ''}</span><span>{customerId ? 'Customer selected' : 'No customer'}</span></div>
              </div>
              <div className="mt-5 flex flex-col gap-2">
                <Button type="submit" variant="primary" loading={submitting} className="w-full">Create Invoice</Button>
                <Button type="button" variant="outline" className="w-full" onClick={() => navigate(-1)}>Cancel</Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}