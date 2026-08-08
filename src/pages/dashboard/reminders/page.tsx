import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listReminderCycles, sendReminderNow, pauseVehicleReminders, runReminders } from '@/lib/dataClient';
import type { VehicleReminderCycle } from '@/types';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

export default function RemindersDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cycles, setCycles] = useState<VehicleReminderCycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [runningReminders, setRunningReminders] = useState(false);

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const data = await listReminderCycles(garageId);
      setCycles(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const filtered = activeFilter === 'all'
    ? cycles
    : activeFilter === 'due_soon'
      ? cycles.filter(c => c.targetDate && new Date(c.targetDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && c.status === 'pending')
      : activeFilter === 'overdue'
        ? cycles.filter(c => c.targetDate && new Date(c.targetDate) < new Date() && c.status === 'pending')
        : cycles.filter(c => c.status === activeFilter || c.reminderType === activeFilter);

  const stats = {
    dueSoon: cycles.filter(c => c.targetDate && new Date(c.targetDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && c.status === 'pending').length,
    overdue: cycles.filter(c => c.targetDate && new Date(c.targetDate) < new Date() && c.status === 'pending').length,
    pending: cycles.filter(c => c.status === 'pending').length,
    completed: cycles.filter(c => c.status === 'completed').length,
    suppressed: cycles.filter(c => c.status === 'suppressed').length,
  };

  async function handleRunReminders() {
    setRunningReminders(true);
    try {
      await runReminders(garageId);
      await loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setRunningReminders(false);
    }
  }

  async function handleSendNow(vehicleId: string, type: string) {
    try {
      await sendReminderNow(garageId, vehicleId, type);
      await loadData();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handlePause(vehicleId: string) {
    const until = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    try {
      await pauseVehicleReminders(garageId, vehicleId, until);
      await loadData();
    } catch (err: any) {
      setError(err.message);
    }
  }

  const filterPills = [
    { id: 'all', label: 'All' },
    { id: 'due_soon', label: 'Due Soon' },
    { id: 'overdue', label: 'Overdue' },
    { id: 'mot', label: 'MOT' },
    { id: 'service', label: 'Service' },
    { id: 'pending', label: 'Pending' },
    { id: 'completed', label: 'Completed' },
    { id: 'suppressed', label: 'Suppressed' },
  ];

  if (loading) {
    return (
      <div>
        <PageHeader navigate={navigate} />
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading reminders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader navigate={navigate} />
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <Button variant="secondary" onClick={loadData}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader navigate={navigate} />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <StatCard label="Due Soon" value={stats.dueSoon} variant="warning" />
        <StatCard label="Overdue" value={stats.overdue} variant="negative" />
        <StatCard label="Pending" value={stats.pending} variant="neutral" />
        <StatCard label="Completed" value={stats.completed} variant="positive" />
        <StatCard label="Suppressed" value={stats.suppressed} variant="neutral" />
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {filterPills.map(p => (
            <button
              key={p.id}
              onClick={() => setActiveFilter(p.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                activeFilter === p.id ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={handleRunReminders} loading={runningReminders}>
            <i className="ri-play-line mr-1" aria-hidden="true"></i> Run Reminders
          </Button>
          <Link to="/dashboard/reminders/calendar" className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
            <i className="ri-calendar-line" aria-hidden="true"></i> Calendar
          </Link>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <p className="text-sm text-foreground-500">No reminders match the current filter.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Desktop table */}
          <div className="hidden md:block bg-background-50 border border-background-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-background-200 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Vehicle</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Type</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Due Date</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Status</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-foreground-600 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} className="border-b border-background-100 hover:bg-background-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-foreground-900 font-medium">
                      {c.vehicleRegistration || 'N/A'} — {[c.vehicleMake, c.vehicleModel].filter(Boolean).join(' ') || 'Vehicle'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold uppercase text-foreground-600">{c.reminderType}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground-700">
                      {c.targetDate ? new Date(c.targetDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={c.status} variant={c.status === 'pending' ? 'warning' : c.status === 'completed' ? 'positive' : 'neutral'} />
                    </td>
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

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {filtered.map(c => (
              <div key={c.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground-900">{c.vehicleRegistration} — {[c.vehicleMake, c.vehicleModel].filter(Boolean).join(' ')}</p>
                    <span className="text-xs font-semibold uppercase text-foreground-500">{c.reminderType}</span>
                  </div>
                  <StatusBadge label={c.status} variant={c.status === 'pending' ? 'warning' : 'positive'} />
                </div>
                <p className="text-xs text-foreground-500 mb-3">
                  Due: {c.targetDate ? new Date(c.targetDate).toLocaleDateString('en-GB') : 'N/A'}
                </p>
                {c.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button variant="primary" size="sm" onClick={() => handleSendNow(c.vehicleId, c.reminderType)}>
                      <i className="ri-send-plane-line mr-1" aria-hidden="true"></i> Send
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => handlePause(c.vehicleId)}>Pause</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PageHeader({ navigate }: { navigate: (path: string) => void }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Reminders</h1>
        <p className="text-sm text-foreground-500 mt-0.5">MOT, service and customer reminders</p>
      </div>
      <div className="flex gap-2">
        <Link to="/dashboard/reminders/calendar" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
          <i className="ri-calendar-line" aria-hidden="true"></i> Calendar
        </Link>
        <Link to="/dashboard/settings/reminders" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
          <i className="ri-settings-3-line" aria-hidden="true"></i> Settings
        </Link>
      </div>
    </div>
  );
}

function StatCard({ label, value, variant }: { label: string; value: number; variant: 'positive' | 'warning' | 'negative' | 'neutral' }) {
  const colors = { positive: 'bg-green-50 text-green-700', warning: 'bg-accent-50 text-accent-700', negative: 'bg-red-50 text-red-700', neutral: 'bg-background-100 text-foreground-700' };
  return (
    <div className={`rounded-lg p-4 ${colors[variant].split(' ')[0]}`}>
      <p className={`text-2xl font-bold ${colors[variant].split(' ')[1]} font-heading`}>{value}</p>
      <p className="text-xs text-foreground-500 mt-0.5">{label}</p>
    </div>
  );
}