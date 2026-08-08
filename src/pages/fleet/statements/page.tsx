import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listFleetPortalStatements } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetStatement } from '@/types/fleet';
import { FLEET_STATEMENT_STATUS_LABELS } from '@/types/fleet';
import { formatFleetMinorCurrency } from '@/types/fleet';

export default function FleetPortalStatementsPage() {
  const [statements, setStatements] = useState<FleetStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    try { setLoading(true); setError(''); setStatements(await listFleetPortalStatements()); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <div className="p-4 text-red-600">{error}</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 md:p-6">
      <div>
        <Link to="/fleet" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Dashboard</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Statements</h1>
      </div>

      {!statements.length ? (
        <EmptyState title="No statements" message="Account statements will appear here" />
      ) : (
        <div className="overflow-x-auto bg-background-50 border border-background-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Statement #</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Period</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Closing</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {statements.map(s => (
                <tr key={s.id} className="border-b border-background-100">
                  <td className="px-4 py-3 font-medium text-foreground-900 font-mono">{s.statementNumber}</td>
                  <td className="px-4 py-3 text-foreground-700">{new Date(s.periodStart).toLocaleDateString('en-GB')} — {new Date(s.periodEnd).toLocaleDateString('en-GB')}</td>
                  <td className="px-4 py-3 text-foreground-700">{formatFleetMinorCurrency(s.closingBalanceMinor)}</td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{FLEET_STATEMENT_STATUS_LABELS[s.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}