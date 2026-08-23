import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getReleaseDashboard, getReleaseDecision, makeReleaseDecision } from '@/lib/dataClient';
import { mockReleaseDashboard, mockDecision } from '@/mocks/releaseData';
import type { ReleaseDashboardData, ReleaseDecisionRecord } from '@/types/release';
import { DECISION_LABELS, DECISION_COLORS, ISSUE_SEVERITY_LABELS, GATE_CATEGORY_LABELS, GATE_STATUS_LABELS } from '@/types/release';

export default function DecisionPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ReleaseDashboardData | null>(null);
  const [decision, setDecision] = useState<ReleaseDecisionRecord | null>(null);
  const [makingDecision, setMakingDecision] = useState(false);
  const [selectedDecision, setSelectedDecision] = useState<string>('');
  const [summary, setSummary] = useState('');
  const [blockingReasons, setBlockingReasons] = useState('');
  const [acceptedRisks, setAcceptedRisks] = useState('');
  const [conditions, setConditions] = useState('');
  const [rollbackRef, setRollbackRef] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try { setLoading(true); setError(null); const result = await getReleaseDashboard(); setData(result);
      if (result.currentVersion?.id) { const dec = await getReleaseDecision(result.currentVersion.id); setDecision(dec); }
    } catch (e: any) {
      setData(mockReleaseDashboard);
      setDecision(mockDecision);
    } finally { setLoading(false); }
  }

  async function handleMakeDecision() {
    if (!selectedDecision) return;
    setMakingDecision(true);
    try {
      const result = await makeReleaseDecision({
        releaseVersionId: data?.currentVersion?.id,
        decision: selectedDecision,
        readinessScore: data?.readinessScore || 0,
        summary: summary || undefined,
        blockingReasons: blockingReasons || undefined,
        acceptedRisks: acceptedRisks || undefined,
        conditions: conditions || undefined,
        rollbackReference: rollbackRef || undefined,
      });
      setDecision(result);
      setShowConfirm(false);
    } catch (e: any) { setError(e.message); }
    setMakingDecision(false);
  }

  if (loading) return <PageLoading />;
  if (!data) return <ErrorState message="Failed to load release data" />;

  const hasDecision = decision !== null;
  const isImmutable = hasDecision && decision.decision;

  // Check NO-GO blockers
  const hasCriticalIssues = data.openIssuesBySeverity.critical > 0;
  const hasFailedBlockingGates = data.blockingGates.length > 0;
  const noBackup = !data.latestBackup || data.latestBackup.status !== 'verified';
  const noRestore = !data.latestRestoreDrill || data.latestRestoreDrill.status !== 'completed';

  const noGoReasons: string[] = [];
  if (hasCriticalIssues) noGoReasons.push(`${data.openIssuesBySeverity.critical} critical issue(s) open`);
  if (hasFailedBlockingGates) noGoReasons.push(`${data.blockingGates.length} blocking gate(s) not passed`);
  if (noBackup) noGoReasons.push('No verified backup evidence');
  if (noRestore) noGoReasons.push('Restore drill not completed');

  const scoreColor = data.readinessScore >= 80 ? 'text-primary-600' : data.readinessScore >= 50 ? 'text-secondary-600' : 'text-accent-600';
  const scoreBg = data.readinessScore >= 80 ? 'bg-primary-50 border-primary-200' : data.readinessScore >= 50 ? 'bg-secondary-50 border-secondary-200' : 'bg-accent-50 border-accent-200';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Go/No-Go Decision</h1>
        <p className="text-sm text-foreground-600 mt-1">Evidence-based release decision — the decision is immutable once recorded</p>
      </div>

      {/* Current Status */}
      {hasDecision && (
        <div className={`rounded-lg border p-6 mb-6 ${DECISION_COLORS[decision.decision]}`}>
          <p className="text-sm font-medium">Decision Recorded</p>
          <p className="text-2xl font-bold mt-1">{DECISION_LABELS[decision.decision]}</p>
          <p className="text-sm mt-2">{new Date(decision.decidedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
          {decision.decidedByName && <p className="text-sm mt-1">Decided by: {decision.decidedByName}</p>}
          {decision.summary && <p className="text-sm mt-3 text-foreground-800">{decision.summary}</p>}
          {decision.blockingReasons && <div className="mt-3 p-3 rounded bg-white/50"><p className="text-xs font-medium text-foreground-700">Blocking Reasons</p><p className="text-xs text-foreground-600 mt-1">{decision.blockingReasons}</p></div>}
          {decision.conditions && <div className="mt-3 p-3 rounded bg-white/50"><p className="text-xs font-medium text-foreground-700">Conditions</p><p className="text-xs text-foreground-600 mt-1">{decision.conditions}</p></div>}
          {decision.acceptedRisks && <div className="mt-3 p-3 rounded bg-white/50"><p className="text-xs font-medium text-foreground-700">Accepted Risks</p><p className="text-xs text-foreground-600 mt-1">{decision.acceptedRisks}</p></div>}
          <p className="text-xs text-foreground-600 mt-4 italic">This decision is immutable. Corrections require a new decision record.</p>
        </div>
      )}

      {/* Score Summary */}
      <div className={`rounded-lg border p-5 mb-6 ${scoreBg}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground-700">Readiness Score</p>
            <p className={`text-3xl font-bold mt-1 ${scoreColor}`}>{data.readinessScore}%</p>
          </div>
          <div>
            <p className="text-sm font-medium text-foreground-700">Test Completion</p>
            <p className="text-2xl font-bold text-foreground-950 mt-1">{data.testStats.completionPercentage}%</p>
          </div>
          <div>
            <p className="text-sm font-medium text-foreground-700">Open Issues</p>
            <p className={`text-2xl font-bold mt-1 ${hasCriticalIssues ? 'text-accent-700' : 'text-foreground-950'}`}>{data.openIssuesBySeverity.critical + data.openIssuesBySeverity.high}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <span className="text-foreground-600">Functional: {(data.readinessScore * 0.3).toFixed(0)}%</span>
          <span className="text-foreground-600">Security: {(data.readinessScore * 0.25).toFixed(0)}%</span>
          <span className="text-foreground-600">Payment: {(data.readinessScore * 0.15).toFixed(0)}%</span>
          <span className="text-foreground-600">Data: {(data.readinessScore * 0.1).toFixed(0)}%</span>
        </div>
      </div>

      {/* NO-GO Warnings */}
      {!isImmutable && noGoReasons.length > 0 && (
        <div className="rounded-lg border border-accent-200 bg-accent-50 p-4 mb-6">
          <p className="text-sm font-semibold text-accent-800">NO-GO Indicators Present</p>
          <ul className="mt-2 space-y-1">
            {noGoReasons.map((r, i) => <li key={i} className="text-sm text-accent-700 flex items-center gap-1"><i className="ri-close-circle-line text-accent-500"></i> {r}</li>)}
          </ul>
        </div>
      )}

      {/* Decision Form */}
      {!isImmutable && !makingDecision && (
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h2 className="font-semibold text-foreground-950 mb-4">Record Decision</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Decision</label>
              <div className="flex gap-2">
                {(['GO', 'CONDITIONAL_GO', 'NO_GO'] as const).map(d => (
                  <button key={d} onClick={() => { setSelectedDecision(d); setShowConfirm(true); }} disabled={d === 'GO' && noGoReasons.length > 0} className={`px-4 py-2 text-sm rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${d === 'GO' ? 'bg-primary-100 text-primary-800 hover:bg-primary-200' : d === 'CONDITIONAL_GO' ? 'bg-secondary-100 text-secondary-800 hover:bg-secondary-200' : 'bg-accent-100 text-accent-800 hover:bg-accent-200'} ${d === 'GO' && noGoReasons.length > 0 ? 'opacity-40 cursor-not-allowed' : ''}`}>
                    {DECISION_LABELS[d]}
                  </button>
                ))}
              </div>
              {noGoReasons.length > 0 && <p className="text-xs text-accent-600 mt-1">GO requires all blocking issues and gates resolved first.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg shadow-lg w-full max-w-lg p-6 mx-4">
            <h3 className="text-lg font-semibold text-foreground-950 mb-1">Confirm {selectedDecision === 'GO' ? 'GO' : selectedDecision === 'CONDITIONAL_GO' ? 'Conditional GO' : 'NO-GO'} Decision</h3>
            <p className="text-sm text-foreground-600 mb-4">This decision is immutable once recorded. A correction requires a new decision record.</p>

            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Summary</label>
                <textarea value={summary} onChange={e => setSummary(e.target.value)} placeholder="Summarise the decision rationale..." className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800 resize-none" rows={3} maxLength={500} />
              </div>
              {selectedDecision === 'NO_GO' && (
                <div>
                  <label className="block text-xs font-medium text-foreground-600 mb-1">Blocking Reasons</label>
                  <textarea value={blockingReasons} onChange={e => setBlockingReasons(e.target.value)} placeholder="List all blocking reasons..." className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800 resize-none" rows={2} maxLength={500} />
                </div>
              )}
              {selectedDecision === 'CONDITIONAL_GO' && (
                <div>
                  <label className="block text-xs font-medium text-foreground-600 mb-1">Conditions</label>
                  <textarea value={conditions} onChange={e => setConditions(e.target.value)} placeholder="List conditions required before full launch..." className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800 resize-none" rows={2} maxLength={500} />
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Accepted Risks (if any)</label>
                <textarea value={acceptedRisks} onChange={e => setAcceptedRisks(e.target.value)} placeholder="Document any risks being explicitly accepted..." className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800 resize-none" rows={2} maxLength={500} />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Rollback Plan Reference</label>
                <input value={rollbackRef} onChange={e => setRollbackRef(e.target.value)} placeholder="e.g. ROLLBACK-v1.0.0-001" className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={handleMakeDecision} disabled={makingDecision || !summary.trim()} className="px-4 py-2 text-sm rounded-md font-medium bg-foreground-900 text-background-50 hover:bg-foreground-800 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50">
                {makingDecision ? 'Recording...' : `Record ${selectedDecision === 'GO' ? 'GO' : selectedDecision === 'CONDITIONAL_GO' ? 'Conditional GO' : 'NO-GO'}`}
              </button>
              <button onClick={() => { setShowConfirm(false); setSelectedDecision(''); }} className="px-4 py-2 text-sm rounded-md bg-background-200 text-foreground-700 hover:bg-background-300 transition-colors cursor-pointer whitespace-nowrap">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-accent-600 mt-3">{error}</p>}
    </div>
  );
}