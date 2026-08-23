import { useState, useEffect, useCallback, useRef, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getSupportTicket, replySupportTicket } from '@/lib/dataClientSupport';
import {
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_COLORS,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_PRIORITY_LABELS,
  type SupportTicket,
  type SupportTicketMessage,
} from '@/types/support';

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function SupportTicketDetail() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportTicketMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!ticketId) return;
    setLoading(true);
    setError('');
    try {
      const data = await getSupportTicket(ticketId);
      setTicket(data.ticket);
      setMessages(data.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load this ticket.');
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!ticketId || !reply.trim()) return;
    setSending(true);
    setSendError('');
    try {
      await replySupportTicket(ticketId, reply.trim());
      setReply('');
      await load();
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Could not send your reply.');
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" aria-hidden="true" />
        <span className="ml-2 text-sm text-foreground-500">Loading ticket…</span>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="max-w-3xl mx-auto text-center py-20">
        <p className="text-sm text-accent-600 mb-4">{error || 'Ticket not found.'}</p>
        <Link
          to="/dashboard/support"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700 cursor-pointer"
        >
          <i className="ri-arrow-left-line" aria-hidden="true" /> Back to my tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/dashboard/support"
        className="inline-flex items-center gap-2 text-sm font-medium text-foreground-600 hover:text-foreground-900 cursor-pointer"
      >
        <i className="ri-arrow-left-line" aria-hidden="true" /> Back to my tickets
      </Link>

      <div className="bg-background-50 border border-background-200 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-heading text-xl font-bold text-foreground-950">{ticket.subject}</h1>
            <p className="text-xs text-foreground-500 mt-1 font-mono">{ticket.ticket_reference}</p>
          </div>
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap self-start ${SUPPORT_STATUS_COLORS[ticket.status]}`}
          >
            {SUPPORT_STATUS_LABELS[ticket.status]}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-foreground-500">
          <span className="px-2 py-0.5 rounded-md bg-background-100">{SUPPORT_CATEGORY_LABELS[ticket.category]}</span>
          <span className="px-2 py-0.5 rounded-md bg-background-100">Priority: {SUPPORT_PRIORITY_LABELS[ticket.priority]}</span>
          <span>Raised {formatDateTime(ticket.created_at)}</span>
        </div>
      </div>

      <div className="space-y-4">
        {messages.map((m) => {
          const isMine = m.author_type === 'member';
          return (
            <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] px-4 py-3 rounded-lg ${
                  isMine
                    ? 'bg-primary-500 text-background-50 dark:text-foreground-950'
                    : 'bg-background-100 text-foreground-900'
                }`}
              >
                <p className={`text-xs font-medium mb-1 ${isMine ? 'text-background-50/80 dark:text-foreground-950/70' : 'text-foreground-500'}`}>
                  {isMine ? 'You' : 'GarageFlow Team'}
                </p>
                <p className="text-sm whitespace-pre-wrap break-words">{m.body}</p>
                <p className={`text-[11px] mt-1.5 ${isMine ? 'text-background-50/70 dark:text-foreground-950/60' : 'text-foreground-400'}`}>
                  {formatDateTime(m.created_at)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {(ticket.status === 'resolved' || ticket.status === 'closed') && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 text-sm text-foreground-600">
          This ticket is {SUPPORT_STATUS_LABELS[ticket.status].toLowerCase()}. You can still send a reply to reopen it if needed.
        </div>
      )}

      <form onSubmit={handleSend} className="bg-background-50 border border-background-200 rounded-lg p-4">
        <label className="block text-sm font-medium text-foreground-700 mb-2">Add a reply</label>
        <textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          maxLength={10000}
          rows={3}
          placeholder="Write your reply…"
          className="w-full px-3 py-2 text-sm rounded-md border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-400 resize-y"
        />
        {sendError && <p className="text-sm text-accent-600 mt-2">{sendError}</p>}
        <div className="flex justify-end mt-3">
          <button
            type="submit"
            disabled={sending || !reply.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {sending && <i className="ri-loader-4-line animate-spin" aria-hidden="true" />}
            {sending ? 'Sending…' : 'Send reply'}
          </button>
        </div>
      </form>
    </div>
  );
}