import { useState } from 'react';
import { GATE_STATUS_LABELS, GATE_STATUS_COLORS } from '@/types/release';

interface IntegrationCheck {
  id: string;
  integration: string;
  provider: string;
  configured: boolean;
  environment: string;
  lastTested: string | null;
  result: string | null;
  evidence: string | null;
  blocking: boolean;
  owner: string;
}

const mockIntegrationChecks: IntegrationCheck[] = [
  { id: 'int-01', integration: 'Supabase Auth', provider: 'Supabase', configured: true, environment: 'test', lastTested: '2026-08-06T10:00:00Z', result: 'passed', evidence: 'Sign-up, sign-in, session refresh all working. Email/password flows verified.', blocking: true, owner: 'Platform Team' },
  { id: 'int-02', integration: 'Supabase Storage', provider: 'Supabase', configured: true, environment: 'test', lastTested: '2026-08-06T11:00:00Z', result: 'passed', evidence: 'File upload, signed URL generation, private bucket access control verified.', blocking: true, owner: 'Platform Team' },
  { id: 'int-03', integration: 'Supabase Edge Functions', provider: 'Supabase', configured: true, environment: 'test', lastTested: '2026-08-06T10:30:00Z', result: 'passed', evidence: 'All 45+ functions deployed and responding. JWT verification active.', blocking: true, owner: 'Platform Team' },
  { id: 'int-04', integration: 'Resend Email', provider: 'Resend', configured: false, environment: 'not_configured', lastTested: null, result: 'not_tested', evidence: 'Resend domain not yet verified for production. Test domain used for UAT.', blocking: true, owner: 'Platform Team' },
  { id: 'int-05', integration: 'Stripe Billing', provider: 'Stripe', configured: true, environment: 'test', lastTested: '2026-08-03T11:00:00Z', result: 'partial', evidence: 'Checkout flow works. Trial date and duplicate webhook issues being resolved.', blocking: true, owner: 'Platform Team' },
  { id: 'int-06', integration: 'Stripe Connect', provider: 'Stripe', configured: true, environment: 'test', lastTested: '2026-08-05T11:00:00Z', result: 'passed', evidence: 'Onboarding, payment, and payout flows tested in Stripe test mode.', blocking: true, owner: 'Platform Team' },
  { id: 'int-07', integration: 'Xero', provider: 'Xero', configured: false, environment: 'not_configured', lastTested: null, result: 'not_tested', evidence: 'Xero production credentials not yet configured.', blocking: false, owner: 'Accounting Team' },
  { id: 'int-08', integration: 'AI Provider', provider: 'External', configured: false, environment: 'not_configured', lastTested: null, result: 'not_tested', evidence: 'AI receptionist provider connection pending.', blocking: false, owner: 'Platform Team' },
  { id: 'int-09', integration: 'Telephony Provider', provider: 'External', configured: false, environment: 'not_configured', lastTested: null, result: 'not_tested', evidence: 'Phone number provisioning and SIP configuration pending.', blocking: false, owner: 'Platform Team' },
  { id: 'int-10', integration: 'Scheduled Jobs', provider: 'Internal', configured: true, environment: 'test', lastTested: '2026-08-07T09:00:00Z', result: 'passed', evidence: 'Reminder jobs, communication jobs, and report jobs running on schedule.', blocking: true, owner: 'Platform Team' },
  { id: 'int-11', integration: 'Webhook Processing', provider: 'Multiple', configured: true, environment: 'test', lastTested: '2026-08-06T11:15:00Z', result: 'partial', evidence: 'Stripe webhook idempotency issue (ISS-2026-00003). Other webhooks verified.', blocking: true, owner: 'Platform Team' },
];

export default function IntegrationsPage() {
  const [checks] = useState<IntegrationCheck[]>(mockIntegrationChecks);

  function resultColor(r: string) {
    if (r === 'passed') return 'bg-primary-100 text-primary-800';
    if (r === 'partial') return 'bg-secondary-100 text-secondary-800';
    if (r === 'failed') return 'bg-accent-100 text-accent-800';
    return 'bg-background-200 text-foreground-600';
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Integration Verification</h1>
        <p className="text-sm text-foreground-600 mt-1">Provider connections, test mode verification, and blocking integration checks</p>
      </div>

      <div className="rounded-lg border border-background-200 bg-background-50 p-4 mb-4">
        <p className="text-xs text-foreground-500">Test emails, calls, accounting records, and payment events must be clearly marked as test data and must not reach real customers. Never display secrets or complete provider payloads.</p>
      </div>

      <div className="overflow-hidden rounded-lg border border-background-200">
        <table className="w-full text-sm">
          <thead className="bg-background-100">
            <tr>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600">Integration</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600">Provider</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600">Status</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600">Result</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600">Blocking</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600">Owner</th>
            </tr>
          </thead>
          <tbody>
            {checks.map(check => (
              <tr key={check.id} className="border-t border-background-200 hover:bg-background-100 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-foreground-900">{check.integration}</p>
                  {check.evidence && <p className="text-xs text-foreground-500 mt-0.5 line-clamp-1">{check.evidence}</p>}
                </td>
                <td className="px-4 py-3 text-xs text-foreground-600">{check.provider}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-1.5 py-0.5 text-xs rounded-full ${check.configured ? 'bg-primary-100 text-primary-800' : 'bg-background-200 text-foreground-600'}`}>
                    {check.configured ? check.environment : 'Not configured'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-1.5 py-0.5 text-xs rounded-full ${resultColor(check.result || '')}`}>
                    {check.result === 'passed' ? 'Passed' : check.result === 'partial' ? 'Partial' : check.result === 'failed' ? 'Failed' : 'Not Tested'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  {check.blocking ? <span className="text-xs text-accent-700 font-medium">Blocking</span> : <span className="text-xs text-foreground-400">—</span>}
                </td>
                <td className="px-4 py-3 text-xs text-foreground-500">{check.owner}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}