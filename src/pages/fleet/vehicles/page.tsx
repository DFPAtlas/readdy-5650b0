import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listFleetPortalVehicles } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetVehicle } from '@/types/fleet';
import { FLEET_VEHICLE_STATUS_LABELS } from '@/types/fleet';

export default function FleetPortalVehiclesPage() {
  const [vehicles, setVehicles] = useState<FleetVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    try { setLoading(true); setError(''); setVehicles(await listFleetPortalVehicles()); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 md:p-6">
      <div>
        <Link to="/fleet" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Dashboard</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Vehicles</h1>
        <p className="text-sm text-foreground-600">{vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''}</p>
      </div>

      {!vehicles.length ? (
        <EmptyState title="No vehicles" message="No fleet vehicles assigned to you" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map(v => (
            <Link key={v.id} to={`/fleet/vehicles/${v.vehicleId}`} className="block p-5 rounded-lg bg-background-50 border border-background-200 hover:border-background-300 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-foreground-900">{(v as any).vehicles?.registration || v.registration || 'Unknown'}</h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{FLEET_VEHICLE_STATUS_LABELS[v.status]}</span>
              </div>
              <p className="text-sm text-foreground-600">{(v as any).vehicles?.make} {(v as any).vehicles?.model} {(v as any).vehicles?.year || ''}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-foreground-500">
                <span>MOT: {v.motExpiryDate ? new Date(v.motExpiryDate).toLocaleDateString('en-GB') : '—'}</span>
                <span>Fleet #: {v.fleetNumber || '—'}</span>
                <span>Driver: {(v as any).driver?.name || v.driverName || '—'}</span>
                <span>Mileage: {v.currentMileage?.toLocaleString() || '—'}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}