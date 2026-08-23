import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listMaintenanceWindows, createMaintenanceWindow, updateMaintenanceWindow } from '@/lib/dataClient';
import { mockMaintenanceWindows } from '@/mocks/operationsData';
import type { MaintenanceWindow } from '@/types/operations';
import { MAINTENANCE_STATUS_LABELS, MAINTENANCE_IMPACT_LABELS } from '@/types/operations';

export default function OperationsMaintenancePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [windows, setWindows] = useState<MaintenanceWindow[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newInternalDesc, setNewInternalDesc] = useState('');
  const [newPublicDesc, setNewPublicDesc] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [newImpact, setNewImpact] = useState('none');
  const [newPublic, setNewPublic] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try { setLoading(true); setError(null); const data = await listMaintenanceWindows(); setWindows(data && data.length > 0 ? data : mockMaintenanceWindows); }
    catch (e: any) { setWindows(mockMaintenanceWindows); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!newTitle || !newStart || !newEnd) return;
    setSubmitLoading(true);
    try {
      await createMaintenanceWindow({
        title: newTitle, internalDescription: newInternalDesc, publicDescription: newPublicDesc || null,
        scheduledStartAt: new Date(newStart).toISOString(), scheduledEndAt: new Date(newEnd).toISOString(),
        expectedImpact: newImpact, publicVisible: newPublic,
      });
      setShowCreate(false); setNewTitle(''); setNewInternalDesc(''); setNewPublicDesc(''); setNewStart(''); setNewEnd('');
      await loadData();
    } catch (e: any) { /* fallback */ }
    finally { setSubmitLoading(false); }
  }

  async function handleUpdateStatus(mwId: string, status: string) {
    try { await updateMaintenanceWindow(mwId, { status }); await loadData(); } catch (e: any) { /* fallback */ }
  }

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <Link to="/admin/operations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Operations
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">Maintenance Windows</h1>
            <p className="text-sm text-foreground-600 mt-1">Schedule, approve, start and complete planned maintenance.</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 rounded-md bg-foreground-950 text-background-50 text-sm font-medium hover:bg-foreground-800 transition-colors whitespace-nowrap cursor-pointer">
            <i className="ri-add-line"></i> Schedule Maintenance
          </button>
        </div>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="mb-6 rounded-lg border-2 border-primary-200 bg-primary-50 p-5">
          <h2 className="font-semibold text-foreground-950 mb-4">Schedule New Maintenance</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-xs text-foreground-500 mb-1">Title *</label><input value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 focus:outline-none focus:border-background-300" /></div>
            <div>
              <label className="block text-xs text-foreground-500 mb-1">Expected Impact</label>
              <select value={newImpact} onChange={e => setNewImpact(e.target.value)} className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 focus:outline-none focus:border-background-300">
                {Object.entries(MAINTENANCE_IMPACT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div><label className="block text-xs text-foreground-500 mb-1">Start *</label><input type="datetime-local" value={newStart} onChange={e => setNewStart(e.target.value)} className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 focus:outline-none focus:border-background-300" /></div>
            <div><label className="block text-xs text-foreground-500 mb-1">End *</label><input type="datetime-local" value={newEnd} onChange={e => setNewEnd(e.target.value)} className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 focus:outline-none focus:border-background-300" /></div>
          </div>
          <div className="mt-3"><label className="block text-xs text-foreground-500 mb-1">Internal Description</label><textarea value={newInternalDesc} onChange={e => setNewInternalDesc(e.target.value)} rows={2} maxLength={1000} className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:border-background-300 resize-none" /></div>
          <div className="mt-3"><label className="block text-xs text-foreground-500 mb-1">Public Description</label><textarea value={newPublicDesc} onChange={e => setNewPublicDesc(e.target.value)} rows={2} maxLength={500} className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:border-background-300 resize-none" /></div>
          <div className="mt-3 flex items-center gap-2">
            <input type="checkbox" id="public-visible" checked={newPublic} onChange={e => setNewPublic(e.target.checked)} className="rounded" />
            <label htmlFor="public-visible" className="text-sm text-foreground-700">Show on public status page</label>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={handleCreate} disabled={submitLoading || !newTitle || !newStart || !newEnd} className="px-4 py-2 rounded-md bg-foreground-950 text-background-50 text-sm font-medium hover:bg-foreground-800 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer">
              {submitLoading ? 'Scheduling...' : 'Schedule'}
            </button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-md bg-background-100 text-foreground-700 text-sm font-medium hover:bg-background-200 transition-colors whitespace-nowrap cursor-pointer">Cancel</button>
          </div>
        </div>
      )}

      {/* Windows list */}
      {windows.length === 0 ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <p className="text-sm text-foreground-500">No maintenance windows scheduled.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {windows.map(mw => (
            <div key={mw.id} className={`rounded-lg border ${mw.status === 'in_progress' ? 'border-secondary-300 bg-secondary-50/30' : 'border-background-200 bg-background-50'} p-5`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${mw.status === 'scheduled' ? 'bg-secondary-100 text-secondary-700' : mw.status === 'in_progress' ? 'bg-secondary-200 text-secondary-800' : mw.status === 'completed' ? 'bg-primary-100 text-primary-700' : 'bg-background-200 text-foreground-600'}`}>
                      {MAINTENANCE_STATUS_LABELS[mw.status]}
                    </span>
                    {mw.publicVisible && <span className="px-1.5 py-0.5 text-[10px] rounded bg-secondary-100 text-secondary-700">Public</span>}
                  </div>
                  <p className="text-base font-semibold text-foreground-950">{mw.title}</p>
                  <p className="text-sm text-foreground-600 mt-1">{new Date(mw.scheduledStartAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} — {new Date(mw.scheduledEndAt).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                  <p className="text-xs text-foreground-500 mt-1">Impact: {MAINTENANCE_IMPACT_LABELS[mw.expectedImpact]}</p>
                  {mw.internalDescription && <p className="text-sm text-foreground-700 mt-2 bg-background-100 p-2 rounded">{mw.internalDescription}</p>}
                </div>
                <div className="flex-shrink-0 flex gap-2">
                  {mw.status === 'scheduled' && (
                    <button onClick={() => handleUpdateStatus(mw.id, 'in_progress')} className="px-3 py-1.5 rounded-md bg-secondary-100 text-secondary-700 text-xs font-medium hover:bg-secondary-200 transition-colors whitespace-nowrap cursor-pointer">Start</button>
                  )}
                  {mw.status === 'in_progress' && (
                    <button onClick={() => handleUpdateStatus(mw.id, 'completed')} className="px-3 py-1.5 rounded-md bg-primary-100 text-primary-700 text-xs font-medium hover:bg-primary-200 transition-colors whitespace-nowrap cursor-pointer">Complete</button>
                  )}
                  {mw.status === 'scheduled' && (
                    <button onClick={() => handleUpdateStatus(mw.id, 'cancelled')} className="px-3 py-1.5 rounded-md bg-accent-50 text-accent-600 text-xs font-medium hover:bg-accent-100 transition-colors whitespace-nowrap cursor-pointer">Cancel</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}