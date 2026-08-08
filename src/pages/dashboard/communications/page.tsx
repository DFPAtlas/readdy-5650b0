import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listCommunicationQueue, cancelCommunication, retryCommunication } from '@/lib/dataClient';
import type { CommunicationQueue } from '@/types';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';
import { QUEUE_STATUS_LABELS, CHANNEL_LABELS } from '@/types';

export default function CommunicationsCentre() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<CommunicationQueue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId, activeFilter, search]);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const data = await listCommunicationQueue(garageId, {
        status: activeFilter !== 'all' ? activeFilter : undefined,
        search: search || undefined,
      });
      setMessages(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(queueId: string) {
    try { await cancelCommunication(garageId, queueId); await loadData(); } catch (err: any) { setError(err.message); }
  }
  async function handleRetry(queueId: string) {
    try { await retryCommunication(garageId, queueId); await loadData(); } catch (err: any) { setError(err.message); }
  }

  const stats = {
    queued: messages.filter(m => m.status === 'queued').length,
    sent: messages.filter(m => m.status === 'sent').length,
    failed: messages.filter(m => m.status === 'failed').length,
    total: messages.length,
  };

  const filterPills = [
    { id: 'all', label: 'All' },
    { id: 'queued', label: 'Queued' },
    { id: 'sent', label: 'Sent' },
    { id: 'failed', label: 'Failed' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Communications</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Email and SMS message history</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/communications/templates" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
            <i className="ri-file-text-line" aria-hidden="true"></i> Templates
          </Link>
          <Link to="/dashboard/settings/communications" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
            <i className="ri-settings-3-line" aria-hidden="true"></i> Settings
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-background-100 rounded-lg p-4"><p className="text-2xl font-bold text-foreground-950 font-heading">{stats.total}</p><p className="text-xs text-foreground-500 mt-0.5">Total</p></div>
        <div className="bg-background-100 rounded-lg p-4"><p className="text-2xl font-bold text-accent-700 font-heading">{stats.queued}</p><p className="text-xs text-foreground-500 mt-0.5">Queued</p></div>
        <div className="bg-background-100 rounded-lg p-4"><p className="text-2xl font-bold text-green-700 font-heading">{stats.sent}</p><p className="text-xs text-foreground-500 mt-0.5">Sent</p></div>
        <div className="bg-background-100 rounded-lg p-4"><p className="text-2xl font-bold text-red-700 font-heading">{stats.failed}</p><p className="text-xs text-foreground-500 mt-0.5">Failed</p></div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400" aria-hidden="true"></i>
          <input
            type="text"
            placeholder="Search by subject, recipient..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-background-300 rounded-md bg-background-50 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filterPills.map(p => (
            <button key={p.id} onClick={() => setActiveFilter(p.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${activeFilter === p.id ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading messages...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <Button variant="secondary" onClick={loadData}>Retry</Button>
        </div>
      ) : messages.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <p className="text-sm text-foreground-500">No messages found.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Desktop table */}
          <div className="hidden md:block bg-background-50 border border-background-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-background-200 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Subject</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Customer</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Channel</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Status</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Date</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {messages.map(m => (
                  <tr key={m.id} className="border-b border-background-100 hover:bg-background-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-foreground-900 font-medium max-w-xs truncate">{m.subjectSnapshot || '(No subject)'}</td>
                    <td className="px-4 py-3 text-sm text-foreground-600">{m.customerName || m.recipient}</td>
                    <td className="px-4 py-3 text-xs text-foreground-500">{CHANNEL_LABELS[m.channel] || m.channel}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label={QUEUE_STATUS_LABELS[m.status] || m.status} variant={m.status === 'sent' ? 'positive' : m.status === 'failed' ? 'negative' : 'neutral'} />
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-500 whitespace-nowrap">{new Date(m.createdAt).toLocaleDateString('en-GB')}</td>
                    <td className="px-4 py-3 text-right">
                      {m.status === 'queued' && (
                        <button onClick={() => handleCancel(m.id)} className="text-xs font-medium text-foreground-500 hover:text-red-600 transition-colors">Cancel</button>
                      )}
                      {m.status === 'failed' && (
                        <button onClick={() => handleRetry(m.id)} className="text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors">Retry</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {messages.map(m => (
              <div key={m.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
                <p className="text-sm font-semibold text-foreground-900 mb-1 truncate">{m.subjectSnapshot || '(No subject)'}</p>
                <div className="flex items-center gap-2 text-xs text-foreground-500 mb-2">
                  <span>{m.customerName || m.recipient}</span>
                  <span>·</span>
                  <span>{CHANNEL_LABELS[m.channel]}</span>
                </div>
                <div className="flex items-center justify-between">
                  <StatusBadge label={QUEUE_STATUS_LABELS[m.status] || m.status} variant={m.status === 'sent' ? 'positive' : m.status === 'failed' ? 'negative' : 'neutral'} />
                  <div className="flex gap-2">
                    {m.status === 'queued' && <Button variant="ghost" size="sm" onClick={() => handleCancel(m.id)}>Cancel</Button>}
                    {m.status === 'failed' && <Button variant="primary" size="sm" onClick={() => handleRetry(m.id)}>Retry</Button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}