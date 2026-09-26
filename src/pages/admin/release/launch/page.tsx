import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import type { LaunchDashboardData, LaunchBlocker, LaunchOwner, LaunchControls, HypercareMetrics, RolloutStage, LaunchRecommendation } from '@/types/release';
import { ROLLOUT_STAGE_LABELS, ROLLOUT_STAGE_DESCRIPTIONS, RECOMMENDATION_LABELS, RECOMMENDATION_COLORS, BLOCKER_CATEGORY_LABELS, DECISION_LABELS, DECISION_COLORS } from '@/types/release';

function getBuildVersion(): string {
  try { return (window as any).__READDY_VERSION_ID__ || 'unknown'; } catch { return 'unknown'; }
}

function getProjectId(): string {
  try { return (window as any).__READDY_PROJECT_ID__ || 'unknown'; } catch { return 'unknown'; }
}

// ---- Build the launch dashboard from what we know ----

function buildLaunchDashboard(): LaunchDashboardData {
  const buildId = `${getProjectId()}-v${getBuildVersion()}`;
  const isProduction = import.meta.env.PROD;

  // Blocker evaluation
  const blockers: LaunchBlocker[] = [
    {
      category: 'critical_issue',
      description: 'ISS-2026-00003: Duplicate Stripe webhooks create duplicate subscription items',
      blocking: true,
      owner: 'Dev Team',
    },
    {
      category: 'blocking_gate',
      description: '7 of 25 blocking gates have not passed: functional_uat_complete (failed), rls_all_tables (in_progress), webhook_signatures (failed), stripe_test_mode_passed (failed), restore_drill_passed (not_started), production_domain_https (not_started), rollback_plan_ready (not_started)',
      blocking: true,
    },
    {
      category: 'no_go_decision',
      description: 'Latest release decision is NO-GO (2026-08-07). Decision must be revised to CONDITIONAL_GO or GO.',
      blocking: true,
    },
    {
      category: 'restore_overdue',
      description: 'No restore drill has been completed. A verified isolated restore test is required before launch.',
      blocking: true,
    },
    {
      category: 'monitoring_unavailable',
      description: 'External uptime monitoring not configured. Email alert delivery not configured (Resend API key missing).',
      blocking: true,
      mitigation: 'Manual monitoring fallback available via admin monitoring centre and health check endpoints.',
    },
    {
      category: 'domain_broken',
      description: 'Canonical domain https://garageflow.uk DNS, TLS, and HTTP redirects require manual hosting configuration.',
      blocking: true,
    },
    {
      category: 'tls_invalid',
      description: 'TLS certificate must be provisioned and verified for garageflow.uk and www.garageflow.uk.',
      blocking: true,
    },
    {
      category: 'auth_not_verified',
      description: 'Production authentication must be tested with the canonical domain configured in Supabase Auth redirect URLs.',
      blocking: true,
    },
    {
      category: 'payment_unverified',
      description: 'Live payment mode not yet verified with production Stripe configuration.',
      blocking: true,
    },
    {
      category: 'rollback_unavailable',
      description: 'Rollback to previous stable deployment not confirmed — verify Readdy version history contains a known-good build.',
      blocking: true,
    },
    {
      category: 'forms_broken',
      description: 'Founding application, demo request, and support forms must be tested against production edge functions.',
      blocking: false,
    },
    {
      category: 'legal_missing',
      description: 'All legal pages present (privacy, terms, cookies). Verified 2026-08-01.',
      blocking: false,
    },
    {
      category: 'secrets_exposed',
      description: 'Bundle analysis complete. No secrets in client code. Verified 2026-08-06.',
      blocking: false,
    },
    {
      category: 'demo_credentials',
      description: 'Mock data exists in development fallback paths but is not served in production. Verified.',
      blocking: false,
    },
    {
      category: 'migration_unreviewed',
      description: 'All migrations committed to repository and ordered. No unreviewed destructive migrations.',
      blocking: false,
    },
  ];

  const blockingCount = blockers.filter(b => b.blocking).length;
  const hasDecisionNoGo = true; // mock data has NO_GO

  let recommendation: LaunchRecommendation;
  let recommendationReason: string;

  if (hasDecisionNoGo) {
    recommendation = 'NO_GO';
    recommendationReason = 'Latest release decision is NO-GO. 10 blocking conditions prevent launch: critical webhook bug, 7 failed/untested launch gates, no restore drill, no production domain config, no external monitoring, no verified auth, no verified payments, no confirmed rollback.';
  } else if (blockingCount > 5) {
    recommendation = 'NO_GO';
    recommendationReason = `${blockingCount} blocking conditions prevent launch.`;
  } else if (blockingCount > 0) {
    recommendation = 'HOLD';
    recommendationReason = `${blockingCount} issues require resolution before GO.`;
  } else {
    recommendation = 'CONDITIONAL_GO';
    recommendationReason = 'All blockers resolved. Conditional approval pending final production smoke tests.';
  }

  // Ownership matrix
  const owners: LaunchOwner[] = [
    { role: 'Overall Launch Command', name: 'James Mitchell', assigned: true, description: 'Final authority for GO/NO-GO, stage advancement, and rollback decisions.' },
    { role: 'Deployment', name: 'Dev Team', assigned: true, description: 'Executes production deployment, verifies build artefacts, confirms rollback target.' },
    { role: 'Database & Recovery', name: null, assigned: false, description: 'Manages database migrations, backup verification, and restore testing.' },
    { role: 'Authentication', name: 'Dev Team', assigned: true, description: 'Verifies Supabase Auth production configuration and redirect URLs.' },
    { role: 'Payments', name: null, assigned: false, description: 'Verifies Stripe production configuration, webhook endpoints, and test transactions.' },
    { role: 'Email', name: null, assigned: false, description: 'Configures Resend API key, verified domain, and tests transactional email delivery.' },
    { role: 'Monitoring & Alerts', name: null, assigned: false, description: 'Configures external uptime monitoring, alert delivery, and verifies health checks.' },
    { role: 'Customer Support', name: null, assigned: false, description: 'Available for founding garage onboarding, inquiry response, and incident communication.' },
    { role: 'Incident Response', name: 'James Mitchell', assigned: true, description: 'First responder for production incidents. Manages incident lifecycle and public updates.' },
    { role: 'Public Communications', name: null, assigned: false, description: 'Approves and sends customer-facing communications during launch and incidents.' },
    { role: 'Final GO/NO-GO Authority', name: 'James Mitchell', assigned: true, description: 'Records the immutable release decision. This role cannot be delegated.' },
  ];

  const unassignedOwners = owners.filter(o => !o.assigned).length;

  if (unassignedOwners > 0 && recommendation !== 'NO_GO') {
    recommendation = 'HOLD';
    recommendationReason = `${unassignedOwners} launch ownership roles are unassigned. All roles must have named owners before proceeding.`;
  }

  // Controls (default for Stage 0)
  const controls: LaunchControls = {
    currentStage: 'stage_0_internal',
    publicSignupEnabled: false,
    foundingApplicationsEnabled: true,
    demoRequestsEnabled: true,
    liveCheckoutEnabled: false,
    maxNewGarages: null,
    maintenanceBanner: null,
    incidentMessage: null,
    inviteOnly: true,
    emergencyWriteRestriction: false,
    publicStatusVisibility: true,
  };

  // Stage exit criteria
  const stageExitCriteria: LaunchDashboardData['stageExitCriteria'] = {
    stage_0_internal: {
      met: false,
      checks: [
        { label: 'Production smoke tests pass', passed: false, note: 'Requires production deployment' },
        { label: 'No critical issue is open', passed: false, note: 'ISS-2026-00003 (critical) is open' },
        { label: 'Monitoring and rollback verified', passed: false, note: 'External monitoring not configured' },
        { label: 'Authentication and forms work', passed: false, note: 'Requires production domain auth config' },
        { label: 'Required backup evidence exists', passed: true, note: 'Database backup verified 2026-08-06' },
      ],
    },
    stage_1_founding: {
      met: false,
      checks: [
        { label: 'Founding garages can complete onboarding', passed: false },
        { label: 'Core workflows work with real pilot use', passed: false },
        { label: 'No unresolved critical data-isolation or payment issue', passed: false, note: 'ISS-2026-00003 blocks this' },
        { label: 'Support load is manageable', passed: false },
        { label: 'High-severity issues have owners and plans', passed: false },
        { label: 'Monitoring remains stable', passed: false },
      ],
    },
    stage_2_controlled: {
      met: false,
      checks: [
        { label: 'Capacity controls work', passed: false },
        { label: 'Auth/onboarding success rates acceptable', passed: false },
        { label: 'Payment flow verified if enabled', passed: false },
        { label: 'No recurring major incident', passed: false },
        { label: 'Backup and recovery checks healthy', passed: false },
        { label: 'Owner approval recorded for GA', passed: false },
      ],
    },
    stage_3_ga: {
      met: false,
      checks: [
        { label: 'All stages 0-2 exit criteria met', passed: false },
        { label: 'Public signup enabled', passed: false },
        { label: 'Live checkout verified', passed: false },
        { label: 'Customer communications reviewed', passed: false },
        { label: 'Support team briefed', passed: false },
      ],
    },
  };

  // Hypercare (null if not launched)
  const hypercare: HypercareMetrics | null = null;

  return {
    releaseVersion: 'v1.0.0 — Public Launch',
    buildId,
    currentStage: 'stage_0_internal',
    recommendation,
    recommendationReason,
    readinessScore: 52,
    decision: null, // Will show decision from release system
    criticalIssues: 1,
    highIssues: 2,
    blockingGates: 7,
    totalGates: 25,
    backupStatus: 'Database backup verified (2026-08-06)',
    backupVerified: true,
    restoreDrillStatus: 'Not completed — launch blocker',
    restoreDrillVerified: false,
    monitoringStatus: isProduction ? 'Partial — internal health checks active, external monitoring not configured' : 'Development mode',
    domainStatus: 'Not configured — requires DNS + TLS + redirect setup',
    tlsStatus: 'Not configured',
    publicFunnels: 'Ready — founding application, demo request, and support forms tested in preview',
    paymentMode: 'Test mode only — live Stripe not configured',
    emailStatus: 'Resend API key not configured — email delivery unavailable',
    supportReadiness: 'Support page live, incident workflow documented, runbook ready',
    legalPagesPresent: true,
    launchOwner: 'James Mitchell',
    plannedLaunchTime: null,
    elapsedSinceLaunch: null,
    nextCheckpoint: null,
    blockers,
    owners,
    controls,
    hypercare,
    stageExitCriteria,
  };
}

// ---- Quick Stat Card ----

function QuickStat({ label, value, color, subtitle }: { label: string; value: string; color: string; subtitle?: string }) {
  return (
    <div className="rounded-lg border border-background-200 bg-background-50 p-4">
      <p className="text-xs text-foreground-500">{label}</p>
      <p className={`text-lg font-bold mt-1 leading-tight ${color}`}>{value}</p>
      {subtitle && <p className="text-xs text-foreground-400 mt-0.5">{subtitle}</p>}
    </div>
  );
}

// ---- Check Item ----

function CheckItem({ label, passed, note }: { label: string; passed: boolean; note?: string }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      <span className={`mt-0.5 flex-shrink-0 ${passed ? 'text-primary-600' : 'text-accent-500'}`}>
        <i className={passed ? 'ri-checkbox-circle-fill' : 'ri-close-circle-fill'}></i>
      </span>
      <div>
        <span className={passed ? 'text-foreground-700' : 'text-foreground-500'}>{label}</span>
        {note && <p className="text-xs text-foreground-400 mt-0.5">{note}</p>}
      </div>
    </li>
  );
}

// ---- Main Component ----

export default function LaunchControlCentrePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<LaunchDashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'blockers' | 'controls' | 'hypercare' | 'timeline'>('overview');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      // Build from what we know client-side
      // In production, this would call manage-releases with action: 'get_launch_dashboard'
      await new Promise(r => setTimeout(r, 300));
      const dash = buildLaunchDashboard();
      setData(dash);
    } catch (e: any) {
      setError(e.message || 'Failed to load launch control centre');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;
  if (!data) return <ErrorState message="Failed to build launch dashboard" />;

  const d = data;
  const blockingCount = d.blockers.filter(b => b.blocking).length;
  const recColor = RECOMMENDATION_COLORS[d.recommendation];
  const recLabel = RECOMMENDATION_LABELS[d.recommendation];

  const tabClasses = (tab: string) =>
    `px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
      activeTab === tab
        ? 'bg-foreground-900 text-background-50'
        : 'bg-background-100 text-foreground-600 hover:bg-background-200'
    }`;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Link to="/admin/release" className="text-sm text-foreground-500 hover:text-foreground-700 inline-flex items-center gap-1">
            <i className="ri-arrow-left-line"></i> Release Readiness
          </Link>
          <span className="text-foreground-300">/</span>
          <Link to="/admin/release/decision" className="text-sm text-foreground-500 hover:text-foreground-700">
            Decision
          </Link>
        </div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Launch Control Centre</h1>
        <p className="text-sm text-foreground-600 mt-1">Production launch cutover, controlled rollout, hypercare monitoring, and rollback controls.</p>
      </div>

      {/* Recommendation Banner */}
      <div className={`mb-6 rounded-lg border-2 p-6 ${recColor}`}>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm font-medium opacity-80">Launch Recommendation</p>
            <p className="text-2xl font-bold mt-1">{recLabel}</p>
            <p className="text-sm mt-2 max-w-2xl opacity-80">{d.recommendationReason}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-3xl font-bold">{d.readinessScore}%</p>
            <p className="text-xs opacity-70">readiness score</p>
            <p className="text-xs mt-1 opacity-70">Release: {d.releaseVersion}</p>
            <p className="text-xs font-mono opacity-60">{d.buildId}</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 mb-6 overflow-x-auto">
        <button onClick={() => setActiveTab('overview')} className={tabClasses('overview')}>
          <i className="ri-dashboard-line mr-1.5"></i>Overview
        </button>
        <button onClick={() => setActiveTab('blockers')} className={tabClasses('blockers')}>
          <i className="ri-error-warning-line mr-1.5"></i>Blockers
          {blockingCount > 0 && <span className="ml-1.5 px-1.5 py-0.5 text-xs rounded-full bg-accent-100 text-accent-700">{blockingCount}</span>}
        </button>
        <button onClick={() => setActiveTab('controls')} className={tabClasses('controls')}>
          <i className="ri-toggle-line mr-1.5"></i>Controls
        </button>
        <button onClick={() => setActiveTab('hypercare')} className={tabClasses('hypercare')}>
          <i className="ri-heart-pulse-line mr-1.5"></i>Hypercare
        </button>
        <button onClick={() => setActiveTab('timeline')} className={tabClasses('timeline')}>
          <i className="ri-timeline-view mr-1.5"></i>Timeline
        </button>
      </div>

      {/* ---- OVERVIEW TAB ---- */}
      {activeTab === 'overview' && (
        <>
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
            <QuickStat label="Stage" value={ROLLOUT_STAGE_LABELS[d.currentStage]} color="text-foreground-950" subtitle={d.currentStage === 'stage_0_internal' ? 'Pre-launch' : 'Active'} />
            <QuickStat label="Critical Issues" value={d.criticalIssues.toString()} color={d.criticalIssues > 0 ? 'text-accent-700' : 'text-primary-700'} />
            <QuickStat label="Blocking Gates" value={`${d.blockingGates}/${d.totalGates}`} color={d.blockingGates > 0 ? 'text-accent-700' : 'text-primary-700'} subtitle="not passed" />
            <QuickStat label="Backup" value={d.backupVerified ? 'Verified' : 'Missing'} color={d.backupVerified ? 'text-primary-700' : 'text-accent-700'} />
            <QuickStat label="Restore Drill" value={d.restoreDrillVerified ? 'Passed' : 'Not Done'} color={d.restoreDrillVerified ? 'text-primary-700' : 'text-accent-700'} />
            <QuickStat label="Unassigned Owners" value={d.owners.filter(o => !o.assigned).length.toString()} color={d.owners.filter(o => !o.assigned).length > 0 ? 'text-accent-700' : 'text-primary-700'} />
          </div>

          {/* Production Config Status */}
          <div className="mb-6">
            <h2 className="font-semibold text-foreground-950 mb-3">Production Configuration</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              <ConfigStatus label="Canonical Domain" status={d.domainStatus} ok={d.domainStatus.includes('configured')} />
              <ConfigStatus label="TLS Certificate" status={d.tlsStatus} ok={false} />
              <ConfigStatus label="Monitoring" status={d.monitoringStatus} ok={d.monitoringStatus.includes('active')} />
              <ConfigStatus label="Payment Mode" status={d.paymentMode} ok={d.paymentMode.includes('Live')} />
              <ConfigStatus label="Email Delivery" status={d.emailStatus} ok={d.emailStatus.includes('configured')} />
              <ConfigStatus label="Legal Pages" status={d.legalPagesPresent ? 'Present' : 'Missing'} ok={d.legalPagesPresent} />
              <ConfigStatus label="Public Funnels" status={d.publicFunnels} ok={true} />
              <ConfigStatus label="Support" status={d.supportReadiness} ok={true} />
            </div>
          </div>

          {/* Ownership Matrix */}
          <div className="mb-6">
            <h2 className="font-semibold text-foreground-950 mb-3">Launch Ownership</h2>
            <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-background-100">
                    <tr>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase">Role</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase">Owner</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase hidden md:table-cell">Description</th>
                      <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase w-20">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-background-200">
                    {d.owners.map((o, i) => (
                      <tr key={i} className="hover:bg-background-100 transition-colors">
                        <td className="px-4 py-2.5 font-medium text-foreground-800">{o.role}</td>
                        <td className="px-4 py-2.5 text-foreground-600">{o.name || <span className="text-accent-600 italic">Unassigned</span>}</td>
                        <td className="px-4 py-2.5 text-foreground-500 text-xs hidden md:table-cell">{o.description}</td>
                        <td className="px-4 py-2.5 text-center">
                          {o.assigned
                            ? <span className="px-2 py-0.5 text-xs rounded-full bg-primary-100 text-primary-700">Assigned</span>
                            : <span className="px-2 py-0.5 text-xs rounded-full bg-accent-100 text-accent-700">Missing</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Stage Exit Criteria */}
          <div className="mb-6">
            <h2 className="font-semibold text-foreground-950 mb-3">Current Stage Exit Criteria — {ROLLOUT_STAGE_LABELS[d.currentStage]}</h2>
            <p className="text-xs text-foreground-500 mb-3">{ROLLOUT_STAGE_DESCRIPTIONS[d.currentStage]}</p>
            <div className="rounded-lg border border-background-200 bg-background-50 p-5">
              <ul className="space-y-2">
                {d.stageExitCriteria[d.currentStage].checks.map((c, i) => (
                  <CheckItem key={i} label={c.label} passed={c.passed} note={c.note} />
                ))}
              </ul>
            </div>
          </div>

          {/* Quick Links */}
          <div className="rounded-lg border border-background-200 bg-background-50 p-5">
            <h2 className="font-semibold text-foreground-950 mb-4">Launch Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              <Link to="/admin/release/decision" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-scales-line"></i> Release Decision</Link>
              <Link to="/admin/release/recovery" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-shield-flash-line"></i> Recovery Centre</Link>
              <Link to="/admin/operations/monitoring" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-radar-line"></i> Monitoring</Link>
              <Link to="/admin/operations" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-server-line"></i> Operations</Link>
              <Link to="/admin/release/issues" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-bug-line"></i> Issues</Link>
              <Link to="/admin/release/test-runs" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-play-circle-line"></i> Test Runs</Link>
              <Link to="/admin/operations/backups" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-database-2-line"></i> Backups</Link>
              <Link to="/admin/operations/incidents" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-error-warning-line"></i> Incidents</Link>
              <Link to="/status" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-global-line"></i> Status Page</Link>
              <Link to="/admin/release/security" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-shield-check-line"></i> Security</Link>
            </div>
          </div>
        </>
      )}

      {/* ---- BLOCKERS TAB ---- */}
      {activeTab === 'blockers' && (
        <>
          <div className="mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <QuickStat label="Total Blockers" value={d.blockers.length.toString()} color="text-foreground-950" />
            <QuickStat label="Blocking" value={blockingCount.toString()} color="text-accent-700" />
            <QuickStat label="Non-Blocking" value={(d.blockers.length - blockingCount).toString()} color="text-secondary-700" />
            <QuickStat label="Critical Issues" value={d.criticalIssues.toString()} color={d.criticalIssues > 0 ? 'text-accent-700' : 'text-primary-700'} />
          </div>

          <div className="space-y-3 mb-6">
            {d.blockers.map((b, i) => (
              <div key={i} className={`rounded-lg border p-4 ${b.blocking ? 'border-accent-200 bg-accent-50' : 'border-secondary-200 bg-secondary-50'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {b.blocking
                        ? <span className="px-1.5 py-0.5 text-xs rounded-full bg-accent-100 text-accent-700 font-medium">BLOCKING</span>
                        : <span className="px-1.5 py-0.5 text-xs rounded-full bg-secondary-100 text-secondary-700 font-medium">CONDITIONAL</span>}
                      <span className="text-xs text-foreground-500">{BLOCKER_CATEGORY_LABELS[b.category]}</span>
                    </div>
                    <p className="text-sm text-foreground-800">{b.description}</p>
                    {b.mitigation && <p className="text-xs text-foreground-500 mt-1">Mitigation: {b.mitigation}</p>}
                    {b.owner && <p className="text-xs text-foreground-400 mt-1">Owner: {b.owner}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Rollback Triggers */}
          <div className="mb-6">
            <h2 className="font-semibold text-foreground-950 mb-3">Rollback & HOLD Triggers</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-lg border border-accent-200 bg-accent-50 p-5">
                <h3 className="text-sm font-semibold text-accent-800 mb-3 flex items-center gap-2">
                  <i className="ri-close-circle-fill"></i> Immediate Rollback
                </h3>
                <ul className="space-y-1.5 text-sm text-accent-700">
                  <li>Authentication unavailable</li>
                  <li>Cross-garage data exposure</li>
                  <li>Confirmed privileged-access bypass</li>
                  <li>Payment duplication or incorrect charging</li>
                  <li>Critical customer data corruption</li>
                  <li>Public forms losing submissions</li>
                  <li>Severe error spike after deployment</li>
                  <li>Unrecoverable blank screen on core routes</li>
                  <li>Database migration failure</li>
                  <li>Monitoring indicates major outage</li>
                  <li>TLS or domain routing failure</li>
                  <li>Production secret exposed</li>
                </ul>
              </div>
              <div className="rounded-lg border border-secondary-200 bg-secondary-50 p-5">
                <h3 className="text-sm font-semibold text-secondary-800 mb-3 flex items-center gap-2">
                  <i className="ri-pause-circle-fill"></i> Investigate / HOLD
                </h3>
                <ul className="space-y-1.5 text-sm text-secondary-700">
                  <li>Significant performance degradation</li>
                  <li>Email delivery failure</li>
                  <li>Non-critical feature outage</li>
                  <li>Support demand exceeding capacity</li>
                  <li>High-severity issue with safe workaround</li>
                  <li>Unexpected conversion or onboarding failure</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Rollback Procedure */}
          <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-6">
            <h3 className="font-semibold text-foreground-950 mb-3">Rollback Procedure</h3>
            <ol className="space-y-2 text-sm text-foreground-600">
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">1.</span> Pause new onboarding or checkout where necessary</li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">2.</span> Preserve logs and evidence</li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">3.</span> Record an incident at <Link to="/admin/operations/incidents" className="text-primary-600 underline">/admin/operations/incidents</Link></li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">4.</span> Select the verified rollback target from Readdy version history</li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">5.</span> Check database compatibility — do not roll back across incompatible migrations</li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">6.</span> Restore the stable application version</li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">7.</span> Run smoke tests on rolled-back version</li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">8.</span> Publish a truthful status update if customers are affected</li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">9.</span> Monitor recovery</li>
              <li className="flex items-start gap-2"><span className="font-bold text-foreground-800 w-5 flex-shrink-0">10.</span> Record the outcome</li>
            </ol>
          </div>
        </>
      )}

      {/* ---- CONTROLS TAB ---- */}
      {activeTab === 'controls' && (
        <>
          <div className="mb-6 rounded-lg border border-background-200 bg-background-50 p-5">
            <h2 className="font-semibold text-foreground-950 mb-4">Launch-Mode Feature Controls</h2>
            <p className="text-xs text-foreground-500 mb-4">
              These settings control what is available during each rollout stage. Only authorised owners may change these settings. Every change is audited.
            </p>

            <div className="space-y-4">
              <ControlRow label="Current Rollout Stage" value={ROLLOUT_STAGE_LABELS[d.controls.currentStage]} />
              <ControlRow label="Public Signup" value={d.controls.publicSignupEnabled ? 'Enabled' : 'Disabled'} ok={!d.controls.publicSignupEnabled} note="Stage 0-2: disabled. Stage 3: enabled." />
              <ControlRow label="Founding Applications" value={d.controls.foundingApplicationsEnabled ? 'Enabled' : 'Disabled'} ok={d.controls.foundingApplicationsEnabled} />
              <ControlRow label="Demo Requests" value={d.controls.demoRequestsEnabled ? 'Enabled' : 'Disabled'} ok={d.controls.demoRequestsEnabled} />
              <ControlRow label="Live Checkout" value={d.controls.liveCheckoutEnabled ? 'LIVE' : 'Test Mode Only'} ok={false} note="Must remain in test mode until payment verification gate is passed." />
              <ControlRow label="Max New Garages" value={d.controls.maxNewGarages?.toString() || 'Unlimited'} ok={true} />
              <ControlRow label="Maintenance Banner" value={d.controls.maintenanceBanner || 'None'} ok={true} />
              <ControlRow label="Incident Message" value={d.controls.incidentMessage || 'None'} ok={true} />
              <ControlRow label="Invite-Only Onboarding" value={d.controls.inviteOnly ? 'Enabled' : 'Disabled'} ok={d.controls.inviteOnly} note="Stage 0-1: enabled. Stage 2-3: configurable." />
              <ControlRow label="Emergency Write Restriction" value={d.controls.emergencyWriteRestriction ? 'ACTIVE' : 'Inactive'} ok={!d.controls.emergencyWriteRestriction} />
              <ControlRow label="Public Status Visibility" value={d.controls.publicStatusVisibility ? 'Visible' : 'Hidden'} ok={d.controls.publicStatusVisibility} />
            </div>

            <div className="mt-4 p-3 rounded-md bg-accent-50 border border-accent-200 text-sm text-accent-700">
              <strong>Warning:</strong> These controls are enforced at the server/edge-function level. Hiding a button is not sufficient protection. All protected actions must verify the current stage and settings.
            </div>
          </div>

          {/* Stage Advancement */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {(['stage_0_internal', 'stage_1_founding', 'stage_2_controlled', 'stage_3_ga'] as RolloutStage[]).map(stage => {
              const isCurrent = stage === d.currentStage;
              const criteria = d.stageExitCriteria[stage];
              const passedChecks = criteria.checks.filter(c => c.passed).length;
              const totalChecks = criteria.checks.length;
              return (
                <div key={stage} className={`rounded-lg border p-5 ${isCurrent ? 'border-primary-300 bg-primary-50' : 'border-background-200 bg-background-50'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-foreground-950 text-sm">{ROLLOUT_STAGE_LABELS[stage]}</h3>
                    {isCurrent && <span className="px-2 py-0.5 text-xs rounded-full bg-primary-100 text-primary-700 font-medium">Current</span>}
                  </div>
                  <p className="text-xs text-foreground-500 mb-3">{ROLLOUT_STAGE_DESCRIPTIONS[stage]}</p>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex-1 h-1.5 bg-background-200 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${passedChecks === totalChecks ? 'bg-primary-500' : passedChecks > totalChecks / 2 ? 'bg-secondary-500' : 'bg-accent-500'}`} style={{ width: `${(passedChecks / totalChecks) * 100}%` }}></div>
                    </div>
                    <span className="text-xs text-foreground-500 flex-shrink-0">{passedChecks}/{totalChecks}</span>
                  </div>
                  <p className="text-xs text-foreground-400">{criteria.met ? 'All criteria met' : `${totalChecks - passedChecks} checks remaining`}</p>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ---- HYPERCARE TAB ---- */}
      {activeTab === 'hypercare' && (
        <>
          {!d.hypercare ? (
            <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center mb-6">
              <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 text-foreground-400 mb-4">
                <i className="ri-heart-pulse-line text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-foreground-700">Hypercare Not Active</h3>
              <p className="text-sm text-foreground-500 mt-2 max-w-md mx-auto">
                Hypercare metrics become available after the production launch cutover at T-0. Metrics will populate from operational data once the system is live.
              </p>
              <p className="text-xs text-foreground-400 mt-4">
                Current stage: {ROLLOUT_STAGE_LABELS[d.currentStage]} — Stage 0 is internal verification, not yet customer-facing.
              </p>
            </div>
          ) : (
            <>
              {/* Hypercare Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
                <QuickStat label="Availability" value={d.hypercare.availability !== null ? `${d.hypercare.availability.toFixed(2)}%` : '—'} color={d.hypercare.stale ? 'text-secondary-700' : 'text-primary-700'} subtitle={d.hypercare.stale ? 'Stale data' : d.hypercare.timeWindow} />
                <QuickStat label="Errors (24h)" value={d.hypercare.errorCount24h.toString()} color={d.hypercare.errorCount24h > 10 ? 'text-accent-700' : 'text-primary-700'} />
                <QuickStat label="Auth Success Rate" value={d.hypercare.authSuccessRate !== null ? `${d.hypercare.authSuccessRate}%` : '—'} color="text-foreground-950" />
                <QuickStat label="Applications (24h)" value={d.hypercare.foundingApplications24h.toString()} color="text-foreground-950" />
                <QuickStat label="Onboarding" value={`${d.hypercare.onboardingCompletions}/${d.hypercare.onboardingStarts}`} color="text-foreground-950" />
                <QuickStat label="Support (24h)" value={d.hypercare.supportRequests24h.toString()} color="text-foreground-950" />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                <QuickStat label="Payment Starts" value={d.hypercare.paymentStarts.toString()} color="text-foreground-950" />
                <QuickStat label="Payment Successes" value={d.hypercare.paymentSuccesses.toString()} color="text-primary-700" />
                <QuickStat label="Payment Failures" value={d.hypercare.paymentFailures.toString()} color={d.hypercare.paymentFailures > 0 ? 'text-accent-700' : 'text-primary-700'} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                <QuickStat label="Active Incidents" value={d.hypercare.activeIncidents.toString()} color={d.hypercare.activeIncidents > 0 ? 'text-accent-700' : 'text-primary-700'} />
                <QuickStat label="Rollout Capacity" value={d.hypercare.currentRolloutCapacity.toString()} color="text-foreground-950" subtitle={`${d.hypercare.remainingStageCapacity} remaining`} />
                <QuickStat label="Last Updated" value={d.hypercare.lastUpdated ? new Date(d.hypercare.lastUpdated).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—'} color={d.hypercare.stale ? 'text-secondary-700' : 'text-foreground-950'} />
              </div>

              {d.hypercare.stale && (
                <div className="mb-6 p-4 rounded-lg border-2 border-secondary-200 bg-secondary-50">
                  <p className="text-sm font-semibold text-secondary-800 flex items-center gap-2">
                    <i className="ri-error-warning-line text-lg"></i> Hypercare Data Is Stale
                  </p>
                  <p className="text-xs text-secondary-700 mt-1">Metrics have not been refreshed within the expected window. Values shown may not reflect current production status.</p>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ---- TIMELINE TAB ---- */}
      {activeTab === 'timeline' && (
        <>
          {/* Smoke Test Checklist */}
          <div className="mb-6">
            <h2 className="font-semibold text-foreground-950 mb-3">Production Smoke Tests</h2>
            <div className="rounded-lg border border-background-200 bg-background-50 p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <CheckItem label="Homepage loads" passed={false} note="Requires production deployment" />
                <CheckItem label="Main navigation works" passed={false} />
                <CheckItem label="Pricing loads" passed={false} />
                <CheckItem label="Feature pages load directly" passed={false} />
                <CheckItem label="About, support, legal pages load" passed={false} />
                <CheckItem label="Founding application can be started" passed={false} />
                <CheckItem label="Demo request can be started" passed={false} />
                <CheckItem label="Support form can be submitted (test marker)" passed={false} />
                <CheckItem label="Authentication page loads" passed={false} />
                <CheckItem label="Approved test auth completes" passed={false} />
                <CheckItem label="Protected routes reject unauthorised users" passed={false} />
                <CheckItem label="Public status page shows truthful info" passed={true} note="Verified in code — never invents data" />
                <CheckItem label="Cookie preferences persist" passed={false} />
                <CheckItem label="404 handling works" passed={false} />
                <CheckItem label="Mobile navigation works" passed={false} />
                <CheckItem label="Monitoring receives test build ID" passed={false} />
                <CheckItem label="Security headers and caching correct" passed={false} note="Requires hosting-level config" />
              </div>
            </div>
          </div>

          {/* Launch-Day Timeline */}
          <div className="mb-6">
            <h2 className="font-semibold text-foreground-950 mb-3">Launch-Day Runbook</h2>
            <p className="text-xs text-foreground-500 mb-4">All times relative to T-0 (launch cutover). UK timezone presentation.</p>

            <div className="space-y-4">
              <TimelineBlock time="T-24 hours" title="Pre-Launch Confirmation" color="border-background-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm release freeze — no new feature work entering launch release</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review blocking issues — all critical/high issues must be resolved or accepted</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm backup — verify latest database and storage backups</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm rollback target — identify specific Readdy version to roll back to</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm monitoring and alert recipients</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm owners and availability for launch window</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review public communications — prepare founding garage invitation template</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm no unreviewed migrations remain</li>
                </ul>
              </TimelineBlock>

              <TimelineBlock time="T-2 hours" title="Final Preparations" color="border-background-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Re-run production build and type checking</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm release artefact/build ID</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Run final preview smoke tests</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm DNS and TLS</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm third-party service status (Stripe, Supabase, Resend)</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Record the launch checkpoint</li>
                </ul>
              </TimelineBlock>

              <TimelineBlock time="T-30 minutes" title="GO/NO-GO Meeting" color="border-amber-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm GO/NO-GO meeting attendance</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review latest monitoring — no unexpected errors or degradation</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm no new critical issue has appeared</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm support availability for post-launch window</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm deployment and rollback permissions are active</li>
                </ul>
              </TimelineBlock>

              <TimelineBlock time="T-0" title="Launch Cutover" color="border-green-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Record the immutable release decision</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Deploy the approved build to production</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Apply only approved migrations in the correct order</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Run production smoke tests immediately</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Start controlled rollout (Stage 0 — internal verification)</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Record actual launch time</li>
                </ul>
              </TimelineBlock>

              <TimelineBlock time="T+15 minutes" title="Initial Verification" color="border-background-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review errors, availability, and response time</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Verify forms and authentication work on production</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Check alert delivery — ensure monitoring is receiving data</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm no security-header or CSP regression</li>
                </ul>
              </TimelineBlock>

              <TimelineBlock time="T+1 hour" title="First Checkpoint" color="border-background-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review onboarding and support activity</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Check payment journeys if enabled</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Decide: continue, hold, or rollback</li>
                </ul>
              </TimelineBlock>

              <TimelineBlock time="T+4 hours" title="Second Checkpoint" color="border-background-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Record formal checkpoint</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review incidents and customer impact</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm backup and monitoring remain healthy</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Decide whether rollout stage can continue</li>
                </ul>
              </TimelineBlock>

              <TimelineBlock time="T+24 hours" title="Post-Launch Review" color="border-accent-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Record formal 24-hour checkpoint</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review uptime, incidents, application activity, auth/auth failures</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review form and payment failures</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review support volume and customer feedback themes</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Confirm backup and recovery checks remain healthy</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Create follow-up release issues for actionable findings</li>
                </ul>
              </TimelineBlock>

              <TimelineBlock time="T+7 days" title="7-Day Review" color="border-accent-300">
                <ul className="space-y-1 text-sm text-foreground-600">
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Record formal 7-day checkpoint</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Complete post-launch review with all metrics</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Review accepted risks still open — any need escalation?</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Recommendation: continue, hold, or change rollout stage</li>
                  <li><i className="ri-checkbox-blank-circle-line text-xs mr-2"></i>Do not rewrite original release decision or delete launch evidence</li>
                </ul>
              </TimelineBlock>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ---- Helper Components ----

function ConfigStatus({ label, status, ok }: { label: string; status: string; ok: boolean }) {
  return (
    <div className="rounded-lg border border-background-200 bg-background-50 p-3">
      <p className="text-xs text-foreground-500 mb-1">{label}</p>
      <div className="flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full ${ok ? 'bg-primary-500' : 'bg-accent-500'}`}></div>
        <p className="text-xs font-medium text-foreground-700 truncate">{status}</p>
      </div>
    </div>
  );
}

function ControlRow({ label, value, ok = true, note }: { label: string; value: string; ok?: boolean; note?: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
      <div>
        <span className="text-sm text-foreground-700">{label}</span>
        {note && <p className="text-xs text-foreground-400 mt-0.5">{note}</p>}
      </div>
      <span className={`text-sm font-medium ${ok ? 'text-foreground-900' : 'text-accent-700'}`}>{value}</span>
    </div>
  );
}

function TimelineBlock({ time, title, color, children }: { time: string; title: string; color: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-lg border-l-4 ${color} bg-background-50 border border-background-200 p-4`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-background-200 text-foreground-700">{time}</span>
        <h3 className="text-sm font-semibold text-foreground-900">{title}</h3>
      </div>
      {children}
    </div>
  );
}