import { useState } from 'react';
import { GATE_STATUS_LABELS, GATE_STATUS_COLORS, GATE_CATEGORY_LABELS } from '@/types/release';
import { seedReleaseGatesAction } from '@/lib/dataClient';

interface ChecklistItem {
  id: string;
  title: string;
  category: string;
  status: string;
  owner: string;
  evidence: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  blocking: boolean;
}

const mockChecklist: ChecklistItem[] = [
  { id: 'cl-01', title: 'Production domain configured', category: 'Infrastructure', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-02', title: 'HTTPS active and enforced', category: 'Infrastructure', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-03', title: 'Production Supabase project created', category: 'Infrastructure', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-04', title: 'Environment variables configured', category: 'Infrastructure', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-05', title: 'All production secrets set', category: 'Infrastructure', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-06', title: 'Resend domain verified for production', category: 'Email', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-07', title: 'Stripe live mode configured', category: 'Payments', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-08', title: 'Stripe webhook endpoints updated', category: 'Payments', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-09', title: 'Stripe Connect live settings', category: 'Payments', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-10', title: 'Xero production credentials (if needed)', category: 'Integrations', status: 'not_started', owner: 'Accounting Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: false },
  { id: 'cl-11', title: 'Telephony configuration', category: 'Integrations', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: false },
  { id: 'cl-12', title: 'AI usage limits configured', category: 'Integrations', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: false },
  { id: 'cl-13', title: 'Scheduled jobs configured for production', category: 'Infrastructure', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-14', title: 'Storage buckets created and secured', category: 'Infrastructure', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-15', title: 'RLS and database grants verified', category: 'Security', status: 'in_progress', owner: 'Platform Team', evidence: 'RLS enabled on all release tables. Audit of older tables in progress.', verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-16', title: 'Platform-admin account created', category: 'Security', status: 'passed', owner: 'Platform Team', evidence: 'Platform admin account active with MFA.', verifiedBy: 'James Mitchell', verifiedAt: '2026-08-01T09:00:00Z', blocking: true },
  { id: 'cl-17', title: 'MFA for privileged administrators', category: 'Security', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-18', title: 'Privacy policy page present', category: 'Legal', status: 'passed', owner: 'Legal Team', evidence: 'Privacy page at /privacy with contact details.', verifiedBy: 'James Mitchell', verifiedAt: '2026-08-01T10:00:00Z', blocking: true },
  { id: 'cl-19', title: 'Terms of service page present', category: 'Legal', status: 'passed', owner: 'Legal Team', evidence: 'Terms page at /terms.', verifiedBy: 'James Mitchell', verifiedAt: '2026-08-01T10:00:00Z', blocking: true },
  { id: 'cl-20', title: 'Cookie policy page present', category: 'Legal', status: 'passed', owner: 'Legal Team', evidence: 'Cookies page at /cookies with consent banner.', verifiedBy: 'James Mitchell', verifiedAt: '2026-08-01T10:00:00Z', blocking: true },
  { id: 'cl-21', title: 'Privacy contact route configured', category: 'Legal', status: 'not_started', owner: 'Legal Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-22', title: 'Support contact configured', category: 'Operations', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: false },
  { id: 'cl-23', title: 'Monitoring and alerts active', category: 'Operations', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-24', title: 'Backup evidence recorded', category: 'Operations', status: 'in_progress', owner: 'Platform Team', evidence: 'Database backups verified. Storage backup and restore drill pending.', verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-25', title: 'Restore procedure documented', category: 'Operations', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-26', title: 'Incident runbooks reviewed', category: 'Operations', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: false },
  { id: 'cl-27', title: 'Rollback plan documented', category: 'Operations', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
  { id: 'cl-28', title: 'Public status page configured', category: 'Operations', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: false },
  { id: 'cl-29', title: 'All test and demo data removed', category: 'Data', status: 'not_started', owner: 'Platform Team', evidence: null, verifiedBy: null, verifiedAt: null, blocking: true },
];

export default function ChecklistPage() {
  const [items] = useState<ChecklistItem[]>(mockChecklist);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [seedingGates, setSeedingGates] = useState(false);
  const [gatesSeedMsg, setGatesSeedMsg] = useState<string | null>(null);

  async function handleSeedGates() {
    setSeedingGates(true);
    setGatesSeedMsg(null);
    try {
      // Use the current release ID from the mock data for now — in production this comes from context
      const releaseVersionId = 'rel-v1-prod-001';
      const result = await seedReleaseGatesAction(releaseVersionId);
      setGatesSeedMsg(result.message || `${result.created} gates created, ${result.skipped} already present.`);
    } catch (e: any) {
      setGatesSeedMsg(`Error: ${e.message}`);
    }
    setSeedingGates(false);
  }

  const categories = ['All', ...Array.from(new Set(items.map(i => i.category)))];

  const filtered = items.filter(i => {
    if (filterCategory !== 'All' && i.category !== filterCategory) return false;
    if (filterStatus !== 'All' && i.status !== filterStatus) return false;
    return true;
  });

  const blockingCount = items.filter(i => i.blocking).length;
  const blockingDone = items.filter(i => i.blocking && i.status === 'passed').length;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Production Launch Checklist</h1>
        <div className="flex items-center justify-between mt-1">
          <p className="text-sm text-foreground-600">{items.length} items — {blockingDone}/{blockingCount} blocking items complete</p>
          <button onClick={handleSeedGates} disabled={seedingGates} className="px-3 py-1.5 text-xs rounded-md bg-background-100 text-foreground-600 hover:bg-background-200 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50">
            <i className="ri-refresh-line mr-1"></i>{seedingGates ? 'Loading...' : 'Load missing launch gates'}
          </button>
        </div>
        {gatesSeedMsg && (
          <div className={`mt-2 p-2 rounded text-xs ${gatesSeedMsg.startsWith('Error') ? 'bg-accent-50 text-accent-700' : 'bg-primary-50 text-primary-700'}`}>{gatesSeedMsg}</div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-3 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-700 cursor-pointer">
          {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-1.5 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-700 cursor-pointer">
          <option value="All">All Statuses</option>
          <option value="passed">Passed</option>
          <option value="in_progress">In Progress</option>
          <option value="not_started">Not Started</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-lg border border-background-200">
        <table className="w-full text-sm">
          <thead className="bg-background-100">
            <tr>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 w-8"></th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600">Item</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600">Category</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600">Status</th>
              <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600">Blocking</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600">Owner</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => (
              <tr key={item.id} className="border-t border-background-200 hover:bg-background-100 transition-colors">
                <td className="px-4 py-2.5">
                  <span className={`w-2.5 h-2.5 rounded-full inline-block ${item.status === 'passed' ? 'bg-primary-500' : item.status === 'in_progress' ? 'bg-secondary-400' : 'bg-foreground-300'}`}></span>
                </td>
                <td className="px-4 py-2.5">
                  <p className="text-sm text-foreground-800">{item.title}</p>
                  {item.evidence && <p className="text-xs text-foreground-500 mt-0.5">{item.evidence}</p>}
                </td>
                <td className="px-4 py-2.5 text-xs text-foreground-600">{item.category}</td>
                <td className="px-4 py-2.5 text-center">
                  <span className={`px-1.5 py-0.5 text-xs rounded-full ${GATE_STATUS_COLORS[item.status as keyof typeof GATE_STATUS_COLORS]}`}>{GATE_STATUS_LABELS[item.status as keyof typeof GATE_STATUS_LABELS]}</span>
                </td>
                <td className="px-4 py-2.5 text-center">{item.blocking ? <span className="text-xs text-accent-700 font-medium">Blocking</span> : <span className="text-xs text-foreground-400">—</span>}</td>
                <td className="px-4 py-2.5 text-xs text-foreground-500">{item.owner}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}