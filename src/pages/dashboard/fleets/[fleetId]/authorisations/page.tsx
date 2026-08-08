import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listFleetAuthorisations, createFleetAuthorisation, decideFleetAuthorisation } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetAuthorisationRequest } from '@/types/fleet';
import { FLEET_AUTH_REQUEST_STATUS_LABELS, FLEET_AUTH_STATUS_COLORS } from '@/types/fleet';
import { formatFleetMinorCurrency } from '@/types/fleet';

export default function FleetAuthorisationsPage() {
  const { fleetId } = useParams<{ fleetId: string }>();
  const [items, setItems] = useState<FleetAuthorisationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deciding, setDeciding] = useState<string | null>(null);

  useEffect(() => { if (fleetId) load(); }, [fleetId]);

  async function load() {
    try { setLoading(true); setError(''); setItems(await listFleetAuthorisations(fleetId)); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function handleDecide(id: string, decision: string) {
    try { setDeciding(id); await decideFleetAuthorisation({ authRequestId: id, fleetAccountId: fleetId, decision }); await load(); }
    catch (e: any) { setError(e.message); }
    finally { setDeciding(null); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <Link to={`/dashboard/fleets/${fleetId}`} className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Back</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Authorisation Requests</h1>
        <p className="text-sm text-foreground-600">{items.length} request{items.length !== 1 ? 's' : ''}</p>
      </div>

      {!items.length ? (
        <EmptyState title="No authorisation requests" message="Work authorisation requests will appear here" />
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <div key={a.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${FLEET_AUTH_STATUS_COLORS[a.status]}`}>{FLEET_AUTH_REQUEST_STATUS_LABELS[a.status]}</span>
                    {a.poNumber && <span className="text-xs text-foreground-500 font-mono">PO: {a.poNumber}</span>}
                  </div>
                  <p className="font-medium text-foreground-900">{(a as any).vehicle?.registration || a.vehicleId} — {(a as any).quote?.quote_number || (a as any).job?.job_number || ''}</p>
                  <p className="text-sm text-foreground-600">{formatFleetMinorCurrency(a.requestedAmountMinor)} {a.reason && `— ${a.reason.slice(0, 100)}`}</p>
                </div>
                {a.status === 'awaiting_approval' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleDecide(a.id, 'approved')} disabled={deciding === a.id} className="whitespace-nowrap px-3 py-1.5 rounded-md bg-green-100 text-green-800 text-xs font-medium hover:bg-green-200 transition-colors">Approve</button>
                    <button onClick={() => handleDecide(a.id, 'rejected')} disabled={deciding === a.id} className="whitespace-nowrap px-3 py-1.5 rounded-md bg-red-100 text-red-800 text-xs font-medium hover:bg-red-200 transition-colors">Reject</button>
                  </div>
                )}
              </div>
              <p className="text-xs text-foreground-500 mt-2">Requested {new Date(a.requestedAt).toLocaleDateString('en-GB')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}