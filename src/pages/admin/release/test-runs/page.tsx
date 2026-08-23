import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listTestRuns } from '@/lib/dataClient';
import { mockTestRun } from '@/mocks/releaseData';
import type { UATTestRun } from '@/types/release';
import { TEST_RUN_STATUS_LABELS } from '@/types/release';

export default function TestRunsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [runs, setRuns] = useState<UATTestRun[]>([]);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try { setLoading(true); setError(null); const result = await listTestRuns(); setRuns(result); }
    catch (e: any) { setRuns([mockTestRun]); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;

  function statusColor(s: string) {
    if (s === 'completed') return 'bg-primary-100 text-primary-800';
    if (s === 'in_progress') return 'bg-accent-100 text-accent-800';
    if (s === 'cancelled') return 'bg-accent-100 text-accent-800';
    return 'bg-background-200 text-foreground-600';
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Test Runs</h1>
          <p className="text-sm text-foreground-600 mt-1">{runs.length} test run{runs.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {runs.length === 0 ? (
        <div className="text-center py-12 rounded-lg border border-background-200 bg-background-50">
          <i className="ri-play-circle-line text-4xl text-foreground-300"></i>
          <p className="text-foreground-500 mt-3">No test runs yet</p>
          <p className="text-xs text-foreground-400 mt-1">Create a release version and seed test cases to start UAT</p>
        </div>
      ) : (
        <div className="space-y-4">
          {runs.map(run => (
            <Link key={run.id} to={`/admin/release/test-runs/${run.id}`} className="block rounded-lg border border-background-200 bg-background-50 p-5 hover:bg-background-100 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${statusColor(run.status)}`}>{TEST_RUN_STATUS_LABELS[run.status]}</span>
                    <span className="text-xs text-foreground-500">{run.environment.toUpperCase()}</span>
                  </div>
                  <p className="text-sm font-medium text-foreground-900">{run.releaseVersionName || 'Release'}</p>
                  {run.notes && <p className="text-xs text-foreground-500 mt-0.5 line-clamp-1">{run.notes}</p>}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-lg font-bold text-foreground-950">{run.totalTests ?? 0}</p>
                  <p className="text-xs text-foreground-500">total tests</p>
                </div>
              </div>
              <div className="flex gap-3 mt-3 text-xs">
                <span className="text-primary-700">{run.passedCount ?? 0} passed</span>
                <span className="text-accent-700">{run.failedCount ?? 0} failed</span>
                <span className="text-secondary-700">{run.blockedCount ?? 0} blocked</span>
                {run.startedAt && <span className="text-foreground-500 ml-auto">{new Date(run.startedAt).toLocaleDateString('en-GB')}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}