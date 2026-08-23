import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getPrivacyDashboard } from '@/lib/dataClientPrivacy';
import { PrivacyBanner, PageHeader, StatCard, StatusBadge } from '@/pages/admin/privacy/components/privacyUi';
import { formatPrivacyDate, PRIVACY_REQUEST_TYPE_LABELS } from '@/types/privacy';
import type { PrivacyDashboardData } from '@/types/privacy';

const subPages = [
  { to: '/admin/privacy/requests', label: 'Data-rights requests', icon: 'ri-file-list-3-line', desc: 'Access, erasure, rectification and more' },
  { to: '/admin/privacy/data-map', label: 'Data map', icon: 'ri-database-2-line', desc: 'Personal-data inventory' },
  { to: '/admin/privacy/retention', label: 'Retention schedule', icon: 'ri-time-line', desc: 'Retention rules, holds and runs' },
  { to: '/admin/privacy/consent', label: 'Consent & preferences', icon: 'ri-checkbox-circle-line', desc: 'Communication preferences and history' },
  { to: '/admin/privacy/incidents', label: 'Privacy incidents', icon: 'ri-alert-line', desc: 'Breach register and 72-hour timer' },
];

export default function PrivacyDashboardPage() {
  const [data, setData] = useState<PrivacyDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await getPrivacyDashboard());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return <div className="py-20 text-center text-foreground-500"><i className="ri-loader-4-line animate-spin mr-2"></i>Loading privacy centre...</div>;
  }

  return (
    <div>
      <PrivacyBanner />
      <PageHeader
        title="Privacy & Data"
        description="Data-rights requests, retention controls, consent and incident management"
        actions={
          <button onClick={load} className="text-sm text-foreground-500 hover:text-foreground-700 cursor-pointer whitespace-nowrap">
            <i className="ri-refresh-line mr-1"></i>Refresh
          </button>
        }
      />

      {error && <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>}

      {/* Sub-page links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {subPages.map((p) => (
          <Link key={p.to} to={p.to} className="bg-background-50 border border-background-200/70 rounded-xl p-4 hover:border-primary-300 transition-colors group">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center"><i className={`${p.icon} text-lg`} aria-hidden="true"></i></span>
              <div>
                <div className="text-sm font-medium text-foreground-900 group-hover:text-primary-700">{p.label}</div>
                <div className="text-xs text-foreground-500">{p.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard label="Open requests" value={data.openRequests} icon="ri-inbox-line" />
            <StatCard label="Approaching deadline" value={data.approachingDeadline} tone="warning" icon="ri-time-line" />
            <StatCard label="Overdue" value={data.overdue} tone="danger" icon="ri-error-warning-line" />
            <StatCard label="Pending identity checks" value={data.pendingIdentityChecks} tone="accent" icon="ri-fingerprint-line" />
            <StatCard label="Pending deletion reviews" value={data.pendingDeletionReviews} icon="ri-eraser-line" />
            <StatCard label="Retention jobs awaiting approval" value={data.retentionJobsAwaitingApproval} tone="warning" icon="ri-hourglass-line" />
            <StatCard label="Open privacy incidents" value={data.openIncidents} tone={data.openIncidents > 0 ? 'danger' : 'good'} icon="ri-alert-line" />
            <StatCard label="Customers with marketing on" value={data.consentSummary.marketingOn} icon="ri-megaphone-line" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent requests */}
            <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-background-200/70">
                <h2 className="text-sm font-semibold text-foreground-900">Recent requests</h2>
                <Link to="/admin/privacy/requests" className="text-xs text-primary-700 hover:text-primary-800 whitespace-nowrap">View all</Link>
              </div>
              {data.recentRequests.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-foreground-400">No open requests</div>
              ) : (
                <ul className="divide-y divide-background-100">
                  {data.recentRequests.map((r: any) => (
                    <li key={r.id}>
                      <Link to={`/admin/privacy/requests/${r.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-background-100 transition-colors">
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-foreground-900 truncate">{r.reference}</div>
                          <div className="text-xs text-foreground-500 truncate">{PRIVACY_REQUEST_TYPE_LABELS[r.requestType]} · {r.subjectName || r.requesterName || '—'}</div>
                        </div>
                        <StatusBadge value={r.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Open incidents */}
            <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-background-200/70">
                <h2 className="text-sm font-semibold text-foreground-900">Open privacy incidents</h2>
                <Link to="/admin/privacy/incidents" className="text-xs text-primary-700 hover:text-primary-800 whitespace-nowrap">View all</Link>
              </div>
              {data.openIncidentList.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-foreground-400">No open incidents</div>
              ) : (
                <ul className="divide-y divide-background-100">
                  {data.openIncidentList.map((i: any) => (
                    <li key={i.id}>
                      <Link to={`/admin/privacy/incidents/${i.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-background-100 transition-colors">
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-foreground-900 truncate">{i.title || i.reference}</div>
                          <div className="text-xs text-foreground-500">Aware since {formatPrivacyDate(i.awarenessAt)}</div>
                        </div>
                        <StatusBadge value={i.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Data map + policy */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <div className="bg-background-50 border border-background-200/70 rounded-xl p-4">
              <h2 className="text-sm font-semibold text-foreground-900 mb-2">Data map</h2>
              <p className="text-sm text-foreground-600">
                {data.dataMapStatus.total} entries — {data.dataMapStatus.draft} draft, {data.dataMapStatus.reviewed} reviewed, {data.dataMapStatus.retired} retired.
              </p>
              <Link to="/admin/privacy/data-map" className="inline-block mt-2 text-xs text-primary-700 hover:text-primary-800">Review data map →</Link>
            </div>
            <div className="bg-background-50 border border-background-200/70 rounded-xl p-4">
              <h2 className="text-sm font-semibold text-foreground-900 mb-2">Last policy review</h2>
              <p className="text-sm text-foreground-600">
                {data.lastPolicyReview
                  ? `${data.lastPolicyReview.title ?? 'Privacy Notice'} — v${data.lastPolicyReview.version} published ${formatPrivacyDate(data.lastPolicyReview.publishedAt)}`
                  : 'No privacy notice version recorded yet.'}
              </p>
              <Link to="/admin/privacy/consent" className="inline-block mt-2 text-xs text-primary-700 hover:text-primary-800">Manage policy versions →</Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}