import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { listMyTickets } from '@/lib/dataClientSupport';
import NewTicketModal from './components/NewTicketModal';
import {
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_COLORS,
  SUPPORT_CATEGORY_LABELS,
  type SupportTicket,
} from '@/types/support';

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function SupportCentre() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showNew, setShowNew] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setTickets(await listMyTickets());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your tickets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCount = tickets.filter((t) => ['open', 'in_progress', 'waiting_on_customer'].includes(t.status)).length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground-950">My tickets</h1>
          <p className="text-sm text-foreground-500 mt-1">
            Track your support requests and replies from the GarageFlow team.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNew(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 whitespace-nowrap cursor-pointer"
        >
          <i className="ri-add-line text-base" aria-hidden="true" />
          New ticket
        </button>
      </div>

      {openCount > 0 && (
        <div className="flex items-center gap-2 text-sm text-foreground-600">
          <span className="w-2 h-2 rounded-full bg-primary-400" aria-hidden="true" />
          {openCount} open {openCount === 1 ? 'ticket' : 'tickets'}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" aria-hidden="true" />
          <span className="ml-2 text-sm text-foreground-500">Loading your tickets…</span>
        </div>
      ) : error ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-8 text-center">
          <p className="text-sm text-accent-600 mb-4">{error}</p>
          <button
            type="button"
            onClick={load}
            className="px-4 py-2 text-sm font-medium rounded-md bg-secondary-500 text-background-50 dark:text-foreground-950 hover:bg-secondary-600 whitespace-nowrap cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : tickets.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
            <i className="ri-lifebuoy-line text-foreground-400 text-3xl" aria-hidden="true" />
          </div>
          <p className="text-sm text-foreground-500 mb-1">You haven't raised any tickets yet.</p>
          <p className="text-xs text-foreground-400 mb-4">
            If you need a hand with anything, our team is here to help.
          </p>
          <button
            type="button"
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 whitespace-nowrap cursor-pointer"
          >
            <i className="ri-add-line text-base" aria-hidden="true" />
            Create your first ticket
          </button>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <ul className="divide-y divide-background-100">
            {tickets.map((t) => (
              <li key={t.id}>
                <Link
                  to={`/dashboard/support/${t.id}`}
                  className="flex items-center gap-4 px-4 py-4 hover:bg-background-100/60 transition-colors cursor-pointer"
                >
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${SUPPORT_STATUS_COLORS[t.status]}`}
                  >
                    {SUPPORT_STATUS_LABELS[t.status]}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground-900 truncate">{t.subject}</p>
                    <p className="text-xs text-foreground-500 truncate mt-0.5">
                      <span className="font-mono text-foreground-400">{t.ticket_reference}</span>
                      <span className="mx-1.5">·</span>
                      {SUPPORT_CATEGORY_LABELS[t.category]}
                    </p>
                  </div>
                  <div className="hidden sm:block max-w-[220px] min-w-0 text-right">
                    {t.last_message ? (
                      <p className="text-xs text-foreground-500 truncate">
                        {t.last_message_author_type === 'staff' ? 'Team: ' : 'You: '}
                        {t.last_message}
                      </p>
                    ) : null}
                  </div>
                  <div className="text-right whitespace-nowrap">
                    <p className="text-xs text-foreground-400">{formatDate(t.last_activity_at)}</p>
                    <p className="text-xs text-foreground-400 mt-0.5">
                      {t.message_count ?? 0} message{t.message_count === 1 ? '' : 's'}
                    </p>
                  </div>
                  <i className="ri-arrow-right-s-line text-foreground-400 text-lg" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showNew && (
        <NewTicketModal
          onClose={() => setShowNew(false)}
          onCreated={() => {
            setShowNew(false);
            load();
          }}
        />
      )}
    </div>
  );
}