import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getReconciliationIssues, resolveReconciliationIssue, runAccountingReconciliation, getProviderStatuses } from '@/lib/dataClient';
import type { ReconciliationIssue, ReconciliationSeverity } from '@/types/accounting';
import { RECON_ISSUE_TYPE_LABELS, RECON_SEVERITY_LABELS, RECON_SEVERITY_COLORS } from '@/types/accounting';

export default function ReconciliationCentrePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<ReconciliationIssue[]>([]);
  const [severityFilter, setSeverityFilter] = useState<string>('open');
  const [running, setRunning] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolveNote, setResolveNote] = useState('');
  const [xeroStatus, setXeroStatus] = useState<any>(null);
  const [reconSummary, setReconSummary] = useState<string | null>(null);

  useEffect(() => { loadData(); }, [severityFilter]);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const [issuesData, statuses] = await Promise.all([
        getReconciliationIssues(severityFilter !== 'all' ? severityFilter : undefined),
        getProviderStatuses(),
      ]);
      setIssues(issuesData);
      const xero = statuses.find((s: any) => s.provider === 'xero');
      setXeroStatus(xero || null);
    } catch (e: any) {
      setError(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  async function handleRunReconciliation() {
    try {
      setRunning(true);
      setError(null);
      setReconSummary(null);
      const result = await runAccountingReconciliation('xero');
      setReconSummary(`Checked ${result.reconciled} linked records. Found ${(result as any).issuesFound || 0} issues.`);
      loadData();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setRunning(false);
    }
  }

  async function handleResolve(issueId: string, newSeverity: ReconciliationSeverity) {
    try {
      await resolveReconciliationIssue(issueId, newSeverity, resolveNote || undefined);
      setResolvingId(null);
      setResolveNote('');
      loadData();
    } catch (e: any) {
      setError(e.message);
    }
  }

  const counts = {
    open: issues.filter((i: any) => i.severity === 'open').length,
    investigating: issues.filter((i: any) => i.severity === 'investigating').length,
    mappingRequired: issues.filter((i: any) => i.severity === 'mapping_required').length,
    resolved: issues.filter((i: any) => i.severity === 'resolved' || i.severity === 'accepted_difference').length,
  };

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Reconciliation Centre</h1>
          <p className="text-sm text-foreground-600 mt-1">Detect and resolve mismatches between GarageFlow and Xero.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/accounting-sync" className="px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
            Sync Centre
          </Link>
          <button
            onClick={handleRunReconciliation}
            disabled={running}
            className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap disabled:opacity-50"
          >
            {running ? 'Running...' : 'Run Reconciliation'}
          </button>
        </div>
      </div>

      {error && (<div className="p-3 rounded-md bg-red-50 text-red-700 text-sm mb-4">{error}</div>)}
      {reconSummary && (<div className="p-3 rounded-md bg-green-50 text-green-700 text-sm mb-4">{reconSummary}</div>)}

      {/* Connection status */}
      {xeroStatus && (
        <div className="rounded-lg border border-background-200 bg-background-50 p-4 mb-5 flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full ${xeroStatus.status === 'connected' ? 'bg-green-500' : xeroStatus.status === 'sync_paused' ? 'bg-amber-500' : 'bg-red-500'}`}></div>
          <div>
            <span className="text-sm font-medium text-foreground-950">Xero </span>
            <span className="text-sm text-foreground-600">
              {xeroStatus.status === 'connected' ? 'Connected' : xeroStatus.status === 'sync_paused' ? 'Sync Paused' : 'Not Connected'}
              {xeroStatus.organisationName && ` — ${xeroStatus.organisationName}`}
            </span>
          </div>
          <div className="ml-auto flex gap-3 text-sm">
            <span className="text-green-700">{xeroStatus.pendingRecords || 0} pending</span>
            <span className="text-red-700">{xeroStatus.failedRecords || 0} failed</span>
            <span className="text-amber-700">{xeroStatus.reconciliationIssues || 0} issues</span>
          </div>
        </div>
      )}

      {/* Issue counts */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[{ label: 'Open', count: counts.open, color: 'bg-red-100 text-red-800', key: 'open' },
          { label: 'Investigating', count: counts.investigating, color: 'bg-amber-100 text-amber-800', key: 'investigating' },
          { label: 'Mapping Needed', count: counts.mappingRequired, color: 'bg-orange-100 text-orange-800', key: 'mapping_required' },
          { label: 'Resolved', count: counts.resolved, color: 'bg-green-100 text-green-800', key: 'resolved' },
        ].map((card) => (
          <button key={card.key} onClick={() => setSeverityFilter(card.key === 'resolved' ? 'resolved' : card.key)}
            className={`rounded-lg border border-background-200 bg-background-50 p-4 text-left hover:border-primary-300 transition-colors ${severityFilter === card.key || (card.key === 'resolved' && (severityFilter === 'resolved' || severityFilter === 'accepted_difference')) ? 'ring-2 ring-primary-400' : ''}`}>
            <p className={`text-xs font-medium mb-1 ${card.color.split(' ')[1]}`}>{card.label}</p>
            <p className="text-2xl font-bold text-foreground-950">{card.count}</p>
          </button>
        ))}
      </div>

      {/* Issues list */}
      {issues.length === 0 ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-background-100 flex items-center justify-center mx-auto mb-3">
            <i className="ri-check-double-line text-2xl text-foreground-400"></i>
          </div>
          <p className="text-foreground-600 text-sm">No reconciliation issues found.</p>
          <p className="text-xs text-foreground-500 mt-1">GarageFlow and Xero appear to be in sync.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <table className="w-full">
            <thead className="bg-background-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Issue</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Severity</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Description</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Date</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              {issues.map((issue) => (
                <tr key={issue.id} className="hover:bg-background-50">
                  <td className="px-4 py-3 text-sm text-foreground-800 capitalize">{issue.localRecordType || '-'}</td>
                  <td className="px-4 py-3 text-sm text-foreground-700">{RECON_ISSUE_TYPE_LABELS[issue.issueType] || issue.issueType}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${RECON_SEVERITY_COLORS[issue.severity]}`}>
                      {RECON_SEVERITY_LABELS[issue.severity]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-700 max-w-[250px] truncate">{issue.description}</td>
                  <td className="px-4 py-3 text-xs text-foreground-500 whitespace-nowrap">{new Date(issue.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    {resolvingId === issue.id ? (
                      <div className="flex items-center justify-end gap-2">
                        <input
                          type="text"
                          value={resolveNote}
                          onChange={(e) => setResolveNote(e.target.value)}
                          placeholder="Resolution note..."
                          className="w-32 px-2 py-1 text-xs rounded border border-background-200"
                        />
                        <button onClick={() => handleResolve(issue.id, 'resolved')} className="text-xs text-green-600 font-medium">Resolve</button>
                        <button onClick={() => handleResolve(issue.id, 'accepted_difference')} className="text-xs text-amber-600 font-medium">Accept</button>
                        <button onClick={() => setResolvingId(null)} className="text-xs text-foreground-500">Cancel</button>
                      </div>
                    ) : ['open','investigating','mapping_required','correction_required'].includes(issue.severity) ? (
                      <button onClick={() => setResolvingId(issue.id)} className="text-xs text-primary-600 font-medium whitespace-nowrap">Resolve</button>
                    ) : null}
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