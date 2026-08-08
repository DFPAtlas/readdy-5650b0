import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getQuote, listQuoteLines, addQuoteLine, updateQuoteLine, deleteQuoteLine, sendCustomerQuote, cancelQuote, reviseQuote, listQuoteEvents, listQuoteDecisions } from '@/lib/dataClient';
import type { Quote, QuoteLineItem, QuoteEvent, QuoteCustomerDecision } from '@/types';
import { QUOTE_STATUS_LABELS, QUOTE_LINE_TYPE_LABELS, QUOTE_LINE_CATEGORY_LABELS, VAT_RATES } from '@/types';

function formatPounds(minor: number): string { return `£${(minor / 100).toFixed(2)}`; }
function formatDate(iso: string | null): string { if (!iso) return '—'; return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }

const STATUS_BADGE_COLORS: Record<string, string> = {
  draft: 'bg-foreground-100 text-foreground-700',
  ready_to_send: 'bg-secondary-100 text-secondary-700',
  sent: 'bg-accent-100 text-accent-700',
  viewed: 'bg-primary-100 text-primary-700',
  partially_approved: 'bg-accent-100 text-accent-700',
  approved: 'bg-green-100 text-green-700',
  declined: 'bg-red-100 text-red-700',
  expired: 'bg-foreground-100 text-foreground-500',
  superseded: 'bg-foreground-100 text-foreground-500',
  cancelled: 'bg-foreground-100 text-foreground-500',
  converted_to_invoice: 'bg-primary-100 text-primary-700',
};

export default function QuoteDetailPage() {
  const { quoteId } = useParams<{ quoteId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quote, setQuote] = useState<Quote | null>(null);
  const [lines, setLines] = useState<QuoteLineItem[]>([]);
  const [events, setEvents] = useState<QuoteEvent[]>([]);
  const [decisions, setDecisions] = useState<QuoteCustomerDecision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [showSendConfirm, setShowSendConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState('items');

  const fetchAll = useCallback(async () => {
    if (!user?.garageId || !quoteId) return;
    setLoading(true);
    setError('');
    try {
      const [q, l, e, d] = await Promise.all([
        getQuote(user.garageId, quoteId),
        listQuoteLines(user.garageId, quoteId),
        listQuoteEvents(user.garageId, quoteId),
        listQuoteDecisions(user.garageId, quoteId),
      ]);
      setQuote(q);
      setLines(l);
      setEvents(e);
      setDecisions(d);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user?.garageId, quoteId]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  async function handleSend() {
    if (!quoteId) return;
    setSending(true);
    setError('');
    try {
      await sendCustomerQuote(quoteId);
      setShowSendConfirm(false);
      fetchAll();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  }

  async function handleCancel() {
    if (!user?.garageId || !quoteId) return;
    try {
      await cancelQuote(quoteId, user.garageId);
      fetchAll();
    } catch (e: any) { setError(e.message); }
  }

  async function handleRevise() {
    if (!user?.garageId || !quoteId) return;
    try {
      const r = await reviseQuote(quoteId, user.garageId);
      navigate(`/dashboard/quotes/${r.id}`);
    } catch (e: any) { setError(e.message); }
  }

  if (loading) return <div className="text-center py-12 text-sm text-foreground-500">Loading...</div>;
  if (!quote) return <div className="text-center py-12 text-sm text-foreground-500">Quote not found.</div>;

  const isDraft = quote.status === 'draft' || quote.status === 'ready_to_send';
  const isSent = quote.status === 'sent' || quote.status === 'viewed';
  const canSend = isDraft && lines.length > 0;
  const canEdit = isDraft;
  const isTerminal = ['approved', 'partially_approved', 'declined', 'expired', 'superseded', 'cancelled', 'converted_to_invoice'].includes(quote.status);
  const canRevise = ['sent', 'viewed', 'declined', 'expired'].includes(quote.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <Link to="/dashboard/quotes" className="text-foreground-400 hover:text-foreground-600">
              <i className="ri-arrow-left-line" aria-hidden="true"></i>
            </Link>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">{quote.quoteNumber}</h1>
            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE_COLORS[quote.status] || 'bg-foreground-100'}`}>
              {QUOTE_STATUS_LABELS[quote.status] || quote.status}
            </span>
          </div>
          <p className="text-sm text-foreground-500 mt-1">{quote.title}</p>
        </div>
        <div className="flex items-center gap-2">
          {canSend && (
            <button onClick={() => setShowSendConfirm(true)} className="px-4 py-2 bg-primary-500 text-white rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
              <i className="ri-send-plane-line mr-1" aria-hidden="true"></i>Send to Customer
            </button>
          )}
          {canEdit && (
            <Link to={`/dashboard/quotes/new?quoteId=${quoteId}`} className="px-4 py-2 bg-secondary-500 text-white rounded-md text-sm font-medium hover:bg-secondary-600 transition-colors whitespace-nowrap">
              <i className="ri-pencil-line mr-1" aria-hidden="true"></i>Edit
            </Link>
          )}
          {canRevise && (
            <button onClick={handleRevise} className="px-4 py-2 bg-secondary-500 text-white rounded-md text-sm font-medium hover:bg-secondary-600 transition-colors whitespace-nowrap">
              <i className="ri-file-copy-line mr-1" aria-hidden="true"></i>Create Revision
            </button>
          )}
          {isDraft && (
            <button onClick={handleCancel} className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap">
              <i className="ri-close-circle-line mr-1" aria-hidden="true"></i>Cancel
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm flex items-center gap-2">
          <i className="ri-error-warning-line" aria-hidden="true"></i>{error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-lg border border-background-200 bg-background-50">
          <p className="text-xs text-foreground-500">Customer</p>
          <p className="text-sm font-medium text-foreground-900">{quote.customerName || '—'}</p>
        </div>
        <div className="p-3 rounded-lg border border-background-200 bg-background-50">
          <p className="text-xs text-foreground-500">Vehicle</p>
          <p className="text-sm font-medium text-foreground-900 font-mono">{quote.vehicleRegistration || '—'} {quote.vehicleMake} {quote.vehicleModel}</p>
        </div>
        <div className="p-3 rounded-lg border border-background-200 bg-background-50">
          <p className="text-xs text-foreground-500">Total</p>
          <p className="text-lg font-bold text-foreground-950">{formatPounds(quote.grossTotalMinor)}</p>
        </div>
        <div className="p-3 rounded-lg border border-background-200 bg-background-50">
          <p className="text-xs text-foreground-500">Version</p>
          <p className="text-sm font-medium text-foreground-900">{quote.versionNumber}{quote.parentQuoteId ? ' (revised)' : ''}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-background-200">
        {['items', 'activity', 'decisions'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab ? 'border-primary-500 text-primary-600' : 'border-transparent text-foreground-500 hover:text-foreground-700'}`}>
            {tab === 'items' ? 'Line Items' : tab === 'activity' ? 'Activity' : 'Decisions'}
          </button>
        ))}
      </div>

      {/* Line Items tab */}
      {activeTab === 'items' && (
        <div className="space-y-2">
          {lines.length === 0 ? (
            <p className="text-sm text-foreground-500 py-6 text-center">No line items</p>
          ) : (
            lines.map(line => (
              <div key={line.id} className="p-3 rounded-lg border border-background-200 bg-background-50 flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs px-1.5 py-0.5 rounded bg-background-100 text-foreground-600 whitespace-nowrap">{QUOTE_LINE_TYPE_LABELS[line.lineType]}</span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-background-100 text-foreground-600 whitespace-nowrap">{QUOTE_LINE_CATEGORY_LABELS[line.category]}</span>
                    {line.customerChoice === 'selectable' && <span className="text-xs text-accent-600">Optional</span>}
                    {line.findingTitle && <span className="text-xs text-foreground-400 truncate">From: {line.findingTitle}</span>}
                  </div>
                  <p className="text-sm font-medium text-foreground-900 mt-1">{line.description}</p>
                  <div className="flex items-center gap-3 text-xs text-foreground-500 mt-1">
                    <span>{(line.quantityMilli / 1000)} {line.unit}</span>
                    <span>@ {formatPounds(line.unitPriceMinor)}</span>
                    <span>VAT {line.vatRateBasisPoints / 100}%</span>
                    {line.estimatedMinutes ? <span>{line.estimatedMinutes} min</span> : null}
                  </div>
                </div>
                <div className="text-right whitespace-nowrap">
                  <span className="text-sm font-bold text-foreground-950">{formatPounds(line.grossTotalMinor)}</span>
                  <div className="text-xs text-foreground-400">Net {formatPounds(line.netTotalMinor)}</div>
                </div>
              </div>
            ))
          )}
          {canEdit && (
            <div className="pt-3">
              <p className="text-xs text-foreground-400">Add or edit line items in the quote builder.</p>
            </div>
          )}
        </div>
      )}

      {/* Activity tab */}
      {activeTab === 'activity' && (
        <div className="space-y-2">
          {events.length === 0 ? (
            <p className="text-sm text-foreground-500 py-6 text-center">No activity recorded</p>
          ) : (
            events.map(e => (
              <div key={e.id} className="flex items-start gap-3 py-2 border-b border-background-100 last:border-0">
                <div className="w-2 h-2 rounded-full bg-primary-400 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground-800 capitalize">{e.eventType.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-foreground-400">{formatDate(e.createdAt)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Decisions tab */}
      {activeTab === 'decisions' && (
        <div className="space-y-2">
          {decisions.length === 0 ? (
            <p className="text-sm text-foreground-500 py-6 text-center">No customer decisions yet</p>
          ) : (
            decisions.map(d => (
              <div key={d.id} className="p-3 rounded-lg border border-background-200 bg-background-50 flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground-900">{d.customerName}</p>
                  {d.customerComment && <p className="text-xs text-foreground-500 mt-0.5">{d.customerComment}</p>}
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${d.decision === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {d.decision === 'approved' ? 'Approved' : 'Declined'}
                </span>
                <span className="text-xs text-foreground-400 whitespace-nowrap">{formatDate(d.decidedAt)}</span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Send confirmation modal */}
      {showSendConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowSendConfirm(false)}></div>
          <div className="relative bg-background-50 rounded-lg p-6 max-w-sm w-full mx-4 shadow-lg">
            <h3 className="text-lg font-bold text-foreground-950">Send Quote to Customer</h3>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-foreground-500">Customer:</span> <span className="text-foreground-900">{quote.customerName}</span></div>
              <div className="flex justify-between"><span className="text-foreground-500">Email:</span> <span className="text-foreground-900">{quote.customerEmail ? `${quote.customerEmail[0]}***@${quote.customerEmail.split('@')[1] || ''}` : '—'}</span></div>
              <div className="flex justify-between"><span className="text-foreground-500">Quote:</span> <span className="text-foreground-900">{quote.quoteNumber}</span></div>
              <div className="flex justify-between"><span className="text-foreground-500">Total:</span> <span className="text-foreground-900 font-bold">{formatPounds(quote.grossTotalMinor)}</span></div>
            </div>
            <p className="text-xs text-foreground-500 mt-3">Once sent, line items become locked and cannot be edited without creating a revision.</p>
            <div className="flex items-center gap-3 mt-4 justify-end">
              <button onClick={() => setShowSendConfirm(false)} className="px-4 py-2 text-sm font-medium text-foreground-600 hover:text-foreground-900 rounded-md hover:bg-background-100 whitespace-nowrap">Cancel</button>
              <button onClick={handleSend} disabled={sending} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-md hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap">
                {sending ? 'Sending...' : 'Send Quote'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}