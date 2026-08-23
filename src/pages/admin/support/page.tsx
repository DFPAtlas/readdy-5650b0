import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { listAllSupportTickets } from '@/lib/dataClientSupport';
import {
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_COLORS,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_STATUSES,
  type SupportTicket,
  type SupportTicketStatus,
} from '@/types/support';

type Tab = 'all' | SupportTicketStatus;

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function AdminSupportQueue() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const userId = session?.user?.id;
        if (!userId) {
          setError('Not authenticated.');
          setLoading(false);
          return;
        }
        const { data: role } = await supabase
          .from('internal_user_roles')
          .select('role')
          .eq('user_id', userId)
          .maybeSingle();
        if (!role) {
          setError('Admin access required.');
          setLoading(false);
          return;
        }
        setIsAdmin(true);
        setTickets(await listAllSupportTickets());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load tickets.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    let result = tickets;
    if (tab !== 'all') result = result.filter((t) => t.status === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.subject.toLowerCase().includes(q) ||
          t.ticket_reference.toLowerCase().includes(q) ||
          (t.garage_name || '').toLowerCase().includes(q) ||
          (t.member_name || '').toLowerCase().includes(q),
      );
    }
    return result;
  }, [tickets, tab, search]);

  const countBy = (status: SupportTicketStatus) => tickets.filter((t) => t.status === status).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" aria-hidden="true" />
        <span className="ml-2 text-sm text-foreground-500">Loading support queue…</span>
      </div>
    );
  }

  if (error && !isAdmin) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-accent-600 mb-4">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground-950">Support Queue</h1>
          <p className="text-sm text-foreground-500 mt-1">
            Read and reply to support tickets raised by garage owners and staff.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-foreground-500">Total</span>
          <span className="text-sm font-bold text-foreground-950">{tickets.length}</span>
        </div>
      </div>

      <div className="flex items-center gap-1 bg-background-100 rounded-full px-1 py-1 w-fit">
        {(['all', ...SUPPORT_STATUSES] as Tab[]).map((s) => {
          const label = s === 'all' ? 'All' : SUPPORT_STATUS_LABELS[s];
          const count = s === 'all' ? tickets.length : countBy(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => setTab(s)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium cursor-pointer whitespace-nowrap transition-colors ${
                tab === s ? 'bg-background-50 text-foreground-900' : 'text-foreground-500 hover:text-foreground-700'
              }`}
            >
              {label}
              <span className="text-xs text-foreground-400">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by subject, reference, garage or member…"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-400"
          />
        </div>
        <span className="text-xs text-foreground-400">{filtered.length} result{filtered.length === 1 ? '' : 's'}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
            <i className="ri-inbox-line text-foreground-400 text-3xl" aria-hidden="true" />
          </div>
          <p className="text-sm text-foreground-500">No tickets match this view.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200 bg-background-50">
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Ref</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Garage</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Subject</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Category</th>
                  <th className="text-center px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Status</th>
                  <th className="text-center px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Msgs</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Last activity</th>
                  <th className="text-right px-4 py-3 font-medium text-foreground-600 whitespace-nowrap" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b border-background-100 hover:bg-background-50/50 transition-colors">
                    <td className="px-4 py-3 text-xs text-foreground-400 font-mono whitespace-nowrap">{t.ticket_reference}</td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-foreground-900 block truncate max-w-[140px]">{t.garage_name || 'Unknown'}</span>
                      <span className="text-xs text-foreground-400">{t.member_name || ''}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/support/${t.id}`}
                        className="text-sm text-foreground-900 hover:text-accent-600 transition-colors cursor-pointer truncate max-w-[220px] block"
                      >
                        {t.subject}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-500 whitespace-nowrap">
                      {SUPPORT_CATEGORY_LABELS[t.category]}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${SUPPORT_STATUS_COLORS[t.status]}`}>
                        {SUPPORT_STATUS_LABELS[t.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-foreground-500">{t.message_count ?? 0}</td>
                    <td className="px-4 py-3 text-xs text-foreground-400 whitespace-nowrap">{formatDate(t.last_activity_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/support/${t.id}`}
                        className="text-xs text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap"
                      >
                        Open <i className="ri-arrow-right-line" aria-hidden="true" />
                      </Link>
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