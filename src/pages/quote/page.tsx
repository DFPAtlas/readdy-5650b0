import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { validateCustomerQuote, respondCustomerQuote } from '@/lib/dataClient';
import type { CustomerQuoteData } from '@/types';
import { QUOTE_LINE_CATEGORY_LABELS } from '@/types';

function formatPounds(minor: number): string { return `£${(minor / 100).toFixed(2)}`; }

export default function CustomerQuotePage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<CustomerQuoteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerComment, setCustomerComment] = useState('');
  const [lineDecisions, setLineDecisions] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resultStatus, setResultStatus] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!token) return;
    validateCustomerQuote(token)
      .then(d => { setData(d); if (d.lines) setLineDecisions(Object.fromEntries(d.lines.filter(l => l.customerChoice === 'selectable').map(l => [l.id, 'declined']))); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleSubmit(decision: 'approve' | 'decline') {
    if (!token || !customerName.trim()) { setError('Please enter your full name'); return; }
    if (decision === 'approve' && !confirmed) { setError('Please confirm the checkboxes below'); return; }

    setSubmitting(true);
    setError('');
    try {
      const body: any = { token, decision, customerName, customerComment };
      if (decision === 'approve' && data?.quote?.approvalMode === 'item_selectable' && data.lines) {
        body.lineDecisions = data.lines.map(l => ({
          lineId: l.id,
          decision: l.customerChoice === 'mandatory' ? 'approved' : (lineDecisions[l.id] || 'declined'),
        }));
      }
      const result = await respondCustomerQuote(body);
      setResultStatus(result.status);
      setSubmitted(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background-50">
      <p className="text-sm text-foreground-500">Loading quote...</p>
    </div>
  );

  if (error && !data) return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center"><i className="ri-error-warning-line text-2xl text-red-500" aria-hidden="true"></i></div>
        <h2 className="text-lg font-bold text-foreground-950">This quote link is invalid or no longer available.</h2>
        <p className="text-sm text-foreground-500 mt-2">The link may have expired, been revoked, or already been used.</p>
      </div>
    </div>
  );

  if (!data || !data.valid) return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-foreground-100 flex items-center justify-center"><i className="ri-time-line text-2xl text-foreground-400" aria-hidden="true"></i></div>
        <h2 className="text-lg font-bold text-foreground-950">This quote link is invalid or no longer available.</h2>
        <p className="text-sm text-foreground-500 mt-2">The link may have expired, been revoked, or already been used.</p>
      </div>
    </div>
  );

  if (submitted) return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center"><i className="ri-check-line text-2xl text-green-600" aria-hidden="true"></i></div>
        <h2 className="text-lg font-bold text-foreground-950">
          {resultStatus === 'approved' ? 'Quote Approved!' : resultStatus === 'partially_approved' ? 'Work Approved!' : 'Quote Declined'}
        </h2>
        <p className="text-sm text-foreground-500 mt-2">
          {resultStatus === 'declined' ? 'Your response has been recorded. The garage will be notified.' : 'Thank you. The garage has been notified and will proceed with the authorised work.'}
        </p>
      </div>
    </div>
  );

  const { quote, garage, customer, vehicle, lines } = data;
  if (!quote) return null;

  const mandatoryLines = (lines || []).filter(l => l.customerChoice === 'mandatory');
  const selectableLines = (lines || []).filter(l => l.customerChoice === 'selectable');
  const selectedApprovedTotal = selectableLines.reduce((sum, l) => sum + (lineDecisions[l.id] === 'approved' ? l.grossTotalMinor : 0), 0);
  const totalApproved = mandatoryLines.reduce((sum, l) => sum + l.grossTotalMinor, 0) + selectedApprovedTotal;

  return (
    <div className="min-h-screen bg-background-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <p className="text-sm text-foreground-500">{garage?.name}</p>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading mt-1">Quote {quote.quoteNumber}</h1>
          {vehicle && (
            <p className="text-lg text-foreground-700 mt-1">{vehicle.registration} — {vehicle.make} {vehicle.model}</p>
          )}
          {data.jobNumber && <p className="text-xs text-foreground-400 mt-0.5">Job reference: {data.jobNumber}</p>}
        </div>

        {/* Customer message */}
        {quote.customerMessage && (
          <div className="p-4 rounded-lg bg-primary-50 border border-primary-100 text-sm text-foreground-800">{quote.customerMessage}</div>
        )}

        {/* Required items */}
        {mandatoryLines.length > 0 && (
          <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
            <div className="px-4 py-3 bg-background-100">
              <h3 className="font-medium text-foreground-900 text-sm">Required Work</h3>
            </div>
            <div className="divide-y divide-background-100">
              {mandatoryLines.map(l => (
                <div key={l.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground-900">{l.description}</p>
                    <p className="text-xs text-foreground-500">{l.quantityMilli > 1000 ? `${l.quantityMilli / 1000} ${l.unit}` : ''} {formatPounds(l.unitPriceMinor)}{l.unit === 'hours' ? '/hr' : ''} {l.vatRateBasisPoints > 0 ? `+VAT` : 'No VAT'}</p>
                  </div>
                  <span className="text-sm font-bold text-foreground-950 whitespace-nowrap">{formatPounds(l.grossTotalMinor)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Optional items */}
        {selectableLines.length > 0 && (
          <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
            <div className="px-4 py-3 bg-background-100">
              <h3 className="font-medium text-foreground-900 text-sm">Optional / Recommended Work</h3>
              <p className="text-xs text-foreground-500">Select the items you would like to approve</p>
            </div>
            <div className="divide-y divide-background-100">
              {selectableLines.map(l => (
                <div key={l.id} className="px-4 py-3 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground-900">{l.description}</p>
                      <p className="text-xs text-foreground-500 mt-0.5">
                        {l.category && <span className="mr-2">{QUOTE_LINE_CATEGORY_LABELS[l.category as keyof typeof QUOTE_LINE_CATEGORY_LABELS]}</span>}
                        {formatPounds(l.grossTotalMinor)}
                      </p>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer whitespace-nowrap">
                      <input type="radio" name={`line-${l.id}`} checked={lineDecisions[l.id] === 'approved'} onChange={() => setLineDecisions({ ...lineDecisions, [l.id]: 'approved' })}
                        className="w-4 h-4 text-primary-500 accent-primary-500" />
                      <span className="text-xs text-foreground-700">Approve</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer ml-3 whitespace-nowrap">
                      <input type="radio" name={`line-${l.id}`} checked={lineDecisions[l.id] === 'declined'} onChange={() => setLineDecisions({ ...lineDecisions, [l.id]: 'declined' })}
                        className="w-4 h-4 text-foreground-400 accent-foreground-400" />
                      <span className="text-xs text-foreground-500">Decline</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Totals */}
        <div className="rounded-lg border border-background-200 bg-background-50 p-4 space-y-2">
          <div className="flex justify-between text-sm"><span className="text-foreground-500">Required subtotal</span><span className="text-foreground-900">{formatPounds(quote.netTotalMinor - (quote.vatTotalMinor || 0))}</span></div>
          {selectableLines.length > 0 && (
            <div className="flex justify-between text-sm"><span className="text-foreground-500">Selected optional</span><span className="text-foreground-900">{formatPounds(selectedApprovedTotal)}</span></div>
          )}
          <div className="flex justify-between text-sm"><span className="text-foreground-500">VAT</span><span className="text-foreground-900">{formatPounds(quote.vatTotalMinor)}</span></div>
          <div className="flex justify-between text-sm font-bold pt-2 border-t border-background-200"><span className="text-foreground-950">Total</span><span className="text-foreground-950">{formatPounds(quote.grossTotalMinor)}</span></div>
          {selectableLines.length > 0 && totalApproved !== quote.grossTotalMinor && (
            <div className="flex justify-between text-sm font-bold text-accent-700 pt-1"><span>If approved as selected</span><span>{formatPounds(totalApproved)}</span></div>
          )}
        </div>

        {/* Expiry */}
        {quote.expiresAt && (
          <div className="text-center text-xs text-foreground-400">
            Quote expires {new Date(quote.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm">{error}</div>
        )}

        {/* Response form */}
        {!submitted && (
          <div className="rounded-lg border border-background-200 bg-background-50 p-5 space-y-4">
            <h3 className="font-medium text-foreground-900 text-sm">Your Response</h3>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Your full name</label>
              <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Enter your full name" className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Comments (optional)</label>
              <textarea value={customerComment} onChange={e => setCustomerComment(e.target.value)} rows={2} placeholder="Any comments for the garage..." maxLength={500} className="w-full px-3 py-2 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
            </div>
            <div className="space-y-3 pt-2">
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1 w-4 h-4 text-primary-500 accent-primary-500 rounded" />
                <span className="text-xs text-foreground-600">I confirm that I am authorised to approve or decline this work.</span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1 w-4 h-4 text-primary-500 accent-primary-500 rounded" />
                <span className="text-xs text-foreground-600">I understand that approved work may be carried out and charged by the garage.</span>
              </label>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button onClick={() => handleSubmit('approve')} disabled={submitting || !confirmed}
                className="flex-1 px-4 py-3 bg-primary-500 text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap">
                {submitting ? 'Submitting...' : 'Approve Selected Work'}
              </button>
              <button onClick={() => handleSubmit('decline')} disabled={submitting}
                className="flex-1 px-4 py-3 border border-red-200 text-red-600 rounded-md text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50 whitespace-nowrap">
                Decline Quote
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}