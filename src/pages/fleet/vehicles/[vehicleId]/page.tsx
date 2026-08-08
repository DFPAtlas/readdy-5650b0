import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getFleetPortalVehicle } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import type { FleetVehicle } from '@/types/fleet';
import { FLEET_VEHICLE_STATUS_LABELS } from '@/types/fleet';

export default function FleetPortalVehicleDetailPage() {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const [vehicle, setVehicle] = useState<FleetVehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { if (vehicleId) load(); }, [vehicleId]);

  async function load() {
    try { setLoading(true); setError(''); setVehicle(await getFleetPortalVehicle(vehicleId!)); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!vehicle) return <ErrorState message="Vehicle not found" />;

  const vdata = (vehicle as any).vehicles || {};

  return (
    <div className="space-y-6 max-w-3xl mx-auto p-4 md:p-6">
      <div>
        <Link to="/fleet/vehicles" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>All Vehicles</Link>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">{vdata.registration || 'Unknown'}</h1>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{FLEET_VEHICLE_STATUS_LABELS[vehicle.status]}</span>
        </div>
        <p className="text-sm text-foreground-600">{vdata.make} {vdata.model} {vdata.year || ''} {vehicle.fleetNumber ? `· Fleet #${vehicle.fleetNumber}` : ''}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-background-50 border border-background-200 rounded-lg p-5 space-y-3">
          <h3 className="font-semibold text-foreground-900">Vehicle Details</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-foreground-500">Fleet Number</span><p className="font-medium text-foreground-900">{vehicle.fleetNumber || '—'}</p></div>
            <div><span className="text-foreground-500">Department</span><p className="font-medium text-foreground-900">{vehicle.department || '—'}</p></div>
            <div><span className="text-foreground-500">Cost Centre</span><p className="font-medium text-foreground-900">{vehicle.costCentre || '—'}</p></div>
            <div><span className="text-foreground-500">Driver</span><p className="font-medium text-foreground-900">{(vehicle as any).driver?.name || vehicle.driverName || '—'}</p></div>
            <div><span className="text-foreground-500">VIN</span><p className="font-medium text-foreground-900 font-mono">{vdata.vin || '—'}</p></div>
            <div><span className="text-foreground-500">Fuel</span><p className="font-medium text-foreground-900">{vdata.fuel_type || '—'}</p></div>
          </div>
        </div>

        <div className="bg-background-50 border border-background-200 rounded-lg p-5 space-y-3">
          <h3 className="font-semibold text-foreground-900">Dates & Mileage</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-foreground-500">Current Mileage</span><p className="font-medium text-foreground-900">{vehicle.currentMileage?.toLocaleString() || '—'}</p></div>
            <div><span className="text-foreground-500">MOT Expiry</span><p className={`font-medium ${vehicle.motExpiryDate && new Date(vehicle.motExpiryDate) < new Date() ? 'text-red-600' : 'text-foreground-900'}`}>{vehicle.motExpiryDate ? new Date(vehicle.motExpiryDate).toLocaleDateString('en-GB') : '—'}</p></div>
            <div><span className="text-foreground-500">Service Due</span><p className="font-medium text-foreground-900">{vehicle.serviceDueDate ? new Date(vehicle.serviceDueDate).toLocaleDateString('en-GB') : '—'}</p></div>
            <div><span className="text-foreground-500">In Service</span><p className="font-medium text-foreground-900">{vehicle.inServiceDate ? new Date(vehicle.inServiceDate).toLocaleDateString('en-GB') : '—'}</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}