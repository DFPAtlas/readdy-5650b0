import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getOperationsDashboard } from '@/lib/dataClient';
import {
  mockOperationsDashboard,
  mockServiceComponents,
  mockIncidents,
  mockBackupRecords,
  mockRestoreDrills,
  mockHealthChecks,
} from '@/mocks/operationsData';
import type { OperationsDashboardData } from '@/types/operations';
import {
  SERVICE_STATUS_LABELS, SERVICE_STATUS_DOT_COLORS,
  INCIDENT_SEVERITY_LABELS, INCIDENT_STATUS_LABELS,
  BACKUP_STATUS_LABELS, BACKUP_SCOPE_LABELS,
} from '@/types/operations';

export default function OperationsDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<OperationsDashboardData | null>(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try { setLoading(true); setError(null); const result = await getOperationsDashboard(); setData(result); }
    catch (e: any) { setData(mockOperationsDashboard); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;

  const d = data || mockOperationsDashboard;

  const overallDot = d.overallStatus === 'operational' ? 'bg-primary-500' : d.overallStatus === 'degraded' ? 'bg-secondary-400' : d.overallStatus === 'partial_outage' ? 'bg-secondary-500' : 'bg-accent-500';
  const s = d.summary;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Operations Control Centre</h1>
        <p className="text-sm text-foreground-600 mt-1">Platform health, incident response, backups, scheduled jobs, and maintenance.</p>
      </div>

      {/* Overall Status Banner */}
      <div className="mb-6 rounded-lg border border-background-200 bg-background-50 p-5 flex items-center gap-4">
        <div className={`w-4 h-4 rounded-full ${overallDot} flex-shrink-0`}></div>
        <div>
          <p className="text-lg font-semibold text-foreground-950">Platform Status: <span className="font-normal">{SERVICE_STATUS_LABELS[d.overallStatus]}</span></p>
          <p className="text-xs text-foreground-500 mt-0.5">Last updated: {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <QuickCard label="Active Incidents" value={s.activeIncidents} color={s.activeIncidents > 0 ? 'text-accent-700' : 'text-primary-700'} />
        <QuickCard label="Degraded" value={s.degradedServices} color={s.degradedServices > 0 ? 'text-secondary-700' : 'text-primary-700'} />
        <QuickCard label="Failed Jobs" value={s.failedJobs} color={s.failedJobs > 0 ? 'text-accent-700' : 'text-primary-700'} />
        <QuickCard label="Webhook Failures" value={s.webhookFailures} color={s.webhookFailures > 0 ? 'text-accent-700' : 'text-primary-700'} />
        <QuickCard label="Stale Checks" value={s.staleHealthChecks} color={s.staleHealthChecks > 3 ? 'text-secondary-700' : 'text-primary-700'} />
        <QuickCard label="Disabled Providers" value={s.disabledProviders} color={s.disabledProviders > 0 ? 'text-secondary-700' : 'text-foreground-700'} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Service Components */}
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground-950">Service Components</h2>
            <Link to="/admin/operations/health" className="text-xs text-foreground-500 hover:text-foreground-700 whitespace-nowrap">View all</Link>
          </div>
          <div className="space-y-1">
            {d.components.slice(0, 8).map(c => (
              <div key={c.id} className="flex items-center justify-between py-2 px-2 rounded hover:bg-background-100 transition-colors">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${SERVICE_STATUS_DOT_COLORS[c.currentStatus]}`}></div>
                  <span className="text-sm text-foreground-800">{c.publicName}</span>
                </div>
                <span className="text-xs text-foreground-500">{SERVICE_STATUS_LABELS[c.currentStatus]}</span>
              </div>
            ))}
            {d.components.length > 8 && (
              <p className="text-xs text-foreground-400 pt-2">+{d.components.length - 8} more components</p>
            )}
          </div>
        </div>

        {/* Active Incidents */}
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground-950">Active Incidents</h2>
            <Link to="/admin/operations/incidents" className="text-xs text-foreground-500 hover:text-foreground-700 whitespace-nowrap">View all</Link>
          </div>
          {d.activeIncidentsList.length === 0 ? (
            <p className="text-sm text-foreground-500 py-4 text-center">No active incidents</p>
          ) : (
            <div className="space-y-3">
              {d.activeIncidentsList.map(inc => (
                <Link key={inc.id} to={`/admin/operations/incidents/${inc.id}`} className="block p-3 rounded-md border border-background-200 hover:bg-background-100 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground-900 truncate">{inc.title}</p>
                      <p className="text-xs text-foreground-500 mt-0.5">{inc.incidentReference}</p>
                    </div>
                    <span className={`flex-shrink-0 px-2 py-0.5 text-xs rounded-full ${inc.severity === 'sev1_critical' || inc.severity === 'sev2_high' ? 'bg-accent-100 text-accent-700' : 'bg-secondary-100 text-secondary-700'}`}>
                      {INCIDENT_SEVERITY_LABELS[inc.severity].split(' — ')[0]}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Backups & Restore */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <BackupCard label="Latest Database Backup" backup={d.latestBackup} />
        <BackupCard label="Latest Storage Backup" backup={d.latestStorageBackup} isStorage />
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="text-sm font-medium text-foreground-700 mb-3">Latest Restore Drill</h3>
          {d.latestRestoreDrill ? (
            <div>
              <p className="text-lg font-bold text-foreground-950">{d.latestRestoreDrill.drillReference}</p>
              <p className="text-xs text-foreground-500 mt-1">{new Date(d.latestRestoreDrill.completedAt || d.latestRestoreDrill.plannedAt).toLocaleDateString('en-GB')}</p>
              <div className="flex gap-2 mt-2">
                <span className={`px-2 py-0.5 text-xs rounded-full ${d.latestRestoreDrill.databaseResult === 'pass' ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>
                  DB: {d.latestRestoreDrill.databaseResult || 'N/A'}
                </span>
                <span className={`px-2 py-0.5 text-xs rounded-full ${d.latestRestoreDrill.storageResult === 'pass' ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>
                  Storage: {d.latestRestoreDrill.storageResult || 'N/A'}
                </span>
              </div>
              {d.latestRestoreDrill.recoveryTimeMinutes && (
                <p className="text-xs text-foreground-500 mt-2">{d.latestRestoreDrill.recoveryTimeMinutes} min recovery</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-foreground-500">No restore drills recorded</p>
          )}
        </div>
      </div>

      {/* Maintenance & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h2 className="font-semibold text-foreground-950 mb-4">Upcoming Maintenance ({s.upcomingMaintenance})</h2>
          <Link to="/admin/operations/maintenance" className="text-xs text-foreground-500 hover:text-foreground-700">Manage maintenance</Link>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h2 className="font-semibold text-foreground-950 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/admin/operations/health" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-heart-pulse-line"></i> Service Health
            </Link>
            <Link to="/admin/operations/incidents" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-error-warning-line"></i> Incidents
            </Link>
            <Link to="/admin/operations/backups" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-database-2-line"></i> Backups
            </Link>
            <Link to="/admin/operations/jobs" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-timer-line"></i> Background Jobs
            </Link>
            <Link to="/admin/operations/maintenance" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-calendar-check-line"></i> Maintenance
            </Link>
            <Link to="/admin/operations/runbooks" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-book-open-line"></i> Runbooks
            </Link>
            <Link to="/admin/operations/providers" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-toggle-line"></i> Kill Switches
            </Link>
            <Link to="/admin/operations/monitoring" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-bar-chart-line"></i> Monitoring
            </Link>
            <Link to="/admin/release/recovery" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-shield-flash-line"></i> Recovery
            </Link>
            <Link to="/status" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              <i className="ri-global-line"></i> Public Status
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-lg border border-background-200 bg-background-50 p-4">
      <p className="text-xs text-foreground-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function BackupCard({ label, backup, isStorage }: { label: string; backup: any; isStorage?: boolean }) {
  return (
    <div className="rounded-lg border border-background-200 bg-background-50 p-5">
      <h3 className="text-sm font-medium text-foreground-700 mb-3">{label}</h3>
      {backup ? (
        <div>
          <p className={`text-lg font-bold ${backup.status === 'successful' ? 'text-primary-700' : 'text-accent-700'}`}>
            {BACKUP_STATUS_LABELS[backup.status as keyof typeof BACKUP_STATUS_LABELS]}
          </p>
          <p className="text-xs text-foreground-500 mt-1">
            {new Date(backup.completedAt || backup.startedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="text-xs text-foreground-500 mt-0.5">
            Scope: {BACKUP_SCOPE_LABELS[backup.backupScope as keyof typeof BACKUP_SCOPE_LABELS] || backup.backupScope}
          </p>
          {isStorage && (
            <div className="mt-2 p-2 rounded bg-secondary-50 border border-secondary-200">
              <p className="text-xs text-secondary-800">A database backup does not include Storage files. Storage protection must be verified separately.</p>
            </div>
          )}
          {backup.evidenceSource === 'manual_verification' && (
            <p className="text-xs text-foreground-500 mt-1 italic">Manually verified</p>
          )}
          {!backup.lastVerifiedAt && (
            <p className="text-xs text-accent-600 mt-1 font-medium">Not verified</p>
          )}
        </div>
      ) : (
        <div>
          <p className="text-lg font-bold text-accent-700">No backup found</p>
          <p className="text-xs text-foreground-500 mt-1">No verified backup record exists</p>
        </div>
      )}
    </div>
  );
}