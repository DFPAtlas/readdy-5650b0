import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getInvoice, issueInvoice, voidInvoice, recordPayment, createCreditNote, listInvoiceLines, listInvoiceEvents, listPayments, listPaymentAllocations, createInvoicePaymentSession } from '@/lib/dataClient';
import StatusBadge from '@/components/feature/StatusBadge';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import Modal from '@/components/feature/Modal';
import { useToast } from '@/components/feature/Toast';
import type { Invoice, InvoiceLineItem, InvoiceEvent, Payment } from '@/types';
import { INVOICE_STATUS_LABELS, PAYMENT_METHOD_LABELS, VAT_RATES } from '@/types';

function formatCurrency(pence: number): string { return `£${(pence / 100).toFixed(2)}`; }

const statusVariant: Record<string, 'positive' | 'neutral' | 'warning' | 'negative'> = {
  draft: 'neutral', issued: 'neutral', sent: 'neutral', partially_paid: 'warning',
  paid: 'positive', overdue: 'negative', voided: 'negative', credited: 'neutral',
};

export default function InvoiceDetailPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const garageId = user?.garageId || '';

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [lines, setLines] = useState<InvoiceLineItem[]>([]);
  const [events, setEvents] = useState<InvoiceEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'lines' | 'payments' | 'activity'>('lines');

  // Modals
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showVoidModal, setShowVoidModal] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payMethod, setPayMethod] = useState('bank_transfer');
  const [payRef, setPayRef] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [creditReason, setCreditReason] = useState('');
  const [creditReasonCode, setCreditReasonCode] = useState('customer_request');
  const [actioning, setActioning] = useState(false);

  const load = useCallback(async () => {
    if (!garageId || !invoiceId) return;
    setLoading(true);
    try {
      const [inv, ln, ev] = await Promise.all([
        getInvoice(garageId, invoiceId),
        listInvoiceLines(garageId, invoiceId),
        listInvoiceEvents(garageId, invoiceId),
      ]);
      if (!inv) { setError('Invoice not found'); return; }
      setInvoice(inv);
      setLines(ln);
      setEvents(ev);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoice');
    } finally { setLoading(false); }
  }, [garageId, invoiceId]);

  useEffect(() => { load(); }, [load]);

  async function handleIssue() {
    if (!invoiceId) return;
    setActioning(true);
    try {
      await issueInvoice(invoiceId);
      addToast('success', 'Invoice issued');
      setShowIssueModal(false);
      load();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to issue');
    } finally { setActioning(false); }
  }

  async function handleVoid() {
    if (!invoiceId || !voidReason.trim()) return;
    setActioning(true);
    try {
      await voidInvoice(invoiceId, voidReason.trim());
      addToast('success', 'Invoice voided');
      setShowVoidModal(false);
      setVoidReason('');
      load();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to void');
    } finally { setActioning(false); }
  }

  async function handleRecordPayment() {
    if (!invoiceId) return;
    setActioning(true);
    try {
      const amountMinor = payAmount ? Math.round(parseFloat(payAmount) * 100) : undefined;
      await recordPayment(invoiceId, { amountMinor, paymentMethod: payMethod, paymentReference: payRef || undefined });
      addToast('success', 'Payment recorded');
      setShowPaymentModal(false);
      setPayAmount('');
      setPayRef('');
      load();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to record payment');
    } finally { setActioning(false); }
  }

  async function handleStripePay() {
    if (!invoiceId) return;
    setActioning(true);
    try {
      const { url } = await createInvoicePaymentSession(invoiceId);
      window.location.href = url;
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to create payment');
      setActioning(false);
    }
  }

  async function handleCreditNote() {
    if (!invoiceId || !creditReason.trim()) return;
    setActioning(true);
    try {
      await createCreditNote(invoiceId, { reason: creditReason.trim(), reasonCode: creditReasonCode });
      addToast('success', 'Credit note created');
      setShowCreditModal(false);
      setCreditReason('');
      load();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to create credit note');
    } finally { setActioning(false); }
  }

  const eventLabels: Record<string, string> = {
    draft_created: 'Draft created', issued: 'Invoice issued', voided: 'Invoice voided',
    payment_received: 'Payment received', credit_note_issued: 'Credit note issued',
    stripe_payment_confirmed: 'Stripe payment confirmed', link_viewed: 'Link viewed',
    sent: 'Invoice sent',
  };

  if (loading) {
    return <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center"><div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" /><p className="text-sm text-foreground-500">Loading invoice...</p></div>;
  }

  if (error || !invoice) {
    return <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center"><p className="text-sm text-red-700 mb-3">{error || 'Not found'}</p><Button variant="outline" size="sm" onClick={() => navigate('/dashboard/invoices')}>Back to Invoices</Button></div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard/invoices')} className="text-foreground-400 hover:text-foreground-700 transition-colors" aria-label="Back">
              <i className="ri-arrow-left-line text-xl" aria-hidden="true"></i>
            </button>
            <h1 className="text-xl font-bold text-foreground-950 font-heading">{invoice.invoiceNumber || 'Draft Invoice'}</h1>
            <StatusBadge label={INVOICE_STATUS_LABELS[invoice.status] || invoice.status} variant={statusVariant[invoice.status] || 'neutral'} />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-foreground-500">
            <span>{invoice.customerName || 'No customer'}</span>
            {invoice.vehicleRegistration && <span className="font-mono">{invoice.vehicleRegistration}</span>}
            {invoice.jobNumber && <span>Job {invoice.jobNumber}</span>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {invoice.status === 'draft' && (
            <>
              <Button variant="primary" size="sm" onClick={() => setShowIssueModal(true)}>Issue Invoice</Button>
              <Button variant="outline" size="sm" onClick={() => navigate(`/dashboard/invoices/new?jobId=${invoice.jobId || ''}`)}>Edit</Button>
              <Button variant="outline" size="sm" onClick={() => setShowVoidModal(true)}>Void</Button>
            </>
          )}
          {['issued','sent','partially_paid'].includes(invoice.status) && (
            <>
              <Button variant="primary" size="sm" onClick={() => setShowPaymentModal(true)}>Record Payment</Button>
              <Button variant="outline" size="sm" onClick={handleStripePay} loading={actioning} leadingIcon="ri-bank-card-line">Pay Online</Button>
              <Button variant="outline" size="sm" onClick={() => setShowCreditModal(true)}>Credit Note</Button>
              <Button variant="outline" size="sm" onClick={() => setShowVoidModal(true)}>Void</Button>
            </>
          )}
          {invoice.status === 'paid' && (
            <Button variant="outline" size="sm" onClick={() => setShowCreditModal(true)}>Credit Note</Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wide">Total</p>
          <p className="text-xl font-bold text-foreground-950 font-heading mt-1">{formatCurrency(invoice.grossTotalMinor)}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wide">Paid</p>
          <p className="text-xl font-bold text-accent-600 font-heading mt-1">{formatCurrency(invoice.amountPaidMinor)}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wide">Balance</p>
          <p className={`text-xl font-bold font-heading mt-1 ${invoice.balanceDueMinor > 0 ? 'text-red-600' : 'text-accent-600'}`}>{formatCurrency(invoice.balanceDueMinor)}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wide">Due Date</p>
          <p className="text-xl font-bold text-foreground-950 font-heading mt-1 text-sm">{invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="mb-6">
        <div className="inline-flex items-center bg-background-200 rounded-full p-1" role="tablist">
          {[
            { id: 'lines' as const, label: 'Line Items' },
            { id: 'payments' as const, label: 'Payments' },
            { id: 'activity' as const, label: 'Activity' },
          ].map(tab => (
            <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-background-50 text-foreground-950 shadow-sm' : 'text-foreground-600 hover:text-foreground-800'}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'lines' && (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200 bg-background-100">
                  <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Description</th>
                  <th className="text-center px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Qty</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Unit Price</th>
                  <th className="text-center px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">VAT</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Net</th>
                  <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Gross</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-background-100">
                {lines.map(l => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 text-foreground-700">{l.description}</td>
                    <td className="px-4 py-3 text-center text-foreground-700">{l.quantity} {l.unit}</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{formatCurrency(l.unitPriceMinor)}</td>
                    <td className="px-4 py-3 text-center text-foreground-500 text-xs">{((l.vatRateBasisPoints || 2000) / 100).toFixed(0)}%</td>
                    <td className="px-4 py-3 text-right text-foreground-700">{formatCurrency(l.netTotalMinor)}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground-900">{formatCurrency(l.grossTotalMinor)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-background-300 bg-background-100">
                  <td colSpan={4} className="px-4 py-3 text-right font-semibold text-foreground-700">Totals</td>
                  <td className="px-4 py-3 text-right font-semibold text-foreground-900">{formatCurrency(invoice.netTotalMinor)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-foreground-900">{formatCurrency(invoice.grossTotalMinor)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <PaymentsTab garageId={garageId} invoiceId={invoiceId!} />
      )}

      {activeTab === 'activity' && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          {events.length === 0 ? (
            <p className="text-sm text-foreground-400 text-center py-8">No activity recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {events.map(ev => (
                <div key={ev.id} className="flex items-start gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-primary-400 mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-foreground-800">{eventLabels[ev.eventType] || ev.eventType}</p>
                    <p className="text-xs text-foreground-400 mt-0.5">{new Date(ev.createdAt).toLocaleString('en-GB')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Internal Notes */}
      {invoice.internalNotes && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-xs text-amber-600 uppercase tracking-wide font-semibold mb-1">Internal Notes</p>
          <p className="text-sm text-amber-800">{invoice.internalNotes}</p>
        </div>
      )}

      {/* Issue Confirmation Modal */}
      <Modal open={showIssueModal} onClose={() => setShowIssueModal(false)} title="Issue Invoice" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-foreground-600">Issue this invoice to <strong>{invoice.customerName || 'the customer'}</strong> for <strong>{formatCurrency(invoice.grossTotalMinor)}</strong>?</p>
          <p className="text-xs text-foreground-400">The invoice will be locked and an invoice number assigned. It cannot be edited after issuing.</p>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowIssueModal(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={handleIssue} loading={actioning}>Issue Invoice</Button>
          </div>
        </div>
      </Modal>

      {/* Void Confirmation Modal */}
      <Modal open={showVoidModal} onClose={() => setShowVoidModal(false)} title="Void Invoice" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-red-700">This action cannot be undone. The voided invoice will remain in your records.</p>
          <Textarea label="Reason *" value={voidReason} onChange={(e) => setVoidReason(e.target.value)} placeholder="Why is this invoice being voided?" rows={3} required />
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowVoidModal(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1 bg-red-600 hover:bg-red-700" onClick={handleVoid} loading={actioning} disabled={!voidReason.trim()}>Void Invoice</Button>
          </div>
        </div>
      </Modal>

      {/* Record Payment Modal */}
      <Modal open={showPaymentModal} onClose={() => setShowPaymentModal(false)} title="Record Payment" size="sm">
        <div className="space-y-4">
          <Select label="Payment Method" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
            {Object.entries(PAYMENT_METHOD_LABELS).filter(([k]) => k !== 'stripe').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Input label="Amount (£)" type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} placeholder={invoice.balanceDueMinor > 0 ? (invoice.balanceDueMinor / 100).toFixed(2) : '0.00'} min="0.01" step="0.01" />
          <Input label="Reference (optional)" value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="e.g. bank ref or cheque number" />
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowPaymentModal(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={handleRecordPayment} loading={actioning}>Record Payment</Button>
          </div>
        </div>
      </Modal>

      {/* Credit Note Modal */}
      <Modal open={showCreditModal} onClose={() => setShowCreditModal(false)} title="Create Credit Note" size="sm">
        <div className="space-y-4">
          <Select label="Reason" value={creditReasonCode} onChange={(e) => setCreditReasonCode(e.target.value)}>
            <option value="customer_request">Customer Request</option>
            <option value="incorrect_charge">Incorrect Charge</option>
            <option value="goodwill">Goodwill Gesture</option>
            <option value="duplicate">Duplicate Invoice</option>
            <option value="other">Other</option>
          </Select>
          <Textarea label="Details *" value={creditReason} onChange={(e) => setCreditReason(e.target.value)} placeholder="Explain why this credit note is being issued" rows={3} required />
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowCreditModal(false)}>Cancel</Button>
            <Button variant="primary" className="flex-1" onClick={handleCreditNote} loading={actioning} disabled={!creditReason.trim()}>Create Credit Note</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function PaymentsTab({ garageId, invoiceId }: { garageId: string; invoiceId: string }) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!garageId || !invoiceId) return;
    setLoading(true);
    listPayments(garageId).then(ps => {
      // Filter for this invoice via payment allocations
      listPaymentAllocations(garageId, undefined, invoiceId).then(allocs => {
        const payIds = new Set(allocs.map(a => a.paymentId));
        setPayments(ps.filter(p => payIds.has(p.id)));
        setLoading(false);
      }).catch(() => setLoading(false));
    }).catch(() => setLoading(false));
  }, [garageId, invoiceId]);

  if (loading) return <div className="bg-background-50 border border-background-200 rounded-lg p-8 text-center"><div className="animate-spin h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" /></div>;

  return (
    <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
      {payments.length === 0 ? (
        <p className="text-sm text-foreground-400 text-center py-8">No payments recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Method</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Amount</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Reference</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Date</th>
                <th className="text-center px-4 py-3 font-semibold text-foreground-700 text-xs uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-100">
              {payments.map(p => (
                <tr key={p.id}>
                  <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5 font-medium text-foreground-800"><i className={p.provider === 'stripe' ? 'ri-bank-card-line text-accent-600' : 'ri-cash-line text-foreground-400'} aria-hidden="true"></i>{PAYMENT_METHOD_LABELS[p.method] || p.method}</span></td>
                  <td className="px-4 py-3 text-right font-medium text-accent-600">{formatCurrency(p.amount)}</td>
                  <td className="px-4 py-3 text-xs text-foreground-500 font-mono max-w-[120px] truncate">{p.reference || '—'}</td>
                  <td className="px-4 py-3 text-right text-xs text-foreground-500 whitespace-nowrap">{p.receivedAt ? new Date(p.receivedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</td>
                  <td className="px-4 py-3 text-center"><StatusBadge label={p.status === 'confirmed' ? 'Confirmed' : p.status} variant="positive" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}