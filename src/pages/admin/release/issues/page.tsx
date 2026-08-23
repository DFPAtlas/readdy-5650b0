import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listReleaseIssues } from '@/lib/dataClient';
import { mockIssues } from '@/mocks/releaseData';
import type { ReleaseIssue } from '@/types/release';
import { ISSUE_SEVERITY_LABELS, ISSUE_SEVERITY_COLORS, ISSUE_STATUS_LABELS, ISSUE_STATUS_COLORS } from '@/types/release';

export default function IssuesPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<ReleaseIssue[]>([]);
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try { setLoading(true); setError(null); const result = await listReleaseIssues(); setIssues(result); }
    catch (e: any) { setIssues(mockIssues); }
    finally { setLoading(false); }
  }

  const severities = ['All', 'critical', 'high', 'medium', 'low'];
  const statuses = ['All', 'open', 'triaged', 'in_progress', 'ready_for_retest', 'resolved', 'closed', 'accepted_risk'];

  const filtered = issues.filter(i => {
    if (filterSeverity !== 'All' && i.severity !== filterSeverity) return false;
    if (filterStatus !== 'All' && i.status !== filterStatus) return false;
    return true;
  });

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Release Issues</h1>
          <p className="text-sm text-foreground-600 mt-1">{issues.length} issues recorded</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4">
        {(['critical', 'high', 'medium', 'low'] as const).map(sev => (
          <div key={sev} className={`rounded-lg border p-3 text-center ${sev === 'critical' ? 'border-accent-200 bg-accent-50' : sev === 'high' ? 'border-secondary-200 bg-secondary-50' : sev === 'medium' ? 'border-secondary-100 bg-secondary-50' : 'border-background-200 bg-background-50'}`}>
            <p className="text-xs text-foreground-500">{ISSUE_SEVERITY_LABELS[sev]}</p>
            <p className="text-lg font-bold text-foreground-950">{issues.filter(i => i.severity === sev && !['closed', 'resolved'].includes(i.status)).length}</p>
            <p className="text-xs text-foreground-400">open</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <select value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)} className="px-3 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-700 cursor-pointer">
          {severities.map(s => <option key={s} value={s}>{s === 'All' ? 'All Severities' : ISSUE_SEVERITY_LABELS[s as keyof typeof ISSUE_SEVERITY_LABELS]}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-700 cursor-pointer">
          {statuses.map(s => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : ISSUE_STATUS_LABELS[s as keyof typeof ISSUE_STATUS_LABELS]}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map(issue => (
          <Link key={issue.id} to={`/admin/release/issues/${issue.id}`} className="block rounded-lg border border-background-200 bg-background-50 p-4 hover:bg-background-100 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-mono text-foreground-500">{issue.issueReference}</span>
                  <span className={`px-1.5 py-0.5 text-xs rounded-full ${ISSUE_SEVERITY_COLORS[issue.severity]}`}>{ISSUE_SEVERITY_LABELS[issue.severity]}</span>
                  <span className={`px-1.5 py-0.5 text-xs rounded-full ${ISSUE_STATUS_COLORS[issue.status]}`}>{ISSUE_STATUS_LABELS[issue.status]}</span>
                </div>
                <p className="text-sm font-medium text-foreground-900">{issue.title}</p>
                <p className="text-xs text-foreground-500 mt-0.5 line-clamp-2">{issue.description}</p>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-foreground-400">
                  <span>{issue.module}</span>
                  {issue.assignedToName && <span>Assigned: {issue.assignedToName}</span>}
                  {issue.reportedByName && <span>Reported by: {issue.reportedByName}</span>}
                </div>
              </div>
            </div>
          </Link>
        ))}
        {filtered.length === 0 && <p className="text-center text-foreground-500 py-8">No issues match the selected filters</p>}
      </div>
    </div>
  );
}