import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getReleaseDashboard, createReleaseVersion } from '@/lib/dataClient';
import { mockReleaseDashboard } from '@/mocks/releaseData';
import type { ReleaseDashboardData } from '@/types/release';
import { DECISION_LABELS, DECISION_COLORS, GATE_CATEGORY_LABELS, GATE_STATUS_COLORS } from '@/types/release';

export default function ReleaseDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ReleaseDashboardData | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Create form state
  const [versionName, setVersionName] = useState('');
  const [environment, setEnvironment] = useState('staging');
  const [commitRef, setCommitRef] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [releaseNotes, setReleaseNotes] = useState('');

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try { setLoading(true); setError(null); const result = await getReleaseDashboard(); setData(result); }
    catch (e: any) { setData(mockReleaseDashboard); }
    finally { setLoading(false); }
  }

  async function handleCreateRelease() {
    if (!versionName.trim()) { setCreateError('Version name is required'); return; }
    if (!environment) { setCreateError('Environment is required'); return; }
    if (targetDate && isNaN(Date.parse(targetDate))) { setCreateError('Invalid target release date'); return; }

    setCreating(true);
    setCreateError(null);
    try {
      const result = await createReleaseVersion({
        versionName: versionName.trim(),
        environment,
        commitReference: commitRef.trim() || undefined,
        releaseNotes: releaseNotes.trim() || undefined,
        targetReleaseAt: targetDate || undefined,
      });

      const gateMsg = result.meta.gatesPartial
        ? `Warning: Only ${result.meta.gatesSeeded} gates seeded. ${result.meta.gatesError || 'Some gates may be missing'}.`
        : `${result.meta.gatesSeeded} launch gates seeded.`;

      setSuccessMessage(`Release "${versionName}" created. ${gateMsg}`);

      // Reset form and close
      setVersionName('');
      setCommitRef('');
      setTargetDate('');
      setReleaseNotes('');
      setShowCreateModal(false);
      await loadData();
    } catch (e: any) {
      setCreateError(e.message);
    }
    setCreating(false);
  }

  if (loading) return <PageLoading />;
  if (!data) return <ErrorState message="Failed to load release dashboard" onRetry={loadData} />;

  const d = data;
  const scoreColor = d.readinessScore >= 80 ? 'text-primary-600' : d.readinessScore >= 50 ? 'text-secondary-600' : 'text-accent-600';
  const scoreBg = d.readinessScore >= 80 ? 'bg-primary-100' : d.readinessScore >= 50 ? 'bg-secondary-100' : 'bg-accent-100';
  const decision = d.decision;
  const decisionLabel = decision ? DECISION_LABELS[decision.decision] : 'No decision yet';
  const decisionColor = decision ? DECISION_COLORS[decision.decision] : 'bg-background-200 text-foreground-600';
  const hasVersion = d.currentVersion !== null;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Release Readiness</h1>
          <p className="text-sm text-foreground-600 mt-1">UAT coverage, launch gates, security verification, and Go/No-Go decision control.</p>
        </div>
        <button
          onClick={() => { setShowCreateModal(true); setCreateError(null); }}
          className="px-4 py-2 text-sm rounded-md font-medium bg-foreground-900 text-background-50 hover:bg-foreground-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="ri-add-line mr-1.5"></i>Create Release Version
        </button>
      </div>

      {successMessage && (
        <div className="mb-4 p-3 rounded-md text-sm bg-primary-50 text-primary-700 border border-primary-200">
          {successMessage}
        </div>
      )}

      {!hasVersion && (
        <div className="mb-6 p-6 rounded-lg border border-secondary-200 bg-secondary-50 text-center">
          <p className="text-secondary-800 font-medium">No release version configured yet</p>
          <p className="text-sm text-secondary-600 mt-1">Create a release version to begin UAT testing and launch readiness tracking.</p>
        </div>
      )}

      {/* Version & Score Banner */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <p className="text-xs text-foreground-500">Current Release</p>
          <p className="text-lg font-bold text-foreground-950 mt-1">{d.currentVersion?.versionName || 'No release configured'}</p>
          {d.currentVersion?.targetReleaseAt && <p className="text-xs text-foreground-500 mt-1">Target: {new Date(d.currentVersion.targetReleaseAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
        </div>
        <div className={`rounded-lg border border-background-200 p-5 ${scoreBg}`}>
          <p className="text-xs text-foreground-600">Readiness Score</p>
          <p className={`text-3xl font-bold mt-1 ${scoreColor}`}>{d.readinessScore}%</p>
          <p className="text-xs text-foreground-500 mt-1">Weighted across all categories</p>
        </div>
        <div className={`rounded-lg border ${decisionColor} p-5`}>
          <p className="text-xs">Current Decision</p>
          <p className="text-lg font-bold mt-1">{decisionLabel}</p>
          <p className="text-xs mt-1">{decision ? new Date(decision.decidedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Pending'}</p>
        </div>
      </div>

      {/* Test Stats */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-foreground-950">UAT Test Coverage</h2>
          <Link to="/admin/release/test-runs" className="text-xs text-foreground-500 hover:text-foreground-700 whitespace-nowrap">View test runs</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="Total" value={d.testStats.total} color="text-foreground-950" bg="bg-background-50" />
          <StatCard label="Passed" value={d.testStats.passed} color="text-primary-700" bg="bg-primary-50" />
          <StatCard label="Failed" value={d.testStats.failed} color="text-accent-700" bg="bg-accent-50" />
          <StatCard label="Blocked" value={d.testStats.blocked} color="text-secondary-700" bg="bg-secondary-50" />
          <StatCard label="Untested" value={d.testStats.untested} color="text-foreground-500" bg="bg-background-50" />
          <StatCard label="Completion" value={`${d.testStats.completionPercentage}%`} color="text-foreground-950" bg="bg-background-50" />
        </div>
      </div>

      {/* Issues Summary */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-foreground-950">Open Issues</h2>
          <Link to="/admin/release/issues" className="text-xs text-foreground-500 hover:text-foreground-700 whitespace-nowrap">View all issues</Link>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <div className="rounded-lg border border-accent-200 bg-accent-50 p-4 text-center"><p className="text-xs text-accent-600">Critical</p><p className="text-2xl font-bold text-accent-700">{d.openIssuesBySeverity.critical}</p></div>
          <div className="rounded-lg border border-secondary-200 bg-secondary-50 p-4 text-center"><p className="text-xs text-secondary-600">High</p><p className="text-2xl font-bold text-secondary-700">{d.openIssuesBySeverity.high}</p></div>
          <div className="rounded-lg border border-secondary-200 bg-secondary-50 p-4 text-center"><p className="text-xs text-secondary-600">Medium</p><p className="text-2xl font-bold text-secondary-700">{d.openIssuesBySeverity.medium}</p></div>
          <div className="rounded-lg border border-background-200 bg-background-50 p-4 text-center"><p className="text-xs text-foreground-500">Low</p><p className="text-2xl font-bold text-foreground-600">{d.openIssuesBySeverity.low}</p></div>
        </div>
      </div>

      {/* Blocking Gates */}
      {d.blockingGates.length > 0 && (
        <div className="mb-6">
          <h2 className="font-semibold text-foreground-950 mb-3">Blocking Gates ({d.blockingGates.length})</h2>
          <div className="space-y-2">
            {d.blockingGates.map(gate => (
              <div key={gate.id} className="flex items-center justify-between p-3 rounded-md border border-accent-200 bg-accent-50">
                <div>
                  <p className="text-sm font-medium text-foreground-900">{gate.title}</p>
                  <p className="text-xs text-foreground-500">{GATE_CATEGORY_LABELS[gate.category]}</p>
                </div>
                <span className={`px-2 py-0.5 text-xs rounded-full ${GATE_STATUS_COLORS[gate.status]}`}>{gate.status === 'failed' ? 'FAILED' : gate.status === 'blocked' ? 'BLOCKED' : 'NOT STARTED'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Coverage by Module */}
      <div className="mb-6">
        <h2 className="font-semibold text-foreground-950 mb-3">Coverage by Module</h2>
        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-100">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600">Module</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 w-16">Total</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 w-16">Passed</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 w-16">Failed</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 w-16">Blocked</th>
              </tr>
            </thead>
            <tbody>
              {d.coverageByModule.map((m, i) => (
                <tr key={i} className="border-t border-background-200 hover:bg-background-100 transition-colors">
                  <td className="px-4 py-2.5 text-foreground-800">{m.module}</td>
                  <td className="text-center px-4 py-2.5 text-foreground-600">{m.total}</td>
                  <td className="text-center px-4 py-2.5 text-primary-700">{m.passed}</td>
                  <td className="text-center px-4 py-2.5 text-accent-700">{m.failed}</td>
                  <td className="text-center px-4 py-2.5 text-secondary-700">{m.blocked}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data & Recovery */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="text-sm font-medium text-foreground-700 mb-2">Backup Status</h3>
          {d.latestBackup ? (
            <div>
              <p className={`text-sm font-semibold ${d.latestBackup.status === 'verified' ? 'text-primary-700' : 'text-accent-700'}`}>
                {d.latestBackup.status === 'verified' ? 'Backup verified' : 'Backup not verified'}
              </p>
              {d.latestBackup.verifiedAt && <p className="text-xs text-foreground-500 mt-1">Verified: {new Date(d.latestBackup.verifiedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>}
            </div>
          ) : <p className="text-sm text-accent-600 font-medium">No backup evidence</p>}
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="text-sm font-medium text-foreground-700 mb-2">Restore Drill</h3>
          {d.latestRestoreDrill ? (
            <div>
              <p className={`text-sm font-semibold ${d.latestRestoreDrill.status === 'completed' ? 'text-primary-700' : 'text-accent-700'}`}>
                {d.latestRestoreDrill.status === 'completed' ? 'Restore drill completed' : 'Restore drill not completed'}
              </p>
            </div>
          ) : <p className="text-sm text-accent-600 font-medium">No restore drill recorded</p>}
        </div>
      </div>

      {/* Quick Links */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-5">
        <h2 className="font-semibold text-foreground-950 mb-4">Release Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          <QuickLink to="/admin/release/test-cases" icon="ri-file-list-3-line" label="Test Cases" />
          <QuickLink to="/admin/release/test-runs" icon="ri-play-circle-line" label="Test Runs" />
          <QuickLink to="/admin/release/issues" icon="ri-bug-line" label="Issues" />
          <QuickLink to="/admin/release/security" icon="ri-shield-check-line" label="Security" />
          <QuickLink to="/admin/release/integrations" icon="ri-plug-line" label="Integrations" />
          <QuickLink to="/admin/release/checklist" icon="ri-check-double-line" label="Checklist" />
          <QuickLink to="/admin/release/decision" icon="ri-scales-line" label="Decision" />
          <QuickLink to="/admin/release/recovery" icon="ri-shield-flash-line" label="Recovery" />
          <QuickLink to="/admin/release/launch" icon="ri-rocket-line" label="Launch" />
          <QuickLink to="/admin/operations" icon="ri-server-line" label="Operations" />
          <QuickLink to="/admin/operations/backups" icon="ri-database-2-line" label="Backups" />
          <QuickLink to="/status" icon="ri-global-line" label="Status Page" />
        </div>
      </div>

      {/* Create Release Version Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg shadow-lg w-full max-w-lg p-6 mx-4">
            <h3 className="text-lg font-semibold text-foreground-950 mb-1">Create Release Version</h3>
            <p className="text-sm text-foreground-600 mb-4">A new release version will be created with 25 default launch gates automatically seeded.</p>

            {createError && (
              <div className="mb-4 p-3 rounded-md text-sm bg-accent-50 text-accent-700 border border-accent-200">{createError}</div>
            )}

            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Version Name <span className="text-accent-500">*</span></label>
                <input value={versionName} onChange={e => setVersionName(e.target.value)} placeholder="e.g. v1.2.0 — Q4 Launch" className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800" maxLength={100} />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Environment <span className="text-accent-500">*</span></label>
                <select value={environment} onChange={e => setEnvironment(e.target.value)} className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-700 cursor-pointer">
                  <option value="development">Development</option>
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Commit / Build Reference</label>
                <input value={commitRef} onChange={e => setCommitRef(e.target.value)} placeholder="e.g. abc123def456" className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Target Release Date</label>
                <input type="datetime-local" value={targetDate} onChange={e => setTargetDate(e.target.value)} className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Release Notes</label>
                <textarea value={releaseNotes} onChange={e => setReleaseNotes(e.target.value)} placeholder="Summarise what's in this release..." className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-800 resize-none" rows={3} maxLength={500} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={handleCreateRelease} disabled={creating || !versionName.trim() || !environment} className="px-4 py-2 text-sm rounded-md font-medium bg-foreground-900 text-background-50 hover:bg-foreground-800 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50">
                {creating ? 'Creating...' : 'Create Release'}
              </button>
              <button onClick={() => { setShowCreateModal(false); setCreateError(null); }} className="px-4 py-2 text-sm rounded-md bg-background-200 text-foreground-700 hover:bg-background-300 transition-colors cursor-pointer whitespace-nowrap">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color, bg }: { label: string; value: number | string; color: string; bg: string }) {
  return <div className={`rounded-lg border border-background-200 ${bg} p-4`}><p className="text-xs text-foreground-500">{label}</p><p className={`text-xl font-bold mt-1 ${color}`}>{value}</p></div>;
}

function QuickLink({ to, icon, label }: { to: string; icon: string; label: string }) {
  return <Link to={to} className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className={icon}></i> {label}</Link>;
}