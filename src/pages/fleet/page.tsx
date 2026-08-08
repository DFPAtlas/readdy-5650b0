import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFleetPortalDashboard } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import type { FleetPortalDashboardData, FleetVehicle } from '@/types/fleet';
import { FLEET_VEHICLE_STATUS_LABELS } from '@/types/fleet';

export default function FleetPortalDashboard() {
  const [data, setData] = useState<FleetPortalDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    try { setLoading(true); setError(''); setData(await getFleetPortalDashboard()); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No fleet data found" />;

  const cards = [
    { label: 'Vehicles', value: data.vehicles?.length ?? 0, link: '/fleet/vehicles', icon: 'ri-car-line' },
    { label: 'Off Road', value: data.vehiclesOffRoad, icon: 'ri-error-warning-line', alert: true },
    { label: 'MOT Due', value: data.motDue, icon: 'ri-timer-line', alert: true },
    { label: 'Service Due', value: data.serviceDue, icon: 'ri-settings-3-line' },
    { label: 'Open Defects', value: data.openDefects, link: '/fleet/defects', icon: 'ri-alert-line', alert: true },
    { label: 'Upcoming Bookings', value: data.upcomingBookings, link: '/fleet/bookings', icon: 'ri-calendar-line' },
    { label: 'Awaiting Approval', value: data.workAwaitingApproval, link: '/fleet/approvals', icon: 'ri-file-text-line' },
    { label: 'In Progress', value: data.jobsInProgress, icon: 'ri-tools-line' },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 md:p-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Portal</h1>
          <p className="text-sm text-foreground-600">Manage your fleet vehicles and operations</p>
        </div>
        <nav className="flex items-center gap-2 flex-wrap">
          <Link to="/fleet/vehicles" className="whitespace-nowrap px-3 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Vehicles</Link>
          <Link to="/fleet/bookings" className="whitespace-nowrap px-3 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Bookings</Link>
          <Link to="/fleet/defects" className="whitespace-nowrap px-3 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Defects</Link>
          <Link to="/fleet/approvals" className="whitespace-nowrap px-3 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100 transition-colors">Approvals</Link>
        </nav>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {cards.map(c => (
          <div key={c.label} className={`p-4 rounded-lg border ${c.alert && (c.value || 0) > 0 ? 'border-amber-200 bg-amber-50' : 'border-background-200 bg-background-50'}`}>
            <div className="flex items-center gap-2 text-sm text-foreground-500 mb-1"><i className={c.icon} aria-hidden="true"></i>{c.label}</div>
            <p className={`text-xl font-bold ${c.alert && (c.value || 0) > 0 ? 'text-amber-700' : 'text-foreground-900'}`}>{c.value ?? 0}</p>
            {c.link && <Link to={c.link} className="text-xs text-primary-600 font-medium mt-1 inline-block">View</Link>}
          </div>
        ))}
      </div>

      {/* Quick vehicle list */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground-900">Your Vehicles</h3>
          <Link to="/fleet/vehicles" className="text-sm text-primary-600 font-medium">View all</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.vehicles?.slice(0, 6).map((v: FleetVehicle) => (
            <Link key={v.id} to={`/fleet/vehicles/${v.vehicleId}`} className="block p-3 rounded-md bg-background-100 hover:bg-background-200/70 transition-colors">
              <p className="font-medium text-foreground-900 text-sm">{(v as any).vehicles?.registration || v.registration || 'Unknown'}</p>
              <p className="text-xs text-foreground-500">{(v as any).vehicles?.make} {(v as any).vehicles?.model} {v.fleetNumber ? `· #${v.fleetNumber}` : ''}</p>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-200 text-foreground-600 mt-1">{FLEET_VEHICLE_STATUS_LABELS[v.status]}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}