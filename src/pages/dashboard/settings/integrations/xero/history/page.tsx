import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getAccountingSyncJobs } from '@/lib/dataClient';
import type { AccountingSyncJob } from '@/types/accounting';
import { SYNC_JOB_STATUS_LABELS } from '@/types/accounting';

export default function XeroHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<AccountingSyncJob[]>([]);

  useEffect(() => {
    loadJobs();
  }, []);

  async function loadJobs() {
    try {
      setLoading(true);
      setError(null);
      const data = await getAccountingSyncJobs('xero');
      setJobs(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load sync history');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadJobs} />;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Link to="/dashboard/settings/integrations/xero" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
            <i className="ri-arrow-left-line"></i> Xero Integration
          </Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Sync History</h1>
        </div>
        <Link to="/dashboard/accounting-sync" className="flex items-center gap-2 px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
          <i className="ri-refresh-line"></i> Sync Centre
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-background-100 flex items-center justify-center mx-auto mb-3">
            <i className="ri-history-line text-2xl text-foreground-400"></i>
          </div>
          <h2 className="text-lg font-semibold text-foreground-950 mb-1">No Sync History</h2>
          <p className="text-sm text-foreground-500">Sync jobs will appear here once you start syncing records to Xero.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <table className="w-full">
            <thead className="bg-background-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Date</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Status</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Total</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Success</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Failed</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-background-50">
                  <td className="px-4 py-3 text-sm text-foreground-700 whitespace-nowrap">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-800 whitespace-nowrap">
                    {job.syncType.replace(/_/g, ' ')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${
                      job.status === 'completed' ? 'bg-green-100 text-green-800' :
                      job.status === 'failed' ? 'bg-red-100 text-red-800' :
                      job.status === 'processing' ? 'bg-accent-100 text-accent-800' :
                      'bg-background-200 text-foreground-700'
                    }`}>
                      {SYNC_JOB_STATUS_LABELS[job.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-700 text-right">{job.totalRecords}</td>
                  <td className="px-4 py-3 text-sm text-green-700 text-right">{job.successfulRecords}</td>
                  <td className="px-4 py-3 text-sm text-red-700 text-right">{job.failedRecords}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/dashboard/accounting-sync/${job.id}`}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap"
                    >
                      View
                    </Link>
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