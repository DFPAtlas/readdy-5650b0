import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listFleetStatements, generateFleetStatement } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetStatement } from '@/types/fleet';
import { FLEET_STATEMENT_STATUS_LABELS } from '@/types/fleet';
import { formatFleetMinorCurrency } from '@/types/fleet';

export default function FleetStatementsPage() {
  const { fleetId } = useParams<{ fleetId: string }>();
  const [statements, setStatements] = useState<FleetStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');

  useEffect(() => { if (fleetId) load(); }, [fleetId]);

  async function load() {
    try { setLoading(true); setError(''); setStatements(await listFleetStatements(fleetId!)); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function handleGenerate() {
    if (!periodStart || !periodEnd || !fleetId) return;
    try { setGenerating(true); await generateFleetStatement({ fleetAccountId: fleetId, periodStart, periodEnd }); setPeriodStart(''); setPeriodEnd(''); await load(); }
    catch (e: any) { setError(e.message); }
    finally { setGenerating(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link to={`/dashboard/fleets/${fleetId}`} className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Back</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Statements</h1>
        </div>
      </div>

      <div className="p-5 rounded-lg bg-background-50 border border-background-200 space-y-4">
        <h3 className="font-semibold text-foreground-900">Generate Statement</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className="block text-sm font-medium text-foreground-700 mb-1">Period Start</label><input type="date" value={periodStart} onChange={e => setPeriodStart(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" /></div>
          <div><label className="block text-sm font-medium text-foreground-700 mb-1">Period End</label><input type="date" value={periodEnd} onChange={e => setPeriodEnd(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" /></div>
          <div className="flex items-end"><button onClick={handleGenerate} disabled={!periodStart || !periodEnd || generating} className="whitespace-nowrap px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 w-full">{generating ? 'Generating...' : 'Generate'}</button></div>
        </div>
      </div>

      {!statements.length ? (
        <EmptyState title="No statements" message="Generate a statement for this fleet account" />
      ) : (
        <div className="overflow-x-auto bg-background-50 border border-background-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Statement #</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Period</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Opening</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Closing</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {statements.map((s) => (
                <tr key={s.id} className="border-b border-background-100 hover:bg-background-100/50">
                  <td className="px-4 py-3 font-medium text-foreground-900 font-mono">{s.statementNumber}</td>
                  <td className="px-4 py-3 text-foreground-700">{new Date(s.periodStart).toLocaleDateString('en-GB')} — {new Date(s.periodEnd).toLocaleDateString('en-GB')}</td>
                  <td className="px-4 py-3 text-foreground-700">{formatFleetMinorCurrency(s.openingBalanceMinor)}</td>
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