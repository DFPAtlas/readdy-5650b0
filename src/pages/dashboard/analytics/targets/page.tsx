import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listAnalyticsTargets, createAnalyticsTarget, deleteAnalyticsTarget, getTargetProgress } from '@/lib/dataClient';
import type { AnalyticsTarget, TargetWithProgress, TargetPeriodType } from '@/types/analytics';
import { TARGET_METRIC_LABELS, TARGET_PERIOD_LABELS } from '@/types/analytics';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

const METRIC_KEYS = Object.keys(TARGET_METRIC_LABELS);

export default function AnalyticsTargets() {
  const { user } = useAuth();
  const [targets, setTargets] = useState<AnalyticsTarget[]>([]);
  const [progress, setProgress] = useState<TargetWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ targetName: '', metricKey: 'net_revenue', targetValue: 0, periodType: 'monthly' as TargetPeriodType, periodStart: '', periodEnd: '' });
  const [saving, setSaving] = useState(false);

  const canManage = user?.role && ['owner', 'manager'].includes(user.role);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [tData, pData] = await Promise.all([listAnalyticsTargets(), getTargetProgress()]);
      setTargets(tData);
      setProgress(pData);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!canManage) return;
    setSaving(true);
    try {
      await createAnalyticsTarget({
        targetName: form.targetName, metricKey: form.metricKey,
        targetValue: form.targetValue, periodType: form.periodType,
        periodStart: form.periodStart, periodEnd: form.periodEnd,
      });
      setShowAdd(false);
      setForm({ targetName: '', metricKey: 'net_revenue', targetValue: 0, periodType: 'monthly', periodStart: '', periodEnd: '' });
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!canManage) return;
    try { await deleteAnalyticsTarget(id); await load(); }
    catch (e: any) { setError(e.message); }
  };

  const formatValue = (metricKey: string, val: number): string => {
    if (['net_revenue', 'gross_revenue', 'payments_collected', 'average_invoice'].includes(metricKey)) return fmtMinor(val);
    if (['quote_conversion', 'gross_margin', 'customer_retention', 'workshop_utilisation'].includes(metricKey)) return `${val}%`;
    return String(val);
  };

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Targets</h1>
          <p className="mt-1 text-sm text-foreground-500">Track progress against your KPIs</p>
        </div>
        <div className="flex items-center gap-2">
          {canManage && (
            <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium whitespace-nowrap hover:bg-primary-600 transition-colors">
              <i className="ri-add-line"></i> New Target
            </button>
          )}
          <Link to="/dashboard/analytics" className="text-sm text-foreground-400 hover:text-foreground-600 ml-2"><i className="ri-arrow-left-line"></i> Overview</Link>
        </div>
      </div>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 w-full max-w-md mx-4 shadow-lg">
            <h3 className="text-lg font-semibold text-foreground-900 mb-4">New Target</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-foreground-500 mb-1">Metric</label>
                <select value={form.metricKey} onChange={e => setForm(f => ({ ...f, metricKey: e.target.value }))} className="w-full border border-background-200 rounded-md px-3 py-2 text-sm text-foreground-900 bg-background-50">
                  {METRIC_KEYS.map(k => <option key={k} value={k}>{TARGET_METRIC_LABELS[k]}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-foreground-500 mb-1">Target Value</label>
                <input type="number" value={form.targetValue} onChange={e => setForm(f => ({ ...f, targetValue: Number(e.target.value) }))} className="w-full border border-background-200 rounded-md px-3 py-2 text-sm text-foreground-900" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Period</label>
                  <select value={form.periodType} onChange={e => setForm(f => ({ ...f, periodType: e.target.value as TargetPeriodType }))} className="w-full border border-background-200 rounded-md px-3 py-2 text-sm text-foreground-900 bg-background-50">
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Name</label>
                  <input value={form.targetName} onChange={e => setForm(f => ({ ...f, targetName: e.target.value }))} className="w-full border border-background-200 rounded-md px-3 py-2 text-sm text-foreground-900" placeholder="e.g. Q3 Revenue" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">Start</label>
                  <input type="date" value={form.periodStart} onChange={e => setForm(f => ({ ...f, periodStart: e.target.value }))} className="w-full border border-background-200 rounded-md px-3 py-2 text-sm text-foreground-900" />
                </div>
                <div>
                  <label className="block text-xs text-foreground-500 mb-1">End</label>
                  <input type="date" value={form.periodEnd} onChange={e => setForm(f => ({ ...f, periodEnd: e.target.value }))} className="w-full border border-background-200 rounded-md px-3 py-2 text-sm text-foreground-900" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Cancel</button>
              <button onClick={handleAdd} disabled={saving || !form.targetName || !form.periodStart} className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50">{saving ? 'Saving...' : 'Create Target'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Progress bars */}
      {progress.length > 0 && (
        <div className="space-y-4 mb-8">
          <h3 className="text-sm font-semibold text-foreground-800">Current Progress</h3>
          {progress.map(p => (
            <div key={p.id} className="bg-background-50 border border-background-200/70 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm font-medium text-foreground-800">{p.target_name || TARGET_METRIC_LABELS[p.metric_key]}</p>
                  <p className="text-xs text-foreground-400">{TARGET_PERIOD_LABELS[p.period_type]} · {p.period_start?.slice(0,10)} – {p.period_end?.slice(0,10)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground-950">{formatValue(p.metric_key, p.currentValue)} / {formatValue(p.metric_key, p.target_value)}</p>
                  <p className="text-xs text-foreground-500">{p.percentComplete}% complete</p>
                </div>
              </div>
              <div className="w-full h-2 bg-background-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${p.percentComplete >= 100 ? 'bg-green-500' : p.percentComplete >= 50 ? 'bg-amber-500' : 'bg-primary-500'}`} style={{ width: `${p.percentComplete}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All targets */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200">
          <h3 className="text-sm font-semibold text-foreground-800">All Targets</h3>
        </div>
        {targets.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-foreground-500">No targets set. Create your first target to track progress against KPIs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Metric</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600">Target</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Period</th>
                {canManage && <th className="text-right px-4 py-3 font-medium text-foreground-600">Actions</th>}
              </tr></thead>
              <tbody>
                {targets.map((t, i) => (
                  <tr key={t.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3 font-medium text-foreground-800">{t.target_name || '—'}</td>
                    <td className="px-4 py-3 text-foreground-600">{TARGET_METRIC_LABELS[t.metric_key] || t.metric_key}</td>
                    <td className="px-4 py-3 text-right font-medium text-foreground-800">{formatValue(t.metric_key, t.target_value)}</td>
                    <td className="px-4 py-3 text-foreground-600">{TARGET_PERIOD_LABELS[t.period_type]} · {t.period_start?.slice(0,10)} – {t.period_end?.slice(0,10)}</td>
                    {canManage && (
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleDelete(t.id)} className="text-xs text-red-600 hover:text-red-700 font-medium">Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}