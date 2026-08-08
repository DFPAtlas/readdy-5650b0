import { useState, useEffect, useCallback } from 'react';
import { listSavedReports, deleteSavedReport, saveReport } from '@/lib/dataClient';
import type { SavedReport } from '@/types/reports';
import { REPORT_TYPE_LABELS, DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function SavedReportsPage() {
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSave, setShowSave] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveType, setSaveType] = useState('financial');
  const [savePreset, setSavePreset] = useState('this_month');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setReports(await listSavedReports()); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id: string) {
    try { await deleteSavedReport(id); setReports(r => r.filter(x => x.id !== id)); } catch (e: any) { setError(e.message); }
  }

  async function handleSave() {
    if (!saveName.trim()) return;
    setSaving(true); setError(null);
    try {
      await saveReport({ name: saveName.trim(), reportType: saveType, filterConfiguration: { datePreset: savePreset }, isShared: false });
      setShowSave(false); setSaveName(''); await load();
    } catch (e: any) { setError(e.message); } finally { setSaving(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Saved Reports</h1>
          <p className="mt-1 text-sm text-foreground-500">Your bookmarked report configurations</p>
        </div>
        <button onClick={() => setShowSave(true)} className="flex items-center gap-2 px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium whitespace-nowrap hover:bg-primary-600 transition-colors">
          <i className="ri-add-line"></i> Save Current
        </button>
      </div>

      {reports.length === 0 ? (
        <div className="p-12 bg-background-50 border border-background-200/70 rounded-lg text-center">
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-secondary-50 text-secondary-600 mx-auto mb-4">
            <i className="ri-bookmark-line text-2xl"></i>
          </div>
          <h2 className="text-lg font-semibold text-foreground-800 font-heading">No saved reports</h2>
          <p className="mt-1 text-sm text-foreground-500 max-w-sm mx-auto">
            Save a report configuration from any report page to quickly access it here later.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map(r => (
            <div key={r.id} className="flex items-center gap-4 p-4 bg-background-50 border border-background-200/70 rounded-lg">
              <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-accent-100 text-accent-700 flex-shrink-0">
                <i className="ri-bookmark-fill text-lg"></i>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground-900">{r.name}</p>
                <p className="text-xs text-foreground-500">
                  {REPORT_TYPE_LABELS[r.reportType]} · {DATE_PRESET_LABELS[r.filterConfiguration?.datePreset || 'this_month']}
                  {r.isShared && ' · Shared'}
                </p>
              </div>
              <a href={`/dashboard/reports/${r.reportType}`} className="text-sm font-medium text-primary-600 hover:text-primary-700 whitespace-nowrap">Open</a>
              <button onClick={() => handleDelete(r.id)} className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
                <i className="ri-delete-bin-line"></i>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Save modal */}
      {showSave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowSave(false)} />
          <div className="relative bg-background-50 rounded-xl border border-background-200 p-6 w-full max-w-md mx-4 shadow-lg">
            <h3 className="text-lg font-semibold text-foreground-900 font-heading mb-4">Save Report Configuration</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Name</label>
                <input value={saveName} onChange={e => setSaveName(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-800 focus:outline-none focus:ring-2 focus:ring-primary-400" placeholder="My report" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Report Type</label>
                <select value={saveType} onChange={e => setSaveType(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-800 focus:outline-none focus:ring-2 focus:ring-primary-400">
                  {Object.entries(REPORT_TYPE_LABELS).filter(([k]) => k !== 'exports').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-600 mb-1">Date Preset</label>
                <select value={savePreset} onChange={e => setSavePreset(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-800 focus:outline-none focus:ring-2 focus:ring-primary-400">
                  {Object.entries(DATE_PRESET_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowSave(false)} className="px-4 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving || !saveName.trim()} className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}