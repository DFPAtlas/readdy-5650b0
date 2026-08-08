import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { listFleetDrivers, createFleetDriver } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetDriver } from '@/types/fleet';
import { FLEET_DRIVER_STATUS_LABELS } from '@/types/fleet';

export default function FleetDriversPage() {
  const { fleetId } = useParams<{ fleetId: string }>();
  const [drivers, setDrivers] = useState<FleetDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', employeeReference: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => { load(); }, [fleetId]);

  async function load() {
    if (!fleetId) return;
    try { setLoading(true); setError(''); setDrivers(await listFleetDrivers(fleetId)); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function handleAdd() {
    if (!form.name.trim() || !fleetId) return;
    try { setAdding(true); await createFleetDriver({ fleetAccountId: fleetId, name: form.name, email: form.email || null, phone: form.phone || null, employeeReference: form.employeeReference || null }); setShowAdd(false); setForm({ name: '', email: '', phone: '', employeeReference: '' }); await load(); }
    catch (e: any) { setError(e.message); }
    finally { setAdding(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link to={`/dashboard/fleets/${fleetId}`} className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Back</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Drivers</h1>
          <p className="text-sm text-foreground-600">{drivers.length} driver{drivers.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="whitespace-nowrap inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors">
          <i className="ri-add-line" aria-hidden="true"></i> Add Driver
        </button>
      </div>

      {showAdd && (
        <div className="p-5 rounded-lg bg-background-50 border border-background-200 space-y-4">
          <h3 className="font-semibold text-foreground-900">New Driver</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Name *</label><input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" /></div>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" /></div>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Phone</label><input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" /></div>
            <div><label className="block text-sm font-medium text-foreground-700 mb-1">Employee Ref</label><input type="text" value={form.employeeReference} onChange={e => setForm({...form, employeeReference: e.target.value})} className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm" /></div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleAdd} disabled={adding} className="whitespace-nowrap px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50">{adding ? 'Adding...' : 'Add Driver'}</button>
            <button onClick={() => setShowAdd(false)} className="whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium text-foreground-600 hover:bg-background-100">Cancel</button>
          </div>
        </div>
      )}

      {!drivers.length ? (
        <EmptyState title="No drivers" message="Add drivers for this fleet account" />
      ) : (
        <div className="overflow-x-auto bg-background-50 border border-background-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Name</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Email</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Phone</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Employee Ref</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d) => (
                <tr key={d.id} className="border-b border-background-100 hover:bg-background-100/50">
                  <td className="px-4 py-3 font-medium text-foreground-900">{d.name}</td>
                  <td className="px-4 py-3 text-foreground-700">{d.email || '—'}</td>
                  <td className="px-4 py-3 text-foreground-700">{d.phone || '—'}</td>
                  <td className="px-4 py-3 text-foreground-700 font-mono">{d.employeeReference || '—'}</td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{FLEET_DRIVER_STATUS_LABELS[d.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}