import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getReminderOps, getQueueHealth, pauseReminderSystem, resumeReminderSystem } from '@/lib/dataClientReminders';
import type { ReminderOpsData } from '@/types/reminders';
import Button from '@/components/base/Button';

export default function AdminReminderOperations() {
  const [ops, setOps] = useState<ReminderOpsData | null>(null);
  const [health, setHealth] = useState<{ queued: number; processing: number; failed24h: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actioning, setActioning] = useState(false);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true); setError(null);
    try {
      const [opsData, healthData] = await Promise.all([getReminderOps(), getQueueHealth()]);
      setOps(opsData);
      setHealth(healthData);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }

  async function handlePause() { setActioning(true); try { await pauseReminderSystem(); await loadData(); } catch (err: any) { setError(err.message); } finally { setActioning(false); } }
  async function handleResume() { setActioning(true); try { await resumeReminderSystem(); await loadData(); } catch (err: any) { setError(err.message); } finally { setActioning(false); } }

  if (loading) {
    return (
      <div>
        <h1 className="text-xl font-bold text-foreground-950 mb-6">Reminder Operations</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading operations data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1 className="text-xl font-bold text-foreground-950 mb-6">Reminder Operations</h1>
        <div className="bg-accent-50 border border-accent-200 rounded-lg p-8 text-center">
          <p className="text-sm text-accent-700 mb-3">{error}</p>
          <Button variant="secondary" onClick={loadData}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Reminder Operations</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Platform-wide reminder system health and controls</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/garage-groups" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap"><i className="ri-building-line" aria-hidden="true"></i> Groups</Link>
          <Link to="/admin/customer-payments" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap"><i className="ri-money-pound-circle-line" aria-hidden="true"></i> Payments</Link>
        </div>
      </div>

      {/* Queue Health */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <h2 className="text-sm font-semibold text-foreground-900 mb-4">Queue Health</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-2xl font-bold text-foreground-950 font-heading">{health?.queued ?? 0}</p>
            <p className="text-xs text-foreground-500 mt-0.5">Queued Messages</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-secondary-600 font-heading">{health?.processing ?? 0}</p>
            <p className="text-xs text-foreground-500 mt-0.5">Processing</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-accent-600 font-heading">{health?.failed24h ?? 0}</p>
            <p className="text-xs text-foreground-500 mt-0.5">Failed (24h)</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground-950 font-heading">{ops?.oldestQueuedAt ? `${Math.ceil((Date.now() - new Date(ops.oldestQueuedAt).getTime()) / (1000 * 60))}m` : '—'}</p>
            <p className="text-xs text-foreground-500 mt-0.5">Oldest Queued</p>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 mb-1">Stuck Jobs</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{ops?.stuckJobs ?? 0}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 mb-1">Delivery Failure Rate</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{ops?.deliveryFailureRate ?? 0}%</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 mb-1">Active Campaigns</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{ops?.activeCampaigns ?? 0}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <p className="text-xs text-foreground-500 mb-1">Dup Prevention Events</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{ops?.duplicatePreventionEvents ?? 0}</p>
        </div>
      </div>

      {/* Issues */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground-900 mb-3">Configuration Warnings</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground-600">Garages with config errors</span>
              <span className={`font-bold ${(ops?.garagesWithConfigErrors ?? 0) > 0 ? 'text-accent-600' : 'text-primary-700'}`}>{ops?.garagesWithConfigErrors ?? 0}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground-600">Branches with disabled reminders</span>
              <span className="font-bold text-foreground-950">{ops?.branchesWithDisabledReminders ?? 0}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground-600">Garages with paused reminders</span>
              <span className="font-bold text-foreground-950">{ops?.pausedGarages?.length ?? 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-foreground-900 mb-3">System Controls</h3>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-foreground-600">System Status</span>
            <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${ops?.systemPaused ? 'bg-accent-50 text-accent-700' : 'bg-primary-50 text-primary-700'}`}>
              {ops?.systemPaused ? 'PAUSED' : 'ACTIVE'}
            </span>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={handlePause} loading={actioning} disabled={ops?.systemPaused}>
              <i className="ri-pause-circle-line mr-1" aria-hidden="true"></i> Pause All
            </Button>
            <Button variant="primary" size="sm" onClick={handleResume} loading={actioning} disabled={!ops?.systemPaused}>
              <i className="ri-play-circle-line mr-1" aria-hidden="true"></i> Resume All
            </Button>
          </div>
        </div>
      </div>

      {/* Paused Providers */}
      {ops?.pausedProviders && ops.pausedProviders.length > 0 && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
          <h3 className="text-sm font-semibold text-foreground-900 mb-3">Paused Providers</h3>
          <div className="flex flex-wrap gap-2">
            {ops.pausedProviders.map(p => (
              <span key={p} className="text-xs bg-accent-50 text-accent-700 px-3 py-1 rounded-full font-semibold">{p}</span>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-foreground-400 text-center mt-6">
        Pausing the reminder system stops new message delivery safely without deleting queued records. Resuming does not cause duplicate sends.
      </p>
    </div>
  );
}