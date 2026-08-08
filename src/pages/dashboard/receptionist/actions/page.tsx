import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listReceptionistEscalations, resolveEscalation } from '@/lib/dataClient';
import type { ReceptionistEscalation } from '@/types';
import { ESCALATION_PRIORITY_LABELS } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function ReceptionistActions() {
  const [escalations, setEscalations] = useState<ReceptionistEscalation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'open' | 'resolved'>('open');
  const [resolving, setResolving] = useState<string | null>(null);
  const [resolveNote, setResolveNote] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await listReceptionistEscalations();
        setEscalations(data);
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleResolve(escalationId: string) {
    if (!resolveNote.trim()) return;
    setResolving(escalationId);
    try {
      await resolveEscalation(escalationId, resolveNote);
      setResolveNote('');
      const data = await listReceptionistEscalations();
      setEscalations(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setResolving(null);
    }
  }

  const filtered = escalations.filter((e) => {
    if (filter === 'open') return e.status === 'open' || e.status === 'assigned';
    if (filter === 'resolved') return e.status === 'resolved' || e.status === 'closed';
    return true;
  });

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Escalations & Actions</h1>
          <p className="text-sm text-foreground-600 mt-1">Review and resolve escalated calls</p>
        </div>
        <Link to="/dashboard/receptionist" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
          <i className="ri-arrow-left-line mr-1"></i>Dashboard
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'open', 'resolved'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors whitespace-nowrap ${filter === f ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{f}</button>
        ))}
      </div>

      {/* Escalations */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-background-50 border border-background-200 rounded-xl p-8 text-center">
            <i className="ri-check-double-line text-3xl text-foreground-300 mb-3 block"></i>
            <p className="text-foreground-500 text-sm">No {filter === 'open' ? 'open' : filter === 'resolved' ? 'resolved' : ''} escalations</p>
          </div>
        ) : (
          filtered.map((esc) => (
            <div key={esc.id} className="bg-background-50 border border-background-200 rounded-xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${esc.priority === 'urgent' ? 'bg-red-50' : esc.priority === 'high' ? 'bg-amber-50' : 'bg-secondary-50'}`}>
                    <i className={`${esc.priority === 'urgent' ? 'ri-alert-fill text-red-600' : esc.priority === 'high' ? 'ri-error-warning-line text-amber-600' : 'ri-information-line text-secondary-600'} text-lg`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${esc.priority === 'urgent' ? 'bg-red-50 text-red-700' : esc.priority === 'high' ? 'bg-amber-50 text-amber-700' : 'bg-secondary-50 text-secondary-700'}`}>
                        {ESCALATION_PRIORITY_LABELS[esc.priority]}
                      </span>
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600 capitalize">{esc.status}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground-900">{esc.reason}</p>
                    {esc.callerNumber && <p className="text-xs text-foreground-500 mt-1">Caller: {esc.callerNumber}</p>}
                    {esc.callSummary && <p className="text-xs text-foreground-500 mt-1 line-clamp-2">{esc.callSummary}</p>}
                    {esc.resolutionNote && <p className="text-xs text-green-700 mt-2 bg-green-50 rounded px-3 py-1.5">Resolution: {esc.resolutionNote}</p>}
                  </div>
                </div>
                {(esc.status === 'open' || esc.status === 'assigned') && (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <input
                      type="text"
                      value={resolving === esc.id ? resolveNote : ''}
                      onChange={(e) => { setResolveNote(e.target.value); setResolving(esc.id); }}
                      placeholder="Resolution note..."
                      className="px-3 py-1.5 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 w-40"
                    />
                    <button
                      onClick={() => handleResolve(esc.id)}
                      disabled={resolving !== esc.id || !resolveNote.trim()}
                      className="px-3 py-1.5 text-sm font-medium rounded-md bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap"
                    >
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}