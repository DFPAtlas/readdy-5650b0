import { useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { GATE_STATUS_LABELS, GATE_STATUS_COLORS, GATE_CATEGORY_LABELS } from '@/types/release';

interface SecurityCheck {
  id: string;
  title: string;
  category: string;
  status: string;
  evidence: string | null;
  lastChecked: string | null;
}

const mockSecurityChecks: SecurityCheck[] = [
  { id: 'sec-01', title: 'RLS enabled on every exposed table', category: 'Access Control', status: 'passed', evidence: 'Verified via pg_tables query — all public tables have RLS enabled with owner+authenticated policies', lastChecked: '2026-08-06T09:30:00Z' },
  { id: 'sec-02', title: 'Tenant A cannot read or change Tenant B data', category: 'Access Control', status: 'passed', evidence: 'Cross-garage queries all returned empty/denied. Tested: jobs, customers, invoices, quotes, bookings, parts, stock.', lastChecked: '2026-08-05T15:00:00Z' },
  { id: 'sec-03', title: 'Customers cannot access garage-admin data', category: 'Access Control', status: 'passed', evidence: 'Customer role restricted to /portal routes. Admin dashboard routes blocked by ProtectedRoute.', lastChecked: '2026-08-05T16:00:00Z' },
  { id: 'sec-04', title: 'Technicians cannot access owner-only settings', category: 'Access Control', status: 'passed', evidence: 'Billing, settings, admin pages all blocked for technician role.', lastChecked: '2026-08-06T09:00:00Z' },
  { id: 'sec-05', title: 'Garage owners cannot access platform-admin data', category: 'Access Control', status: 'passed', evidence: 'Admin routes (/admin/*) require internal_user_roles = platform_admin/platform_owner. Garage ownership alone is denied. Platform operations and release functions use the same authority source.', lastChecked: '2026-08-06T10:00:00Z' },
  { id: 'sec-06', title: 'Suspended users lose access', category: 'Access Control', status: 'passed', evidence: 'Suspended user redirected immediately on any authenticated route access.', lastChecked: '2026-08-06T10:30:00Z' },
  { id: 'sec-07', title: 'Removed staff lose access', category: 'Access Control', status: 'not_started', evidence: null, lastChecked: null },
  { id: 'sec-08', title: 'Expired invitations fail', category: 'Access Control', status: 'not_started', evidence: null, lastChecked: null },
  { id: 'sec-09', title: 'Private Storage files require authorised signed access', category: 'Data Protection', status: 'passed', evidence: 'Direct URL access blocked. Signed URLs with short TTL work for authorised users only.', lastChecked: '2026-08-06T11:00:00Z' },
  { id: 'sec-10', title: 'Service-role and secret keys absent from browser bundles', category: 'Data Protection', status: 'passed', evidence: 'Bundle analysis complete. No SERVICE_ROLE_KEY, no secret keys found in client-side code.', lastChecked: '2026-08-06T10:00:00Z' },
  { id: 'sec-11', title: 'Privileged Edge Functions verify authenticated caller', category: 'Data Protection', status: 'in_progress', evidence: 'Most functions verify. Need to audit manage-safety, manage-operations, manage-releases.', lastChecked: null },
  { id: 'sec-12', title: 'Webhooks verify provider signatures', category: 'Data Protection', status: 'failed', evidence: 'Stripe webhook signature verification working but idempotency check failing for subscription.created events.', lastChecked: '2026-08-06T11:15:00Z' },
  { id: 'sec-13', title: 'Security-definer functions justified and protected', category: 'Data Protection', status: 'not_started', evidence: null, lastChecked: null },
  { id: 'sec-14', title: 'PUBLIC function execution reviewed', category: 'Data Protection', status: 'not_started', evidence: null, lastChecked: null },
  { id: 'sec-15', title: 'UPDATE policies use USING and WITH CHECK', category: 'Data Protection', status: 'in_progress', evidence: 'New release tables verified. Need to audit older tables.', lastChecked: null },
  { id: 'sec-16', title: 'user_metadata not used for authorisation', category: 'Data Protection', status: 'passed', evidence: 'Authorisation does not rely on user-editable metadata. Garage access uses canonical membership and platform administration uses internal_user_roles.', lastChecked: '2026-08-06T10:00:00Z' },
  { id: 'sec-17', title: 'Audit events cannot be changed by normal users', category: 'Data Protection', status: 'not_started', evidence: null, lastChecked: null },
  { id: 'sec-18', title: 'Rate limits protect sensitive public actions', category: 'Network', status: 'not_started', evidence: null, lastChecked: null },
  { id: 'sec-19', title: 'Session and MFA controls work', category: 'Network', status: 'not_started', evidence: null, lastChecked: null },
  { id: 'sec-20', title: 'Password-reset and account-recovery flows work', category: 'Network', status: 'not_started', evidence: null, lastChecked: null },
];

export default function SecurityPage() {
  const [checks] = useState<SecurityCheck[]>(mockSecurityChecks);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = Array.from(new Set(checks.map(c => c.category)));
  const passedCount = checks.filter(c => c.status === 'passed').length;
  const failedCount = checks.filter(c => c.status === 'failed').length;
  const inProgressCount = checks.filter(c => c.status === 'in_progress').length;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Security Verification</h1>
        <p className="text-sm text-foreground-600 mt-1">Tenant isolation, access control, data protection, and authentication checks</p>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="rounded-lg border border-primary-200 bg-primary-50 p-4 text-center"><p className="text-xs text-foreground-500">Passed</p><p className="text-xl font-bold text-primary-700">{passedCount}</p></div>
        <div className="rounded-lg border border-accent-200 bg-accent-50 p-4 text-center"><p className="text-xs text-foreground-500">Failed</p><p className="text-xl font-bold text-accent-700">{failedCount}</p></div>
        <div className="rounded-lg border border-secondary-200 bg-secondary-50 p-4 text-center"><p className="text-xs text-foreground-500">In Progress</p><p className="text-xl font-bold text-secondary-700">{inProgressCount}</p></div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4 text-center"><p className="text-xs text-foreground-500">Not Started</p><p className="text-xl font-bold text-foreground-600">{checks.filter(c => c.status === 'not_started').length}</p></div>
      </div>

      <div className="rounded-lg border border-background-200 bg-background-50 p-4 mb-4">
        <p className="text-xs text-foreground-500">Never perform denial-of-service testing, request flooding, destructive production testing, or attacks against infrastructure outside the GarageFlow project.</p>
      </div>

      {categories.map(cat => (
        <div key={cat} className="mb-4">
          <h2 className="text-sm font-semibold text-foreground-800 mb-2">{cat}</h2>
          <div className="space-y-1">
            {checks.filter(c => c.category === cat).map(check => (
              <div key={check.id}>
                <button onClick={() => setExpandedId(expandedId === check.id ? null : check.id)} className="w-full text-left flex items-center justify-between p-3 rounded-md hover:bg-background-100 transition-colors cursor-pointer border border-background-200 bg-background-50">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${check.status === 'passed' ? 'bg-primary-500' : check.status === 'failed' ? 'bg-accent-500' : check.status === 'in_progress' ? 'bg-secondary-400' : 'bg-foreground-300'}`}></span>
                    <span className="text-sm text-foreground-800 truncate">{check.title}</span>
                  </div>
                  <span className={`px-1.5 py-0.5 text-xs rounded-full flex-shrink-0 ${GATE_STATUS_COLORS[check.status as keyof typeof GATE_STATUS_COLORS]}`}>{GATE_STATUS_LABELS[check.status as keyof typeof GATE_STATUS_LABELS]}</span>
                </button>
                {expandedId === check.id && check.evidence && (
                  <div className="px-4 py-2 ml-4 border-l-2 border-background-200 text-xs text-foreground-600">
                    <p>{check.evidence}</p>
                    {check.lastChecked && <p className="text-foreground-400 mt-1">Checked: {new Date(check.lastChecked).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}