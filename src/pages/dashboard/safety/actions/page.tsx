import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listSafetyActions, createSafetyAction, updateSafetyAction } from '@/lib/dataClient';
import { SAFETY_ACTION_STATUS_LABELS, SAFETY_ACTION_PRIORITY_LABELS } from '@/types/safety';
import { MOCK_SAFETY_ACTIONS } from '@/mocks/safetyData';
import type { SafetyAction } from '@/types/safety';

export default function SafetyActionsPage() {
  const [actions, setActions] = useState<SafetyAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium' as string, sourceType: 'other' as string });
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    listSafetyActions()
      .then(d => setActions(d?.length ? d : MOCK_SAFETY_ACTIONS))
      .catch(() => setActions(MOCK_SAFETY_ACTIONS))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setCreating(true);
    try {
      const a = await createSafetyAction({ ...form });
      setActions(prev => [a, ...prev]);
      setShowCreate(false);
      setForm({ title: '', description: '', priority: 'medium', sourceType: 'other' });
    } catch (err: any) { setError(err.message); }
    finally { setCreating(false); }
  }

  async function handleComplete(actionId: string) {
    try { await updateSafetyAction(actionId, { status: 'completed' }); setActions(prev => prev.map(a => a.id === actionId ? { ...a, status: 'completed', completedAt: new Date().toISOString() } : a)); } catch (err: any) { setError(err.message); }
  }

  const priorityColor = (p: string) => p === 'urgent' ? 'bg-red-100 text-red-700 border-red-200' : p === 'high' ? 'bg-orange-100 text-orange-700 border-orange-200' : p === 'medium' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-green-100 text-green-700 border-green-200';

  const filtered = filter === 'all' ? actions : actions.filter(a => {
    if (filter === 'open') return ['open', 'assigned', 'in_progress', 'blocked'].includes(a.status);
    if (filter === 'awaiting_verification') return a.status === 'awaiting_verification';
    if (filter === 'completed') return a.status === 'completed';
    if (filter === 'urgent') return ['urgent', 'high'].includes(a.priority) && a.status !== 'completed';
    return true;
  });

  const openCount = actions.filter(a => !['completed', 'cancelled'].includes(a.status)).length;
  const overdueCount = actions.filter(a => a.dueAt && new Date(a.dueAt) < new Date() && !['completed', 'cancelled'].includes(a.status)).length;

  if (loading) return <PageLoading />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Corrective Actions</h1>
          <p className="text-sm text-foreground-500 mt-1">{openCount} open actions, {overdueCount} overdue</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
          <i className="ri-add-line mr-1"></i>New Action
        </button>
      </div>

      {overdueCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
          <i className="ri-error-warning-line mr-1"></i>
          <strong>{overdueCount} corrective action{overdueCount > 1 ? 's' : ''} overdue.</strong> Overdue actions appear on the safety dashboard and should be addressed promptly.
        </div>
      )}

      <div className="flex items-center gap-1 bg-background-100 rounded-full p-1 w-fit flex-wrap">
        {[
          { key: 'all', label: 'All' },
          { key: 'open', label: 'Open' },
          { key: 'urgent', label: 'Urgent / High' },
          { key: 'awaiting_verification', label: 'Awaiting Verification' },
          { key: 'completed', label: 'Completed' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${filter === f.key ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {showCreate && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <form onSubmit={handleCreate} className="space-y-3">
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Action title *" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" required />
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Description" rows={2} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                {Object.entries(SAFETY_ACTION_PRIORITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={form.sourceType} onChange={e => setForm(p => ({ ...p, sourceType: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                <option value="risk_assessment">Risk Assessment</option><option value="coshh">COSHH</option><option value="equipment_defect">Equipment Defect</option><option value="inspection">Inspection</option><option value="incident">Incident</option><option value="fire_check">Fire Check</option><option value="daily_check">Daily Check</option><option value="training_gap">Training Gap</option><option value="other">Other</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={creating} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{creating ? 'Creating...' : 'Create'}</button>
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-2">
        {filtered.map(a => {
          const isOverdue = a.dueAt && new Date(a.dueAt) < new Date() && !['completed', 'cancelled'].includes(a.status);
          return (
            <div key={a.id} className={`bg-background-50 border rounded-lg p-4 flex items-start justify-between ${a.priority === 'urgent' ? 'border-red-200 bg-red-50/30' : a.priority === 'high' ? 'border-orange-200 bg-orange-50/20' : isOverdue ? 'border-red-200 bg-red-50/20' : 'border-background-200'}`}>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium text-foreground-900">{a.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityColor(a.priority)}`}>{SAFETY_ACTION_PRIORITY_LABELS[a.priority]}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${a.status === 'completed' ? 'bg-green-100 text-green-700' : a.status === 'awaiting_verification' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}`}>{SAFETY_ACTION_STATUS_LABELS[a.status]}</span>
                  {isOverdue && <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">Overdue</span>}
                </div>
                {a.description && <p className="text-sm text-foreground-500 mt-1">{a.description}</p>}
                <div className="flex items-center gap-3 mt-2 text-xs text-foreground-400 flex-wrap">
                  {a.assignedToName && <span><i className="ri-user-line mr-0.5"></i>{a.assignedToName}</span>}
                  {a.dueAt && <span className={isOverdue ? 'text-red-600 font-medium' : ''}><i className="ri-calendar-line mr-0.5"></i>Due: {new Date(a.dueAt).toLocaleDateString('en-GB')}</span>}
                  <span className="bg-background-100 px-1.5 py-0.5 rounded text-foreground-500">{a.sourceType.replace(/_/g, ' ')}</span>
                  {a.completedAt && <span className="text-green-600"><i className="ri-check-line mr-0.5"></i>Completed: {new Date(a.completedAt).toLocaleDateString('en-GB')}</span>}
                </div>
              </div>
              {!['completed', 'cancelled'].includes(a.status) && (
                <button onClick={() => handleComplete(a.id)} className="ml-3 px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium hover:bg-green-700 whitespace-nowrap flex-shrink-0">
                  <i className="ri-check-line mr-1"></i>Complete
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}