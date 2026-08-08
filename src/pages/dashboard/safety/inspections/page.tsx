import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listWorkshopEquipment } from '@/lib/dataClient';
import { EQUIPMENT_TYPE_LABELS, EQUIPMENT_STATUS_LABELS } from '@/types/safety';
import { MOCK_WORKSHOP_EQUIPMENT } from '@/mocks/safetyData';

export default function InspectionsPage() {
  const [equipment, setEquipment] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listWorkshopEquipment()
      .then(d => setEquipment(d?.length ? d : MOCK_WORKSHOP_EQUIPMENT))
      .catch(() => setEquipment(MOCK_WORKSHOP_EQUIPMENT))
      .finally(() => setLoading(false));
  }, []);

  const dueEquipment = equipment.filter(e =>
    ['inspection_due', 'maintenance_due', 'awaiting_examination'].includes(e.status) ||
    (e.nextInternalInspectionAt && new Date(e.nextInternalInspectionAt) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))
  );

  const statutoryDue = equipment.filter(e => e.nextStatutoryExaminationAt && new Date(e.nextStatutoryExaminationAt) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
  const outOfService = equipment.filter(e => ['defect_reported', 'isolated', 'awaiting_repair', 'unavailable'].includes(e.status));

  if (loading) return <PageLoading />;

  return (
    <div className="space-y-5">
      <div>
        <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Inspections</h1>
        <p className="text-sm text-foreground-500 mt-1">Equipment inspections, statutory examinations and maintenance due or upcoming</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        <i className="ri-information-line mr-1"></i>
        A routine internal inspection or pre-use check is not a statutory thorough examination. Only authorised staff may record an external competent-person examination. Inspection intervals should be based on manufacturer instructions, competent advice and applicable requirements — do not rely on a single hard-coded interval for every equipment type.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-amber-700">{dueEquipment.length}</p>
          <p className="text-sm text-amber-600 mt-0.5">Inspections Due</p>
          <p className="text-xs text-amber-500 mt-1">Next 30 days</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-amber-700">{statutoryDue.length}</p>
          <p className="text-sm text-amber-600 mt-0.5">Statutory Exams Due</p>
          <p className="text-xs text-amber-500 mt-1">Next 30 days</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-red-700">{outOfService.length}</p>
          <p className="text-sm text-red-600 mt-0.5">Out of Service</p>
          <p className="text-xs text-red-500 mt-1">Inspection required</p>
        </div>
      </div>

      {dueEquipment.length === 0 ? (
        <div className="text-center py-12 text-foreground-400">
          <i className="ri-check-line text-4xl block mb-2"></i>
          <p>No inspections currently due.</p>
          <p className="text-sm">Records up to date.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-100 text-foreground-600 text-xs uppercase">
              <tr>
                <th className="text-left px-4 py-3">Asset #</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">Location</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Next Internal</th>
                <th className="text-left px-4 py-3">Next Statutory</th>
                <th className="text-right px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {dueEquipment.map(eq => (
                <tr key={eq.id} className="border-t border-background-200 hover:bg-background-50">
                  <td className="px-4 py-3 font-medium text-foreground-800">{eq.assetNumber}</td>
                  <td className="px-4 py-3 text-foreground-600 text-xs">{EQUIPMENT_TYPE_LABELS[eq.equipmentType] || eq.equipmentType}</td>
                  <td className="px-4 py-3 text-foreground-600 text-xs">{eq.location || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${['defect_reported', 'isolated', 'awaiting_repair'].includes(eq.status) ? 'bg-red-100 text-red-700' : eq.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {EQUIPMENT_STATUS_LABELS[eq.status] || eq.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {eq.nextInternalInspectionAt ? (
                      <span className={new Date(eq.nextInternalInspectionAt) < new Date() ? 'text-red-600 font-medium' : 'text-foreground-600'}>
                        {new Date(eq.nextInternalInspectionAt).toLocaleDateString('en-GB')}
                      </span>
                    ) : <span className="text-foreground-400">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    {eq.nextStatutoryExaminationAt ? (
                      <span className={new Date(eq.nextStatutoryExaminationAt) < new Date() ? 'text-red-600 font-medium' : 'text-foreground-600'}>
                        {new Date(eq.nextStatutoryExaminationAt).toLocaleDateString('en-GB')}
                      </span>
                    ) : <span className="text-foreground-400">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/dashboard/safety/equipment/${eq.id}`} className="text-primary-600 hover:text-primary-800 text-sm font-medium whitespace-nowrap">Inspect</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}