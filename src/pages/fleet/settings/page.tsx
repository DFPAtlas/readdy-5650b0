import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFleetPortalSettings } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import type { FleetAccount, FleetPortalMembership } from '@/types/fleet';
import { FLEET_ACCOUNT_STATUS_LABELS, FLEET_PORTAL_ROLE_LABELS } from '@/types/fleet';

export default function FleetPortalSettingsPage() {
  const [account, setAccount] = useState<FleetAccount | null>(null);
  const [membership, setMembership] = useState<FleetPortalMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    try { setLoading(true); setError('');
      const data = await getFleetPortalSettings();
      setAccount(data.account); setMembership(data.membership);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <div className="p-4 text-red-600">{error}</div>;

  return (
    <div className="space-y-6 max-w-2xl mx-auto p-4 md:p-6">
      <div>
        <Link to="/fleet" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Dashboard</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Settings</h1>
      </div>

      {account && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-5 space-y-3">
          <h3 className="font-semibold text-foreground-900">Account Details</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-foreground-500">Business Name</span><p className="font-medium text-foreground-900">{account.businessName}</p></div>
            <div><span className="text-foreground-500">Status</span><p className="font-medium text-foreground-900">{FLEET_ACCOUNT_STATUS_LABELS[account.status]}</p></div>
            <div><span className="text-foreground-500">Account Ref</span><p className="font-medium text-foreground-900 font-mono">{account.accountReference}</p></div>
            <div><span className="text-foreground-500">Your Role</span><p className="font-medium text-foreground-900">{FLEET_PORTAL_ROLE_LABELS[membership?.role || 'driver']}</p></div>
            <div><span className="text-foreground-500">Payment Terms</span><p className="font-medium text-foreground-900">{account.paymentTermsDays} days</p></div>
            <div><span className="text-foreground-500">PO Required</span><p className="font-medium text-foreground-900">{account.poRequired ? 'Yes' : 'No'}</p></div>
          </div>
        </div>
      )}

      <nav className="space-y-1">
        <Link to="/fleet/team" className="block px-4 py-3 rounded-md bg-background-50 border border-background-200 text-sm font-medium text-foreground-700 hover:bg-background-100"><i className="ri-group-line mr-2" aria-hidden="true"></i>View Team</Link>
        <Link to="/fleet/invoices" className="block px-4 py-3 rounded-md bg-background-50 border border-background-200 text-sm font-medium text-foreground-700 hover:bg-background-100"><i className="ri-bill-line mr-2" aria-hidden="true"></i>View Invoices</Link>
        <Link to="/fleet/statements" className="block px-4 py-3 rounded-md bg-background-50 border border-background-200 text-sm font-medium text-foreground-700 hover:bg-background-100"><i className="ri-file-list-3-line mr-2" aria-hidden="true"></i>View Statements</Link>
      </nav>
    </div>
  );
}