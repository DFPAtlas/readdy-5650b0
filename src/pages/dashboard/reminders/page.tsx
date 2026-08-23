import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listReminderCyclesExtended, createDueItem } from '@/lib/dataClientReminders';
import { sendReminderNow, pauseVehicleReminders, runReminders } from '@/lib/dataClient';
import type { VehicleReminderCycleExtended, DueItemType, DueSource, DuePriority } from '@/types/reminders';
import { DUE_ITEM_TYPE_LABELS, DUE_SOURCE_LABELS, DUE_CONFIDENCE_LABELS, DUE_PRIORITY_LABELS } from '@/types/reminders';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import StatusBadge from '@/components/feature/StatusBadge';
import Modal from '@/components/feature/Modal';

export default function RemindersDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cycles, setCycles] = useState<VehicleReminderCycleExtended[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [runningReminders, setRunningReminders] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({ vehicleId: '', reminderType: 'mot' as DueItemType, targetDate: '', customerDescription: '', internalNotes: '', priority: 'normal' as DuePriority, dueSource: 'manual' as DueSource });

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() {
    setLoading(true); setError(null);
    try { setCycles(await listReminderCyclesExtended(garageId)); } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }

  const filtered = cycles.filter(c => {
    if (activeFilter === 'due_soon') return c.targetDate && new Date(c.targetDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && c.status === 'pending';
    if (activeFilter === 'overdue') return c.targetDate && new Date(c.targetDate) < new Date() && c.status === 'pending';
    if (activeFilter === 'conflict') return c.confidence === 'conflict';
    if (activeFilter !== 'all') return c.status === activeFilter || c.reminderType === activeFilter;
    if (searchQuery) return (c.customerDescription || '').toLowerCase().includes(searchQuery.toLowerCase()) || (c.internalNotes || '').toLowerCase().includes(searchQuery.toLowerCase()) || (c.vehicleRegistration || '').toLowerCase().includes(searchQuery.toLowerCase());
    return true;
  });

  const stats = {
    dueSoon: cycles.filter(c => c.targetDate && new Date(c.targetDate) <= new Date(Date.now() + 7*24*60*60*1000) && c.status === 'pending').length,
    due30: cycles.filter(c => c.targetDate && new Date(c.targetDate) <= new Date(Date.now() + 30*24*60*60*1000) && c.status === 'pending').length,
    overdue: cycles.filter(c => c.targetDate && new Date(c.targetDate) < new Date() && c.status === 'pending').length,
    conflicts: cycles.filter(c => c.confidence === 'conflict').length,
    suppressed: cycles.filter(c => c.status === 'suppressed').length,
    pending: cycles.filter(c => c.status === 'pending').length,
    completed: cycles.filter(c => c.status === 'completed').length,
  };

  async function handleRunReminders() { setRunningReminders(true); try { await runReminders(garageId); await loadData(); } catch (err: any) { setError(err.message); } finally { setRunningReminders(false); } }
  async function handleSendNow(vehicleId: string, type: string) { try { await sendReminderNow(garageId, vehicleId, type); await loadData(); } catch (err: any) { setError(err.message); } }
  async function handlePause(vehicleId: string) { try { await pauseVehicleReminders(garageId, vehicleId, new Date(Date.now() + 30*24*60*60*1000).toISOString()); await loadData(); } catch (err: any) { setError(err.message); } }
  async function handleCreateDue() { try { await createDueItem(garageId, form); setShowCreate(false); setForm({ vehicleId: '', reminderType: 'mot', targetDate: '', customerDescription: '', internalNotes: '', priority: 'normal', dueSource: 'manual' }); await loadData(); } catch (err: any) { setError(err.message); } }

  const filterPills = [
    { id: 'all', label: 'All' }, { id: 'due_soon', label: 'Due ≤7 days' }, { id: 'overdue', label: 'Overdue' },
    { id: 'conflict', label: 'Conflicts' }, { id: 'mot', label: 'MOT' }, { id: 'service', label: 'Service' },
    { id: 'pending', label: 'Pending' }, { id: 'completed', label: 'Completed' }, { id: 'suppressed', label: 'Suppressed' },
  ];

  if (loading) return <PageLoading />;
  if (error) return <PageError message={error} onRetry={loadData} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Reminders</h1>
          <p className="text-sm text-foreground-500 mt-0.5">MOT, service, and customer reminder management</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/reminders/rules" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap"><i className="ri-settings-3-line" aria-hidden="true"></i> Rules</Link>
          <Link to="/dashboard/reminders/templates" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap"><i className="ri-file-text-line" aria-hidden="true"></i> Templates</Link>
          <Link to="/dashboard/reminders/campaigns" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap"><i className="ri-megaphone-line" aria-hidden="true"></i> Campaigns</Link>
          <Button variant="primary" size="sm" onClick={() => setShowCreate(true)}><i className="ri-add-line mr-1" aria-hidden="true"></i> Add Due Item</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-7 gap-3 mb-6">
        <StatCard label="Due ≤7 days" value={stats.dueSoon} variant="warning" />
        <StatCard label="Due ≤30 days" value={stats.due30} variant="neutral" />
        <StatCard label="Overdue" value={stats.overdue} variant="negative" />
        <StatCard label="Conflicts" value={stats.conflicts} variant="warning" />
        <StatCard label="Pending" value={stats.pending} variant="neutral" />
        <StatCard label="Completed" value={stats.completed} variant="positive" />
        <StatCard label="Suppressed" value={stats.suppressed} variant="neutral" />
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {filterPills.map(p => (
            <button key={p.id} onClick={() => setActiveFilter(p.id)} className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${activeFilter===p.id?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{p.label}</button>
          ))}
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search..." className="text-sm" />
          <Button variant="secondary" size="sm" onClick={handleRunReminders} loading={runningReminders}><i className="ri-play-line mr-1" aria-hidden="true"></i> Run Now</Button>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <p className="text-sm text-foreground-500">No reminders match the current filters.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-background-200 bg-background-100">
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Vehicle</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Type</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Due Date</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Source</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Priority</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Status</th>
                <th className="text-right px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Actions</th>
              </tr></thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="border-b border-background-100 hover:bg-background-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-foreground-900 font-medium">{c.vehicleRegistration || 'N/A'} — {[c.vehicleMake, c.vehicleModel].filter(Boolean).join(' ') || 'Vehicle'}</td>
                    <td className="px-4 py-3"><span className="text-xs font-semibold uppercase text-foreground-600">{DUE_ITEM_TYPE_LABELS[c.reminderType as DueItemType] || c.reminderType}</span></td>
                    <td className="px-4 py-3 text-sm text-foreground-700">{c.targetDate ? new Date(c.targetDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</td>
                    <td className="px-4 py-3"><span className="text-xs text-foreground-500">{DUE_SOURCE_LABELS[c.dueSource as DueSource] || c.dueSource}</span></td>
                    <td className="px-4 py-3"><span className={`text-xs font-semibold ${c.priority==='urgent'?'text-red-600':c.priority==='high'?'text-accent-600':'text-foreground-500'}`}>{DUE_PRIORITY_LABELS[c.priority as DuePriority] || c.priority}</span></td>
                    <td className="px-4 py-3"><StatusBadge label={c.status} variant={c.status==='pending'?'warning':c.status==='completed'?'positive':c.status==='conflict'?'negative':'neutral'} /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {c.status === 'pending' && (
                          <>
                            <button onClick={() => handleSendNow(c.vehicleId, c.reminderType)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-primary-50 transition-colors" title="Send now"><i className="ri-send-plane-line text-sm text-primary-600"></i></button>
                            <button onClick={() => handlePause(c.vehicleId)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-accent-50 transition-colors" title="Pause"><i className="ri-pause-circle-line text-sm text-accent-600"></i></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Due Item Modal */}
      {showCreate && (
        <Modal title="Add Due Item" onClose={() => setShowCreate(false)}>
          <div className="space-y-4">
            <Input label="Vehicle ID" value={form.vehicleId} onChange={e => setForm({...form, vehicleId: e.target.value})} required />
            <Select label="Reminder Type" value={form.reminderType} onChange={e => setForm({...form, reminderType: e.target.value as DueItemType})}>
              {Object.entries(DUE_ITEM_TYPE_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Input label="Target Date" type="date" value={form.targetDate} onChange={e => setForm({...form, targetDate: e.target.value})} />
            <Select label="Priority" value={form.priority} onChange={e => setForm({...form, priority: e.target.value as DuePriority})}>
              {Object.entries(DUE_PRIORITY_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Select label="Source" value={form.dueSource} onChange={e => setForm({...form, dueSource: e.target.value as DueSource})}>
              {Object.entries(DUE_SOURCE_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Input label="Customer Description" value={form.customerDescription} onChange={e => setForm({...form, customerDescription: e.target.value})} placeholder="e.g. MOT is due" />
            <Input label="Internal Notes" value={form.internalNotes} onChange={e => setForm({...form, internalNotes: e.target.value})} placeholder="Staff-only notes" />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleCreateDue}>Add Due Item</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function PageLoading() {
  return (
    <div>
      <h1 className="text-xl font-bold text-foreground-950 mb-6">Reminders</h1>
      <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
        <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-sm text-foreground-500">Loading reminders...</p>
      </div>
    </div>
  );
}

function PageError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div>
      <h1 className="text-xl font-bold text-foreground-950 mb-6">Reminders</h1>
      <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
        <p className="text-sm text-red-700 mb-3">{message}</p>
        <Button variant="secondary" onClick={onRetry}>Retry</Button>
      </div>
    </div>
  );
}

function StatCard({ label, value, variant }: { label: string; value: number; variant: 'positive'|'warning'|'negative'|'neutral' }) {
  const colors = { positive: 'bg-green-50', warning: 'bg-accent-50', negative: 'bg-red-50', neutral: 'bg-background-100' };
  const textColors = { positive: 'text-green-700', warning: 'text-accent-700', negative: 'text-red-700', neutral: 'text-foreground-700' };
  return (
    <div className={`rounded-lg p-4 ${colors[variant]}`}>
      <p className={`text-2xl font-bold ${textColors[variant]} font-heading`}>{value}</p>
      <p className="text-xs text-foreground-500 mt-0.5">{label}</p>
    </div>
  );
}