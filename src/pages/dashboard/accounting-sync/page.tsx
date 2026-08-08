import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getAccountingSyncItems, retryAccountingSyncItem, skipAccountingSyncItem } from '@/lib/dataClient';
import type { AccountingSyncItem } from '@/types/accounting';
import { SYNC_ITEM_STATUS_LABELS, SYNC_ITEM_OPERATION_LABELS, ERROR_CLASS_LABELS } from '@/types/accounting';

export default function AccountingSyncPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<AccountingSyncItem[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadItems();
  }, [filter]);

  async function loadItems() {
    try {
      setLoading(true);
      setError(null);
      const data = await getAccountingSyncItems(filter !== 'all' ? { status: filter as any } : {});
      setItems(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load sync items');
    } finally {
      setLoading(false);
    }
  }

  async function handleRetry(itemId: string) {
    try {
      await retryAccountingSyncItem(itemId);
      loadItems();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleSkip(itemId: string) {
    try {
      await skipAccountingSyncItem(itemId);
      loadItems();
    } catch (e: any) {
      setError(e.message);
    }
  }

  const statusFilters = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'processing', label: 'Processing' },
    { key: 'success', label: 'Synced' },
    { key: 'failed', label: 'Failed' },
    { key: 'attention_required', label: 'Attention Required' },
    { key: 'skipped', label: 'Skipped' },
  ];

  const filtered = items.filter((i) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (i.localRecordId?.toLowerCase().includes(s)) ||
           (i.externalReference?.toLowerCase().includes(s)) ||
           (i.localRecordType?.toLowerCase().includes(s));
  });

  if (loading) return <PageLoading />;
  if (error && items.length === 0) return <ErrorState message={error} onRetry={loadItems} />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Accounting Sync Centre</h1>
          <p className="text-sm text-foreground-600 mt-1">Monitor and manage records synced to your accounting provider.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/settings/integrations" className="px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            Integrations
          </Link>
          <Link to="/dashboard/settings/integrations/xero/mapping" className="px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            Mappings
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm mb-4">{error}</div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                filter === f.key
                  ? 'bg-primary-500 text-background-50'
                  : 'bg-background-100 text-foreground-600 hover:bg-background-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Search by reference or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] px-3 py-1.5 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-400"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-background-100 flex items-center justify-center mx-auto mb-3">
            <i className="ri-check-double-line text-2xl text-foreground-400"></i>
          </div>
          <p className="text-foreground-600 text-sm">No sync items found.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <table className="w-full">
            <thead className="bg-background-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Record Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Operation</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Attempts</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Last Attempt</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Error</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-background-50">
                  <td className="px-4 py-3 text-sm text-foreground-800 capitalize">{item.localRecordType.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 text-sm text-foreground-700">{SYNC_ITEM_OPERATION_LABELS[item.operation] || item.operation}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${
                      item.status === 'success' ? 'bg-green-100 text-green-800' :
                      item.status === 'failed' ? 'bg-red-100 text-red-800' :
                      item.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      item.status === 'processing' ? 'bg-accent-100 text-accent-800' :
                      item.status === 'skipped' ? 'bg-background-200 text-foreground-600' :
                      'bg-orange-100 text-orange-800'
                    }`}>
                      {SYNC_ITEM_STATUS_LABELS[item.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-700">{item.attemptCount}</td>
                  <td className="px-4 py-3 text-sm text-foreground-600 whitespace-nowrap">
                    {item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '-'}
                  </td>
                  <td className="px-4 py-3 text-sm text-red-600 max-w-[200px] truncate">
                    {item.safeErrorMessage || (item.errorCode ? ERROR_CLASS_LABELS[item.errorCode] || item.errorCode : '-')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {(item.status === 'failed' || item.status === 'attention_required') && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleRetry(item.id)}
                          className="text-xs text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap"
                        >
                          Retry
                        </button>
                        <button
                          onClick={() => handleSkip(item.id)}
                          className="text-xs text-foreground-500 hover:text-foreground-700 whitespace-nowrap"
                        >
                          Skip
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}