import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listFleetAccounts } from '@/lib/dataClient';
import { useAuth } from '@/contexts/AuthContext';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetAccount } from '@/types/fleet';
import { FLEET_ACCOUNT_STATUS_LABELS, FLEET_STATUS_COLORS } from '@/types/fleet';

export default function FleetsPage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<FleetAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { loadAccounts(); }, []);

  async function loadAccounts() {
    try {
      setLoading(true); setError('');
      const data = await listFleetAccounts();
      setAccounts(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadAccounts} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet & Trade Accounts</h1>
          <p className="text-sm text-foreground-600 mt-1">Manage business customers with multiple vehicles</p>
        </div>
        <Link to="/dashboard/fleets/new" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium whitespace-nowrap hover:bg-primary-600 transition-colors">
          <i className="ri-add-line" aria-hidden="true"></i> New Fleet Account
        </Link>
      </div>

      {!accounts.length ? (
        <EmptyState title="No fleet accounts" message="Create your first fleet account to start managing business customers" action={{ label: 'Create Fleet Account', to: '/dashboard/fleets/new' }} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((a) => (
            <Link key={a.id} to={`/dashboard/fleets/${a.id}`} className="block p-5 rounded-lg bg-background-50 border border-background-200 hover:border-background-300 transition-colors cursor-pointer group">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-foreground-900 group-hover:text-primary-600 transition-colors">{a.businessName}</h3>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${FLEET_STATUS_COLORS[a.status] || 'bg-background-100 text-foreground-600'}`}>{FLEET_ACCOUNT_STATUS_LABELS[a.status]}</span>
              </div>
              <div className="space-y-1.5 text-sm text-foreground-600">
                {a.accountReference && <p><span className="font-medium text-foreground-700">Ref:</span> {a.accountReference}</p>}
                {a.email && <p className="truncate">{a.email}</p>}
                {a.phone && <p>{a.phone}</p>}
                {a.vehicleCount !== undefined && <p><span className="font-medium">{a.vehicleCount}</span> vehicles</p>}
              </div>
              <div className="mt-4 flex items-center text-xs text-primary-600 font-medium">
                View details <i className="ri-arrow-right-line ml-1" aria-hidden="true"></i>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}