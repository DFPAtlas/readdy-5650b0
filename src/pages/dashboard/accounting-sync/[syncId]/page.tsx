import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getAccountingSyncJob, retryAccountingSyncItem, skipAccountingSyncItem } from '@/lib/dataClient';
import type { AccountingSyncJob, AccountingSyncItem } from '@/types/accounting';
import { SYNC_JOB_STATUS_LABELS, SYNC_ITEM_STATUS_LABELS, SYNC_ITEM_OPERATION_LABELS } from '@/types/accounting';

export default function AccountingSyncDetailPage() {
  const { syncId } = useParams<{ syncId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [job, setJob] = useState<AccountingSyncJob | null>(null);
  const [items, setItems] = useState<AccountingSyncItem[]>([]);

  useEffect(() => {
    if (syncId) loadJob();
  }, [syncId]);

  async function loadJob() {
    try {
      setLoading(true);
      setError(null);
      const data = await getAccountingSyncJob(syncId!);
      setJob(data.job);
      setItems(data.items);
    } catch (e: any) {
      setError(e.message || 'Failed to load sync job');
    } finally {
      setLoading(false);
    }
  }

  async function handleRetry(itemId: string) {
    try {
      await retryAccountingSyncItem(itemId);
      loadJob();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleSkip(itemId: string) {
    try {
      await skipAccountingSyncItem(itemId);
      loadJob();
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadJob} />;
  if (!job) return <ErrorState message="Sync job not found" />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <Link to="/dashboard/accounting-sync" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Sync Centre
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Sync Job Detail</h1>
      </div>

      {/* Job summary */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-foreground-500">Status</p>
            <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full ${
              job.status === 'completed' ? 'bg-green-100 text-green-800' :
              job.status === 'failed' ? 'bg-red-100 text-red-800' :
              job.status === 'processing' ? 'bg-accent-100 text-accent-800' :
              'bg-background-200 text-foreground-700'
            }`}>
              {SYNC_JOB_STATUS_LABELS[job.status]}
            </span>
          </div>
          <div>
            <p className="text-xs text-foreground-500">Type</p>
            <p className="text-sm font-medium text-foreground-900 mt-1 capitalize">{job.syncType.replace(/_/g, ' ')}</p>
          </div>
          <div>
            <p className="text-xs text-foreground-500">Created</p>
            <p className="text-sm text-foreground-700 mt-1">{new Date(job.createdAt).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-foreground-500">Progress</p>
            <div className="mt-1">
              <div className="w-full h-2 bg-background-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all"
                  style={{ width: job.totalRecords > 0 ? `${(job.processedRecords / job.totalRecords) * 100}%` : '0%' }}
                ></div>
              </div>
              <p className="text-xs text-foreground-600 mt-1">{job.processedRecords} / {job.totalRecords}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-background-200">
          <div className="text-center">
            <p className="text-xl font-bold text-green-700">{job.successfulRecords}</p>
            <p className="text-xs text-foreground-500">Synced</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-red-700">{job.failedRecords}</p>
            <p className="text-xs text-foreground-500">Failed</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-foreground-600">{job.skippedRecords}</p>
            <p className="text-xs text-foreground-500">Skipped</p>
          </div>
        </div>
      </div>

      {/* Items table */}
      <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
        <h2 className="px-4 py-3 font-semibold text-foreground-950 text-sm border-b border-background-200">
          Sync Items ({items.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background-100">
              <tr>
                <th className="text-left px-4 py-2 text-xs font-medium text-foreground-600 uppercase">Record</th>
                <th className="text-left px-4 py-2 text-xs font-medium text-foreground-600 uppercase">Operation</th>
                <th className="text-left px-4 py-2 text-xs font-medium text-foreground-600 uppercase">Status</th>
                <th className="text-left px-4 py-2 text-xs font-medium text-foreground-600 uppercase">External Ref</th>
                <th className="text-right px-4 py-2 text-xs font-medium text-foreground-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-background-50">
                  <td className="px-4 py-2 text-sm text-foreground-800 capitalize">{item.localRecordType.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-2 text-sm text-foreground-700">{SYNC_ITEM_OPERATION_LABELS[item.operation] || item.operation}</td>
                  <td className="px-4 py-2">
                    <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${
                      item.status === 'success' ? 'bg-green-100 text-green-800' :
                      item.status === 'failed' ? 'bg-red-100 text-red-800' :
                      item.status === 'skipped' ? 'bg-background-200 text-foreground-600' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {SYNC_ITEM_STATUS_LABELS[item.status]}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-sm text-foreground-600">{item.externalReference || '-'}</td>
                  <td className="px-4 py-2 text-right">
                    {(item.status === 'failed' || item.status === 'attention_required') && (
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleRetry(item.id)} className="text-xs text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">Retry</button>
                        <button onClick={() => handleSkip(item.id)} className="text-xs text-foreground-500 hover:text-foreground-700 whitespace-nowrap">Skip</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}