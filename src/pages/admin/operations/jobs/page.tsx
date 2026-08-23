import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listBackgroundJobs } from '@/lib/dataClient';
import { mockBackgroundJobs } from '@/mocks/operationsData';
import type { BackgroundJob } from '@/types/operations';
import { JOB_MONITOR_STATUS_LABELS, JOB_MONITOR_STATUS_COLORS } from '@/types/operations';

export default function OperationsJobsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<BackgroundJob[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => { loadJobs(); }, []);

  async function loadJobs() {
    try { setLoading(true); setError(null); const data = await listBackgroundJobs(); setJobs(data && data.length > 0 ? data : mockBackgroundJobs); }
    catch (e: any) { setJobs(mockBackgroundJobs); }
    finally { setLoading(false); }
  }

  const filtered = filter === 'all' ? jobs : filter === 'problem' ? jobs.filter(j => ['failed','exhausted','dead_letter','stale'].includes(j.status)) : jobs.filter(j => j.status === filter);

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <Link to="/admin/operations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Operations
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Background Jobs</h1>
        <p className="text-sm text-foreground-600 mt-1">Monitor failed and stalled background jobs. Retry only idempotent actions after reconciliation.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="rounded-lg border border-accent-200 bg-accent-50 p-4">
          <p className="text-xs text-accent-600 uppercase">Failed</p>
          <p className="text-2xl font-bold text-accent-700 mt-1">{jobs.filter(j => ['failed','exhausted'].includes(j.status)).length}</p>
        </div>
        <div className="rounded-lg border border-secondary-200 bg-secondary-50 p-4">
          <p className="text-xs text-secondary-600 uppercase">Dead Letter</p>
          <p className="text-2xl font-bold text-secondary-700 mt-1">{jobs.filter(j => j.status === 'dead_letter').length}</p>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500 uppercase">Running</p>
          <p className="text-2xl font-bold text-accent-700 mt-1">{jobs.filter(j => j.status === 'running').length}</p>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500 uppercase">Stale</p>
          <p className="text-2xl font-bold text-secondary-700 mt-1">{jobs.filter(j => j.status === 'stale').length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'all', label: 'All' }, { key: 'problem', label: 'Needs Attention' },
          { key: 'failed', label: 'Failed' }, { key: 'queued', label: 'Queued' },
          { key: 'completed', label: 'Completed' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${filter === f.key ? 'bg-foreground-950 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200 cursor-pointer'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Jobs table */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <p className="text-sm text-foreground-500">No jobs matching this filter.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <table className="w-full">
            <thead className="bg-background-100"><tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Job</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Type</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Attempts</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Last Error</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Queued</th>
            </tr></thead>
            <tbody className="divide-y divide-background-200">
              {filtered.map(j => (
                <tr key={j.id} className={`hover:bg-background-50 ${j.status === 'failed' || j.status === 'exhausted' ? 'bg-accent-50/30' : ''}`}>
                  <td className="px-4 py-3 text-sm text-foreground-800 font-medium">{j.jobName}</td>
                  <td className="px-4 py-3 text-sm text-foreground-600">{j.jobType}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 text-xs rounded-full ${JOB_MONITOR_STATUS_COLORS[j.status]}`}>{JOB_MONITOR_STATUS_LABELS[j.status]}</span></td>
                  <td className="px-4 py-3 text-sm text-foreground-600">{j.attemptCount}/{j.maxAttempts}</td>
                  <td className="px-4 py-3 text-sm text-accent-600 max-w-[200px] truncate">{j.lastErrorMessage || j.lastErrorCode || '—'}</td>
                  <td className="px-4 py-3 text-sm text-foreground-600 whitespace-nowrap">{j.queuedAt ? new Date(j.queuedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 p-3 rounded-md bg-accent-50 text-accent-800 text-xs">
        <strong>Important:</strong> Before retrying payments, invoices, emails, or accounting syncs, reconcile the provider reference and existing GarageFlow records to prevent duplicates.
      </div>
    </div>
  );
}