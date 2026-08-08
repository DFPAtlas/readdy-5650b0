import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listWorkshopEquipment, createWorkshopEquipment } from '@/lib/dataClient';
import { EQUIPMENT_TYPE_LABELS, EQUIPMENT_STATUS_LABELS } from '@/types/safety';
import { MOCK_WORKSHOP_EQUIPMENT } from '@/mocks/safetyData';
import type { WorkshopEquipment } from '@/types/safety';

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<WorkshopEquipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ assetNumber: '', equipmentType: 'vehicle_lift' as string, manufacturer: '', model: '', serialNumber: '', location: '', commissionedDate: '' });
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    listWorkshopEquipment()
      .then(d => setEquipment(d?.length ? d : MOCK_WORKSHOP_EQUIPMENT))
      .catch(() => setEquipment(MOCK_WORKSHOP_EQUIPMENT))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.assetNumber.trim()) return;
    setCreating(true);
    try {
      const eq = await createWorkshopEquipment({ ...form });
      setEquipment(prev => [eq, ...prev]);
      setShowCreate(false);
      setForm({ assetNumber: '', equipmentType: 'vehicle_lift', manufacturer: '', model: '', serialNumber: '', location: '', commissionedDate: '' });
    } catch (err: any) { setError(err.message); }
    finally { setCreating(false); }
  }

  const statusColor = (s: string) => {
    if (['defect_reported', 'isolated', 'awaiting_repair', 'unavailable'].includes(s)) return 'bg-red-100 text-red-700';
    if (['inspection_due', 'maintenance_due', 'awaiting_examination'].includes(s)) return 'bg-amber-100 text-amber-700';
    if (s === 'available') return 'bg-green-100 text-green-700';
    return 'bg-background-200 text-foreground-600';
  };

  const filtered = filter === 'all' ? equipment : equipment.filter(e => {
    if (filter === 'available') return e.status === 'available';
    if (filter === 'attention') return ['inspection_due', 'maintenance_due', 'awaiting_examination', 'defect_reported', 'isolated', 'awaiting_repair', 'unavailable'].includes(e.status);
    if (filter === 'isolated') return ['defect_reported', 'isolated', 'awaiting_repair'].includes(e.status);
    return true;
  });

  const unavailableCount = equipment.filter(e => ['defect_reported', 'isolated', 'awaiting_repair', 'unavailable'].includes(e.status)).length;
  const dueCount = equipment.filter(e => ['inspection_due', 'maintenance_due', 'awaiting_examination'].includes(e.status)).length;

  if (loading) return <PageLoading />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Equipment Register</h1>
          <p className="text-sm text-foreground-500 mt-1">{equipment.length} items — {unavailableCount} unavailable, {dueCount} due inspection/maintenance</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
          <i className="ri-add-line mr-1"></i>Add Equipment
        </button>
      </div>

      {unavailableCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
          <i className="ri-error-warning-line mr-1"></i>
          <strong>{unavailableCount} equipment item{unavailableCount > 1 ? 's' : ''} currently unavailable.</strong> Isolated equipment must not be used until the return-to-service workflow has been completed by an authorised person.
        </div>
      )}

      <div className="flex items-center gap-1 bg-background-100 rounded-full p-1 w-fit">
        {['all', 'available', 'attention', 'isolated'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${filter === f ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}>
            {f === 'all' ? 'All' : f === 'attention' ? 'Needs Attention' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {showCreate && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={form.assetNumber} onChange={e => setForm(p => ({ ...p, assetNumber: e.target.value }))} placeholder="Asset number *" className="px-3 py-2 border border-background-300 rounded-md text-sm" required />
              <select value={form.equipmentType} onChange={e => setForm(p => ({ ...p, equipmentType: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                {Object.entries(EQUIPMENT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input value={form.manufacturer} onChange={e => setForm(p => ({ ...p, manufacturer: e.target.value }))} placeholder="Manufacturer" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
              <input value={form.model} onChange={e => setForm(p => ({ ...p, model: e.target.value }))} placeholder="Model" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input value={form.serialNumber} onChange={e => setForm(p => ({ ...p, serialNumber: e.target.value }))} placeholder="Serial number" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
              <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Location" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            </div>
            <input value={form.commissionedDate} onChange={e => setForm(p => ({ ...p, commissionedDate: e.target.value }))} type="date" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="flex gap-2">
              <button type="submit" disabled={creating} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{creating ? 'Adding...' : 'Add Equipment'}</button>
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-background-100 text-foreground-600 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Asset #</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Manufacturer / Model</th>
              <th className="text-left px-4 py-3">Location</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Next Inspection</th>
              <th className="text-left px-4 py-3">Next Exam</th>
              <th className="text-right px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(eq => (
              <tr key={eq.id} className={`border-t border-background-200 hover:bg-background-50 ${['isolated', 'defect_reported'].includes(eq.status) ? 'bg-red-50/50' : ''}`}>
                <td className="px-4 py-3 font-medium text-foreground-800">{eq.assetNumber}</td>
                <td className="px-4 py-3 text-foreground-600 text-xs">{EQUIPMENT_TYPE_LABELS[eq.equipmentType] || eq.equipmentType}</td>
                <td className="px-4 py-3 text-foreground-600">{[eq.manufacturer, eq.model].filter(Boolean).join(' / ') || '—'}</td>
                <td className="px-4 py-3 text-foreground-600">{eq.location || '—'}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${statusColor(eq.status)}`}>{EQUIPMENT_STATUS_LABELS[eq.status] || eq.status}</span></td>
                <td className="px-4 py-3">{eq.nextInternalInspectionAt ? <span className={new Date(eq.nextInternalInspectionAt) < new Date() ? 'text-red-600 font-medium' : 'text-foreground-600'}>{new Date(eq.nextInternalInspectionAt).toLocaleDateString('en-GB')}</span> : <span className="text-foreground-400">—</span>}</td>
                <td className="px-4 py-3">{eq.nextStatutoryExaminationAt ? <span className={new Date(eq.nextStatutoryExaminationAt) < new Date() ? 'text-red-600 font-medium' : 'text-foreground-600'}>{new Date(eq.nextStatutoryExaminationAt).toLocaleDateString('en-GB')}</span> : <span className="text-foreground-400">—</span>}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/dashboard/safety/equipment/${eq.id}`} className="text-primary-600 hover:text-primary-800 text-sm font-medium whitespace-nowrap">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}