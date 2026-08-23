import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getFleetAccount, getFleetDashboard, updateFleetAccount } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import type { FleetAccount, FleetDashboardData } from '@/types/fleet';
import { FLEET_ACCOUNT_STATUS_LABELS, FLEET_STATUS_COLORS } from '@/types/fleet';
import { formatFleetMinorCurrency } from '@/types/fleet';
import { isSafetyCriticalDefect } from '@/mocks/fleetDefectData';
import FleetWorkspacePanels from './components/FleetWorkspacePanels';

export default function FleetDetailPage() {
  const { fleetId } = useParams<{ fleetId: string }>();
  const [account, setAccount] = useState<FleetAccount | null>(null);
  const [dash, setDash] = useState<FleetDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  useEffect(() => { load(); }, [fleetId]);

  async function load() {
    if (!fleetId) return;
    try { setLoading(true); setError('');
      const [acc, db] = await Promise.all([getFleetAccount(fleetId), getFleetDashboard(fleetId)]);
      setAccount(acc.account); setDash(db);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function changeStatus(newStatus: string) {
    if (!fleetId) return;
    try { setStatusLoading(true); await updateFleetAccount(fleetId, { status: newStatus }); await load(); }
    catch (e: any) { setError(e.message); }
    finally { setStatusLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!account) return <ErrorState message="Fleet account not found" />;

  const criticalDefects = (dash?.recentDefects || []).filter(d => isSafetyCriticalDefect(d));
  const stats = [
    { label: 'Vehicles', value: dash?.vehicleCount ?? 0, link: `/dashboard/fleets/${fleetId}/vehicles`, icon: 'ri-car-line' },
    { label: 'Off Road', value: dash?.vehiclesOffRoad ?? 0, icon: 'ri-error-warning-line', alert: (dash?.vehiclesOffRoad ?? 0) > 0 },
    { label: 'MOT Due', value: dash?.motDueCount ?? 0, icon: 'ri-timer-line', alert: (dash?.motDueCount ?? 0) > 0 },
    { label: 'Service Due', value: dash?.servicesDue ?? 0, icon: 'ri-settings-3-line', alert: (dash?.servicesDue ?? 0) > 0 },
    { label: 'Bookings', value: dash?.bookingsCount ?? 0, icon: 'ri-calendar-line' },
    { label: 'Jobs In Progress', value: dash?.jobsInProgress ?? 0, icon: 'ri-tools-line' },
    { label: 'Awaiting Approval', value: dash?.quotesAwaitingApproval ?? 0, link: `/dashboard/fleets/${fleetId}/authorisations`, icon: 'ri-file-text-line', alert: (dash?.quotesAwaitingApproval ?? 0) > 0 },
    { label: 'Outstanding', value: formatFleetMinorCurrency(dash?.outstandingBalance ?? 0), icon: 'ri-money-pound-circle-line', alert: (dash?.outstandingBalance ?? 0) > 0, isCurrency: true },
    { label: 'Overdue', value: formatFleetMinorCurrency(dash?.overdueBalance ?? 0), icon: 'ri-alert-line', alert: (dash?.overdueBalance ?? 0) > 0, isCurrency: true, critical: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link to="/dashboard/fleets" className="text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line" aria-hidden="true"></i></Link>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">{account.businessName}</h1>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${FLEET_STATUS_COLORS[account.status]}`}>{FLEET_ACCOUNT_STATUS_LABELS[account.status]}</span>
          </div>
          <p className="text-sm text-foreground-600">{account.accountReference} {account.email && `· ${account.email}`}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {(account.status === 'active' || account.status === 'prospect') && (
            <button onClick={() => changeStatus('on_hold')} disabled={statusLoading} className="whitespace-nowrap px-3 py-2 rounded-md text-sm font-medium text-foreground-600 border border-background-200 hover:bg-background-100 transition-colors">Put On Hold</button>
          )}
          {account.status === 'on_hold' && (
            <button onClick={() => changeStatus('active')} disabled={statusLoading} className="whitespace-nowrap px-3 py-2 rounded-md text-sm font-medium bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors">Reactivate</button>
          )}
          <Link to={`/dashboard/fleets/${fleetId}/settings`} className="whitespace-nowrap inline-flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-foreground-600 border border-background-200 hover:bg-background-100 transition-colors"><i className="ri-settings-3-line" aria-hidden="true"></i> Settings</Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {stats.map((s) => (
          <div key={s.label} className={`p-4 rounded-lg border ${s.critical && (dash?.overdueBalance ?? 0) > 0 ? 'border-red-200 bg-red-50' : s.alert && (typeof s.value === 'number' && s.value > 0) ? 'border-amber-200 bg-amber-50' : 'border-background-200 bg-background-50'}`}>
            <div className="flex items-center gap-2 text-sm text-foreground-500 mb-1">
              <i className={`${s.icon}`} aria-hidden="true"></i>
              {s.label}
            </div>
            {s.isCurrency ? (
              <p className={`text-lg font-bold ${s.critical && (dash?.overdueBalance ?? 0) > 0 ? 'text-red-700' : s.alert ? 'text-amber-700' : 'text-foreground-900'}`}>{s.value}</p>
            ) : (
              <p className={`text-xl font-bold ${s.critical ? 'text-red-700' : s.alert && (typeof s.value === 'number' && s.value > 0) ? 'text-amber-700' : 'text-foreground-900'}`}>{s.value}</p>
            )}
            {s.link && <Link to={s.link} className="text-xs text-primary-600 font-medium mt-1 inline-block">View</Link>}
          </div>
        ))}
      </div>

      {/* Safety-Critical Defects Alert */}
      {criticalDefects.length > 0 && (
        <div className="p-4 rounded-lg bg-red-50 border-2 border-red-300">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <i className="ri-alert-fill text-red-600 text-xl" aria-hidden="true"></i>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-red-800">
                {criticalDefects.length} Safety-Critical {criticalDefects.length === 1 ? 'Defect Requires' : 'Defects Require'} Immediate Attention
              </h3>
              <div className="mt-2 space-y-1.5">
                {criticalDefects.map(d => (
                  <div key={d.id} className="text-sm text-red-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0"></span>
                    <span className="font-medium">{d.registration || d.vehicleId}</span>
                    <span>—</span>
                    <span>{d.category}</span>
                  </div>
                ))}
              </div>
              <Link to="/dashboard/fleet-defects" className="inline-flex items-center gap-1 text-sm font-medium text-red-700 hover:text-red-800 mt-3">
                View all defects <i className="ri-arrow-right-line" aria-hidden="true"></i>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions + Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-background-50 border border-background-200 rounded-lg p-5">
            <h3 className="font-semibold text-foreground-900 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <Link to={`/dashboard/fleets/${fleetId}/vehicles`} className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-foreground-700 hover:bg-background-100 transition-colors"><i className="ri-car-line mr-2" aria-hidden="true"></i>Manage Vehicles</Link>
              <Link to={`/dashboard/fleets/${fleetId}/drivers`} className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-foreground-700 hover:bg-background-100 transition-colors"><i className="ri-user-line mr-2" aria-hidden="true"></i>Manage Drivers</Link>
              <Link to={`/dashboard/fleets/${fleetId}/contacts`} className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-foreground-700 hover:bg-background-100 transition-colors"><i className="ri-contacts-book-line mr-2" aria-hidden="true"></i>Contacts & Authorisers</Link>
              <Link to={`/dashboard/fleets/${fleetId}/authorisations`} className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-foreground-700 hover:bg-background-100 transition-colors"><i className="ri-file-text-line mr-2" aria-hidden="true"></i>Authorisations</Link>
              <Link to={`/dashboard/fleets/${fleetId}/invoices`} className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-foreground-700 hover:bg-background-100 transition-colors"><i className="ri-bill-line mr-2" aria-hidden="true"></i>Invoices</Link>
              <Link to={`/dashboard/fleets/${fleetId}/statements`} className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-foreground-700 hover:bg-background-100 transition-colors"><i className="ri-file-list-3-line mr-2" aria-hidden="true"></i>Statements</Link>
              <Link to="/dashboard/fleet-defects" className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-foreground-700 hover:bg-background-100 transition-colors"><i className="ri-alert-line mr-2" aria-hidden="true"></i>All Defects</Link>
            </div>
          </div>

          {dash?.contacts && dash.contacts.length > 0 && (
            <div className="bg-background-50 border border-background-200 rounded-lg p-5">
              <h3 className="font-semibold text-foreground-900 mb-3">Key Contacts</h3>
              <div className="space-y-3">
                {dash.contacts.slice(0, 5).map((c) => (
                  <div key={c.id} className="text-sm">
                    <p className="font-medium text-foreground-800">{c.name}{c.isPrimary && ' (Primary)'}</p>
                    <p className="text-foreground-500">{c.jobTitle} {c.email && `· ${c.email}`}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          {/* Recent Defects */}
          <div className="bg-background-50 border border-background-200 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground-900">Recent Defects</h3>
              <Link to="/dashboard/fleet-defects" className="text-sm text-primary-600 font-medium">View all</Link>
            </div>
            {!dash?.recentDefects?.length ? (
              <p className="text-sm text-foreground-500">No open defects</p>
            ) : (
              <div className="space-y-3">
                {dash.recentDefects.map((d) => {
                  const critical = isSafetyCriticalDefect(d);
                  return (
                    <div key={d.id} className={`flex items-center justify-between py-2 px-3 rounded-md border-l-2 ${critical ? 'border-l-red-500 bg-red-50/50' : 'border-l-transparent'} border-b border-background-100 last:border-0`}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {critical && <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 uppercase">Critical</span>}
                          <p className="text-sm font-medium text-foreground-800 truncate">{d.registration || d.vehicleId} — {d.category}</p>
                        </div>
                        <p className="text-xs text-foreground-500 mt-0.5 truncate">{d.description?.slice(0, 100)}{(d.description?.length || 0) > 100 ? '...' : ''}</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${d.severity === 'safety_critical' ? 'bg-red-100 text-red-800' : d.severity === 'high' ? 'bg-orange-100 text-orange-800' : 'bg-background-100 text-foreground-600'}`}>{d.severity === 'safety_critical' ? 'Critical' : d.severity}</span>
                        <span className="text-xs text-foreground-500 whitespace-nowrap">{new Date(d.reportedAt).toLocaleDateString('en-GB')}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <FleetWorkspacePanels fleetAccountId={fleetId!} accountStatus={account.status} />

    </div>
  );
}