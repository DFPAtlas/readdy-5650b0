import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getReleaseIssue, updateReleaseIssue, acceptIssueRisk } from '@/lib/dataClient';
import { mockIssues } from '@/mocks/releaseData';
import type { ReleaseIssue } from '@/types/release';
import { ISSUE_SEVERITY_LABELS, ISSUE_SEVERITY_COLORS, ISSUE_STATUS_LABELS, ISSUE_STATUS_COLORS } from '@/types/release';

export default function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [issue, setIssue] = useState<ReleaseIssue | null>(null);
  const [updating, setUpdating] = useState(false);
  const [showAcceptRisk, setShowAcceptRisk] = useState(false);
  const [riskReason, setRiskReason] = useState('');

  useEffect(() => { loadData(); }, [id]);

  async function loadData() {
    try { setLoading(true); setError(null); const data = await getReleaseIssue(id!); setIssue(data); }
    catch (e: any) { const found = mockIssues.find(i => i.id === id); setIssue(found || null); }
    finally { setLoading(false); }
  }

  async function handleStatusChange(newStatus: string) {
    setUpdating(true);
    try { const updated = await updateReleaseIssue(id!, { status: newStatus }); setIssue(updated); }
    catch (e: any) { setError(e.message); }
    setUpdating(false);
  }

  async function handleAcceptRisk() {
    if (!riskReason.trim()) return;
    setUpdating(true);
    try { const updated = await acceptIssueRisk(id!, riskReason); setIssue(updated); setShowAcceptRisk(false); setRiskReason(''); }
    catch (e: any) { setError(e.message); }
    setUpdating(false);
  }

  if (loading) return <PageLoading />;
  if (!issue) return <ErrorState message="Issue not found" />;

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/admin/release/issues" className="text-xs text-foreground-500 hover:text-foreground-700 mb-2 inline-block">
        <i className="ri-arrow-left-line mr-1"></i>Back to issues
      </Link>

      <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-sm font-mono text-foreground-500">{issue.issueReference}</span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${ISSUE_SEVERITY_COLORS[issue.severity]}`}>{ISSUE_SEVERITY_LABELS[issue.severity]}</span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${ISSUE_STATUS_COLORS[issue.status]}`}>{ISSUE_STATUS_LABELS[issue.status]}</span>
            </div>
            <h1 className="text-xl font-bold text-foreground-950">{issue.title}</h1>
            <p className="text-sm text-foreground-500 mt-1">{issue.module}</p>
          </div>
        </div>

        {issue.description && (
          <div className="mb-4">
            <p className="text-xs font-medium text-foreground-600 mb-1">Description</p>
            <p className="text-sm text-foreground-800">{issue.description}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {issue.reproductionSteps && (
            <div className="p-3 rounded bg-background-100">
              <p className="text-xs font-medium text-foreground-600 mb-1">Reproduction Steps</p>
              <pre className="text-xs text-foreground-800 whitespace-pre-wrap font-sans">{issue.reproductionSteps}</pre>
            </div>
          )}
          {issue.expectedResult && (
            <div className="p-3 rounded bg-primary-50 border border-primary-200">
              <p className="text-xs font-medium text-primary-700 mb-1">Expected Result</p>
              <p className="text-xs text-primary-800">{issue.expectedResult}</p>
            </div>
          )}
          {issue.actualResult && (
            <div className="p-3 rounded bg-accent-50 border border-accent-200">
              <p className="text-xs font-medium text-accent-700 mb-1">Actual Result</p>
              <p className="text-xs text-accent-800">{issue.actualResult}</p>
            </div>
          )}
        </div>

        {issue.resolutionNotes && (
          <div className="p-3 rounded bg-accent-50 border border-accent-200 mb-4">
            <p className="text-xs font-medium text-foreground-600 mb-1">Resolution Notes</p>
            <p className="text-sm text-foreground-800">{issue.resolutionNotes}</p>
          </div>
        )}

        <div className="flex items-center gap-4 text-xs text-foreground-500 border-t border-background-200 pt-4">
          {issue.assignedToName && <span>Assigned: <strong>{issue.assignedToName}</strong></span>}
          {issue.reportedByName && <span>Reported by: <strong>{issue.reportedByName}</strong></span>}
          {issue.testCaseReference && <span>Test: <strong>{issue.testCaseReference}</strong></span>}
          {issue.fixedAt && <span>Fixed: {new Date(issue.fixedAt).toLocaleDateString('en-GB')}</span>}
        </div>
      </div>

      {/* Actions */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-5">
        <h2 className="font-semibold text-foreground-950 mb-3">Actions</h2>
        <div className="flex flex-wrap gap-2">
          {issue.status === 'open' && <button onClick={() => handleStatusChange('triaged')} disabled={updating} className="px-3 py-1.5 text-xs rounded-md bg-accent-100 text-accent-800 hover:bg-accent-200 transition-colors cursor-pointer whitespace-nowrap">Mark as Triaged</button>}
          {(issue.status === 'open' || issue.status === 'triaged') && <button onClick={() => handleStatusChange('in_progress')} disabled={updating} className="px-3 py-1.5 text-xs rounded-md bg-secondary-100 text-secondary-800 hover:bg-secondary-200 transition-colors cursor-pointer whitespace-nowrap">Start Work</button>}
          {issue.status === 'in_progress' && <button onClick={() => handleStatusChange('ready_for_retest')} disabled={updating} className="px-3 py-1.5 text-xs rounded-md bg-accent-100 text-accent-800 hover:bg-accent-200 transition-colors cursor-pointer whitespace-nowrap">Ready for Retest</button>}
          {issue.status === 'ready_for_retest' && <button onClick={() => handleStatusChange('resolved')} disabled={updating} className="px-3 py-1.5 text-xs rounded-md bg-primary-100 text-primary-800 hover:bg-primary-200 transition-colors cursor-pointer whitespace-nowrap">Mark Resolved</button>}
          {issue.status === 'resolved' && <button onClick={() => handleStatusChange('closed')} disabled={updating} className="px-3 py-1.5 text-xs rounded-md bg-background-200 text-foreground-700 hover:bg-background-300 transition-colors cursor-pointer whitespace-nowrap">Close</button>}
          {!['closed', 'resolved', 'accepted_risk'].includes(issue.status) && (
            <button onClick={() => setShowAcceptRisk(true)} disabled={updating} className="px-3 py-1.5 text-xs rounded-md bg-secondary-200 text-secondary-900 hover:bg-secondary-300 transition-colors cursor-pointer whitespace-nowrap">Accept Risk</button>
          )}
        </div>

        {showAcceptRisk && (
          <div className="mt-4 p-4 rounded border border-secondary-200 bg-secondary-50">
            <p className="text-sm font-medium text-foreground-900 mb-2">Accept Risk — {issue.severity === 'critical' ? 'CRITICAL' : issue.severity === 'high' ? 'HIGH' : 'MEDIUM'} severity</p>
            {issue.severity === 'critical' && <p className="text-xs text-accent-700 mb-2">Critical issues always block launch. Accepting risk on a critical issue requires explicit approval.</p>}
            {issue.severity === 'high' && <p className="text-xs text-secondary-700 mb-2">High issues block launch unless explicitly accepted by an authorised approver.</p>}
            <textarea value={riskReason} onChange={e => setRiskReason(e.target.value)} placeholder="Enter reason for accepting this risk..." className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800 resize-none" rows={3} maxLength={500} />
            <div className="flex items-center gap-2 mt-2">
              <button onClick={handleAcceptRisk} disabled={updating || !riskReason.trim()} className="px-3 py-1.5 text-xs rounded-md bg-secondary-600 text-background-50 hover:bg-secondary-700 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50">Confirm Accept Risk</button>
              <button onClick={() => { setShowAcceptRisk(false); setRiskReason(''); }} className="px-3 py-1.5 text-xs rounded-md bg-background-200 text-foreground-700 hover:bg-background-300 transition-colors cursor-pointer whitespace-nowrap">Cancel</button>
            </div>
          </div>
        )}

        {issue.status === 'accepted_risk' && (
          <div className="mt-4 p-3 rounded border border-secondary-200 bg-secondary-50">
            <p className="text-xs text-secondary-800 font-medium">Risk Accepted</p>
            {issue.resolutionNotes && <p className="text-xs text-secondary-700 mt-1">{issue.resolutionNotes}</p>}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-accent-600 mt-3">{error}</p>}
    </div>
  );
}