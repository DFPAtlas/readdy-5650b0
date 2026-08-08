import { useState, useEffect, useCallback } from 'react';
import { getDataQualityIssues, resolveDataQualityIssue } from '@/lib/dataClient';
import type { DataQualityIssue } from '@/types/reports';
import { DATA_QUALITY_ISSUE_LABELS, SEVERITY_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const SEVERITY_COLORS: Record<string, string> = {
  critical: 'bg-red-100 text-red-700',
  warning: 'bg-amber-100 text-amber-700',
  info: 'bg-blue-100 text-blue-700',
};

export default function ReportingSettingsPage() {
  const [issues, setIssues] = useState<DataQualityIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'open' | 'resolved'>('open');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setIssues(await getDataQualityIssues()); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleResolve(issueId: string) {
    try { await resolveDataQualityIssue(issueId); await load(); } catch (e: any) { setError(e.message); }
  }

  const filtered = issues.filter(i => filter === 'all' || (filter === 'open' ? i.status !== 'resolved' : i.status === 'resolved'));
  const openCount = issues.filter(i => i.status !== 'resolved').length;
  const criticalCount = issues.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Reporting Settings &amp; Data Quality</h1>
          <p className="mt-1 text-sm text-foreground-500">Review and resolve data quality issues affecting reports</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-4 py-2 rounded-md bg-secondary-500 text-background-50 text-sm font-medium whitespace-nowrap hover:bg-secondary-600 transition-colors">
          <i className="ri-refresh-line"></i> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Open Issues</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{openCount}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Critical</p>
          <p className="text-xl font-bold text-red-600 font-heading">{criticalCount}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Resolved</p>
          <p className="text-xl font-bold text-green-600 font-heading">{issues.filter(i => i.status === 'resolved').length}</p>
        </div>
      </div>

      <div className="flex gap-1 mb-6 p-1 bg-background-100 rounded-full w-fit">
        {(['open','resolved','all'] as const).map(t => (
          <button key={t} onClick={() => setFilter(t)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${filter===t?'bg-background-50 text-foreground-900 shadow-sm':'text-foreground-500 hover:text-foreground-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-green-50 text-green-600 mx-auto mb-4">
            <i className="ri-check-line text-2xl"></i>
          </div>
          <h2 className="text-lg font-semibold text-foreground-800 font-heading">No issues found</h2>
          <p className="mt-1 text-sm text-foreground-500 max-w-sm mx-auto">All data quality checks pass. Reports should be accurate.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(issue => (
            <div key={issue.id} className={`flex items-start gap-4 p-4 bg-background-50 border rounded-lg ${issue.severity === 'critical' ? 'border-red-200' : issue.severity === 'warning' ? 'border-amber-200' : 'border-background-200'}`}>
              <div className={`w-9 h-9 flex items-center justify-center rounded-lg flex-shrink-0 ${SEVERITY_COLORS[issue.severity] || 'bg-background-200 text-foreground-500'}`}>
                <i className={issue.severity === 'critical' ? 'ri-error-warning-fill' : issue.severity === 'warning' ? 'ri-alert-fill' : 'ri-information-fill'}></i>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium capitalize px-2 py-0.5 rounded-full bg-background-100 text-foreground-600">{SEVERITY_LABELS[issue.severity]}</span>
                  <span className="text-sm font-medium text-foreground-900">{DATA_QUALITY_ISSUE_LABELS[issue.issueType]}</span>
                  {issue.status === 'resolved' && <span className="text-xs text-green-600 font-medium">· Resolved</span>}
                </div>
                <p className="text-xs text-foreground-500 mb-1">{issue.safeDescription}</p>
                <p className="text-xs text-foreground-400">
                  {issue.sourceTable} · {issue.sourceRecordId} · Detected {issue.detectedAt?.slice(0,10)}
                  {issue.resolvedAt && ` · Resolved ${issue.resolvedAt.slice(0,10)}`}
                </p>
              </div>
              {issue.status !== 'resolved' && (
                <button onClick={() => handleResolve(issue.id)} className="flex-shrink-0 px-3 py-1.5 rounded-md bg-green-50 text-green-700 text-xs font-medium hover:bg-green-100 transition-colors whitespace-nowrap">
                  Resolve
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}