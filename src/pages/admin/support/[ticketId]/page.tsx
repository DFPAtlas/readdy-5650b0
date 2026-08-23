import { useState, useEffect, useCallback, useRef, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import {
  getSupportTicket,
  staffReplySupportTicket,
  updateSupportTicketStatus,
  assignSupportTicket,
} from '@/lib/dataClientSupport';
import {
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_COLORS,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_PRIORITY_LABELS,
  SUPPORT_STATUSES,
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

export default function AdminSupportTicketDetail() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportTicketMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [reply, setReply] = useState('');
  const [internalNote, setInternalNote] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [statusSaving, setStatusSaving] = useState(false);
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
    async function checkAdmin() {
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;
      if (!userId) return;
      const { data: role } = await supabase
        .from('internal_user_roles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();
      if (role) setIsAdmin(true);
    }
    checkAdmin();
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
      await staffReplySupportTicket(ticketId, reply.trim(), internalNote);
      setReply('');
      setInternalNote(false);
      await load();
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Could not send your reply.');
    } finally {
      setSending(false);
    }
  }

  async function handleStatusChange(status: string) {
    if (!ticketId) return;
    setStatusSaving(true);
    try {
      await updateSupportTicketStatus(ticketId, status);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setStatusSaving(false);
    }
  }

  async function handleAssign() {
    if (!ticketId) return;
    try {
      await assignSupportTicket(ticketId, 'me');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not assign.');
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
          to="/admin/support"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:text-primary-700 cursor-pointer"
        >
          <i className="ri-arrow-left-line" aria-hidden="true" /> Back to support queue
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        to="/admin/support"
        className="inline-flex items-center gap-2 text-sm font-medium text-foreground-600 hover:text-foreground-900 cursor-pointer"
      >
        <i className="ri-arrow-left-line" aria-hidden="true" /> Back to support queue
      </Link>

      <div className="bg-background-50 border border-background-200 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-heading text-xl font-bold text-foreground-950">{ticket.subject}</h1>
            <p className="text-xs text-foreground-500 mt-1 font-mono">{ticket.ticket_reference}</p>
            <p className="text-sm text-foreground-700 mt-2">
              <span className="font-medium">{ticket.garage_name || 'Unknown garage'}</span>
              {ticket.member_name ? <span className="text-foreground-500"> · {ticket.member_name}</span> : null}
            </p>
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
          {ticket.assigned_to && (
            <span className="inline-flex items-center gap-1 text-secondary-700">
              <i className="ri-user-line" aria-hidden="true" /> Assigned
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-background-100">
          <label className="text-xs font-medium text-foreground-600">Status</label>
          <select
            value={ticket.status}
            disabled={statusSaving}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="px-3 py-1.5 text-sm rounded-md border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-400 cursor-pointer"
          >
            {SUPPORT_STATUSES.map((s) => (
              <option key={s} value={s}>{SUPPORT_STATUS_LABELS[s]}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAssign}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md bg-secondary-100 text-secondary-700 hover:bg-secondary-200 whitespace-nowrap cursor-pointer"
          >
            <i className="ri-user-add-line" aria-hidden="true" /> Assign to me
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {messages.map((m) => {
          const isMine = m.author_type === 'staff';
          return (
            <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] px-4 py-3 rounded-lg ${
                  isMine
                    ? 'bg-primary-500 text-background-50 dark:text-foreground-950'
                    : 'bg-background-100 text-foreground-900'
                } ${m.is_internal_note ? 'border-2 border-dashed border-accent-300' : ''}`}
              >
                <p className={`text-xs font-medium mb-1 flex items-center gap-1.5 ${isMine ? 'text-background-50/80 dark:text-foreground-950/70' : 'text-foreground-500'}`}>
                  {isMine ? 'GarageFlow Team' : ticket.member_name || 'Customer'}
                  {m.is_internal_note && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-700">
                      <i className="ri-lock-line" aria-hidden="true" /> Internal note
                    </span>
                  )}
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

      {isAdmin ? (
        <form onSubmit={handleSend} className="bg-background-50 border border-background-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-foreground-700">Add a reply</label>
            <label className="inline-flex items-center gap-1.5 text-xs text-foreground-500 cursor-pointer">
              <input
                type="checkbox"
                checked={internalNote}
                onChange={(e) => setInternalNote(e.target.checked)}
                className="rounded border-background-300"
              />
              Internal note only
            </label>
          </div>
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
              {sending ? 'Sending…' : internalNote ? 'Add internal note' : 'Send reply'}
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-foreground-500 text-center py-4">
          You have view access only. Platform admins can reply and change status.
        </p>
      )}
    </div>
  );
}