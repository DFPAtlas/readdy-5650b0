import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listFleetVehicles, addFleetVehicle, listVehicles } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import EmptyState from '@/components/feature/EmptyState';
import type { Vehicle } from '@/types';
import type { FleetVehicle } from '@/types/fleet';
import { FLEET_VEHICLE_STATUS_LABELS } from '@/types/fleet';

export default function FleetVehiclesPage() {
  const { fleetId } = useParams<{ fleetId: string }>();
  const [vehicles, setVehicles] = useState<FleetVehicle[]>([]);
  const [allVehicles, setAllVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [fleetNumber, setFleetNumber] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => { load(); }, [fleetId]);

  async function load() {
    if (!fleetId) return;
    try { setLoading(true); setError('');
      const [fv, av] = await Promise.all([listFleetVehicles(fleetId), listVehicles('')]);
      setVehicles(fv);
      setAllVehicles(av);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function handleAdd() {
    if (!selectedVehicleId || !fleetId) return;
    try { setAdding(true);
      await addFleetVehicle({ fleetAccountId: fleetId, vehicleId: selectedVehicleId, fleetNumber: fleetNumber || null });
      setShowAdd(false); setSelectedVehicleId(''); setFleetNumber('');
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setAdding(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const addedIds = new Set(vehicles.map(v => v.vehicleId));
  const availableVehicles = allVehicles.filter(v => !addedIds.has(v.id));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link to={`/dashboard/fleets/${fleetId}`} className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Back</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Vehicles</h1>
          <p className="text-sm text-foreground-600">{vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="whitespace-nowrap inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors">
          <i className="ri-add-line" aria-hidden="true"></i> Add Vehicle
        </button>
      </div>

      {showAdd && (
        <div className="p-5 rounded-lg bg-background-50 border border-background-200 space-y-4">
          <h3 className="font-semibold text-foreground-900">Add Vehicle to Fleet</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Select Vehicle</label>
              <select value={selectedVehicleId} onChange={e => setSelectedVehicleId(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm">
                <option value="">-- Select --</option>
                {availableVehicles.map(v => <option key={v.id} value={v.id}>{v.registration} — {v.make} {v.model}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Fleet Number</label>
              <input type="text" value={fleetNumber} onChange={e => setFleetNumber(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" placeholder="e.g. FL-001" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleAdd} disabled={!selectedVehicleId || adding} className="whitespace-nowrap px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50">{adding ? 'Adding...' : 'Add'}</button>
            <button onClick={() => setShowAdd(false)} className="whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100">Cancel</button>
          </div>
        </div>
      )}

      {!vehicles.length ? (
        <EmptyState title="No fleet vehicles" message="Add vehicles to this fleet account" />
      ) : (
        <div className="overflow-x-auto bg-background-50 border border-background-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Fleet #</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Registration</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Make / Model</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Driver</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">MOT Due</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id} className="border-b border-background-100 hover:bg-background-100/50">
                  <td className="px-4 py-3 text-foreground-800 font-mono">{v.fleetNumber || '—'}</td>
                  <td className="px-4 py-3 font-medium text-foreground-900">{(v as any).vehicles?.registration || v.registration || '—'}</td>
                  <td className="px-4 py-3 text-foreground-700">{(v as any).vehicles?.make || v.make || ''} {(v as any).vehicles?.model || v.model || ''}</td>
                  <td className="px-4 py-3 text-foreground-700">{(v as any).driver?.name || v.driverName || '—'}</td>
                  <td className="px-4 py-3 text-foreground-700">{v.motExpiryDate ? new Date(v.motExpiryDate).toLocaleDateString('en-GB') : '—'}</td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{FLEET_VEHICLE_STATUS_LABELS[v.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}