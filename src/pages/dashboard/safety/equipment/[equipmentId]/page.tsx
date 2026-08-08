import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getWorkshopEquipment, updateWorkshopEquipment, createEquipmentInspection } from '@/lib/dataClient';
import { EQUIPMENT_TYPE_LABELS, EQUIPMENT_STATUS_LABELS, INSPECTION_TYPE_LABELS } from '@/types/safety';
import { MOCK_WORKSHOP_EQUIPMENT, MOCK_EQUIPMENT_INSPECTIONS } from '@/mocks/safetyData';
import type { WorkshopEquipment, EquipmentInspection } from '@/types/safety';

export default function EquipmentDetailPage() {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const [equipment, setEquipment] = useState<WorkshopEquipment | null>(null);
  const [inspections, setInspections] = useState<EquipmentInspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInspection, setShowInspection] = useState(false);
  const [inspForm, setInspForm] = useState({ inspectionType: 'internal_inspection', inspectionDate: new Date().toISOString().split('T')[0], outcome: 'pass', defectSummary: '', nextDueDate: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!equipmentId) return;
    getWorkshopEquipment(equipmentId)
      .then(d => {
        if (d?.equipment) {
          setEquipment(d.equipment);
          setInspections(d.inspections || []);
        } else {
          const mock = MOCK_WORKSHOP_EQUIPMENT.find(e => e.id === equipmentId);
          setEquipment(mock || null);
          setInspections(MOCK_EQUIPMENT_INSPECTIONS[equipmentId] || []);
        }
      })
      .catch(() => {
        const mock = MOCK_WORKSHOP_EQUIPMENT.find(e => e.id === equipmentId);
        setEquipment(mock || null);
        setInspections(MOCK_EQUIPMENT_INSPECTIONS[equipmentId] || []);
      })
      .finally(() => setLoading(false));
  }, [equipmentId]);

  async function handleStatusChange(newStatus: string) {
    if (!equipmentId) return;
    try {
      await updateWorkshopEquipment(equipmentId, { status: newStatus });
      setEquipment(prev => prev ? { ...prev, status: newStatus as any } : null);
    } catch (err: any) { setError(err.message); }
  }

  async function handleAddInspection(e: React.FormEvent) {
    e.preventDefault();
    if (!equipmentId) return;
    setSaving(true);
    try {
      const insp = await createEquipmentInspection({ equipmentId, ...inspForm });
      setInspections(prev => [insp, ...prev]);
      setShowInspection(false);
      setInspForm({ inspectionType: 'internal_inspection', inspectionDate: new Date().toISOString().split('T')[0], outcome: 'pass', defectSummary: '', nextDueDate: '' });
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (loading) return <PageLoading />;
  if (!equipment) return <ErrorState message="Equipment not found." />;

  const outcomeColor = (o: string) => o === 'pass' ? 'bg-green-100 text-green-700' : o === 'fail' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700';
  const isIsolated = ['defect_reported', 'isolated', 'awaiting_repair'].includes(equipment.status);
  const statusColor = isIsolated ? 'bg-red-100 text-red-700 border-red-200' : equipment.status === 'available' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-amber-100 text-amber-700 border-amber-200';

  return (
    <div className="space-y-5">
      <div>
        <Link to="/dashboard/safety/equipment" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Equipment Register</Link>
        <div className="flex items-center justify-between mt-1">
          <div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">{equipment.assetNumber}</h1>
            <p className="text-sm text-foreground-500">
              {EQUIPMENT_TYPE_LABELS[equipment.equipmentType] || equipment.equipmentType}
              {equipment.location && <span className="ml-2">— {equipment.location}</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full border ${statusColor}`}>
              {EQUIPMENT_STATUS_LABELS[equipment.status] || equipment.status}
            </span>
            <select value={equipment.status} onChange={e => handleStatusChange(e.target.value)} className="text-sm px-3 py-1.5 border border-background-300 rounded-md">
              {Object.entries(EQUIPMENT_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button onClick={() => setShowInspection(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
              <i className="ri-clipboard-line mr-1"></i>Add Inspection
            </button>
          </div>
        </div>
      </div>

      {isIsolated && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800 font-medium mb-1"><i className="ri-error-warning-line mr-1"></i>This equipment is currently isolated/unavailable.</p>
          <p className="text-xs text-red-700">Do not use this equipment until the return-to-service workflow has been completed by an authorised person. Equipment isolation blocks assignment in relevant workflows.</p>
        </div>
      )}

      <div className="bg-background-50 border border-background-200 rounded-lg p-4">
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {equipment.manufacturer && <div><dt className="text-xs text-foreground-400 uppercase">Manufacturer</dt><dd className="text-foreground-800 mt-0.5">{equipment.manufacturer}</dd></div>}
          {equipment.model && <div><dt className="text-xs text-foreground-400 uppercase">Model</dt><dd className="text-foreground-800 mt-0.5">{equipment.model}</dd></div>}
          {equipment.serialNumber && <div><dt className="text-xs text-foreground-400 uppercase">Serial Number</dt><dd className="text-foreground-800 mt-0.5">{equipment.serialNumber}</dd></div>}
          {equipment.safeWorkingLoad && <div><dt className="text-xs text-foreground-400 uppercase">SWL</dt><dd className="text-foreground-800 mt-0.5 font-medium">{equipment.safeWorkingLoad}</dd></div>}
          {equipment.commissionedDate && <div><dt className="text-xs text-foreground-400 uppercase">Commissioned</dt><dd className="text-foreground-800 mt-0.5">{new Date(equipment.commissionedDate).toLocaleDateString('en-GB')}</dd></div>}
          {equipment.responsibleName && <div><dt className="text-xs text-foreground-400 uppercase">Responsible Person</dt><dd className="text-foreground-800 mt-0.5">{equipment.responsibleName}</dd></div>}
          {equipment.nextInternalInspectionAt && (
            <div>
              <dt className="text-xs text-foreground-400 uppercase">Next Internal Inspection</dt>
              <dd className={`mt-0.5 ${new Date(equipment.nextInternalInspectionAt) < new Date() ? 'text-red-600 font-bold' : 'text-foreground-800'}`}>
                {new Date(equipment.nextInternalInspectionAt).toLocaleDateString('en-GB')}
              </dd>
            </div>
          )}
          {equipment.nextStatutoryExaminationAt && (
            <div>
              <dt className="text-xs text-foreground-400 uppercase">Next Statutory Exam</dt>
              <dd className={`mt-0.5 ${new Date(equipment.nextStatutoryExaminationAt) < new Date() ? 'text-red-600 font-bold' : 'text-foreground-800'}`}>
                {new Date(equipment.nextStatutoryExaminationAt).toLocaleDateString('en-GB')}
              </dd>
            </div>
          )}
          {equipment.nextServiceAt && (
            <div>
              <dt className="text-xs text-foreground-400 uppercase">Next Service</dt>
              <dd className={`mt-0.5 ${new Date(equipment.nextServiceAt) < new Date() ? 'text-red-600 font-bold' : 'text-foreground-800'}`}>
                {new Date(equipment.nextServiceAt).toLocaleDateString('en-GB')}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {showInspection && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h3 className="font-semibold text-foreground-900 mb-3">Record Inspection</h3>
          <form onSubmit={handleAddInspection} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select value={inspForm.inspectionType} onChange={e => setInspForm(p => ({ ...p, inspectionType: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                {Object.entries(INSPECTION_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input value={inspForm.inspectionDate} onChange={e => setInspForm(p => ({ ...p, inspectionDate: e.target.value }))} type="date" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select value={inspForm.outcome} onChange={e => setInspForm(p => ({ ...p, outcome: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                <option value="pass">Pass</option><option value="pass_with_notes">Pass with Notes</option><option value="fail">Fail</option>
              </select>
              <input value={inspForm.nextDueDate} onChange={e => setInspForm(p => ({ ...p, nextDueDate: e.target.value }))} type="date" placeholder="Next due" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            </div>
            <textarea value={inspForm.defectSummary} onChange={e => setInspForm(p => ({ ...p, defectSummary: e.target.value }))} placeholder="Defect summary / notes" rows={2} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="flex gap-2">
              <button type="submit" disabled={saving} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{saving ? 'Saving...' : 'Record Inspection'}</button>
              <button type="button" onClick={() => setShowInspection(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div>
        <h2 className="font-semibold text-foreground-900 mb-3">Inspection History ({inspections.length})</h2>
        {inspections.length === 0 ? (
          <p className="text-sm text-foreground-400 py-2">No inspections recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {inspections.map(i => (
              <div key={i.id} className={`bg-background-50 border rounded-lg p-3 flex items-center justify-between ${i.outcome === 'fail' ? 'border-red-200 bg-red-50/20' : 'border-background-200'}`}>
                <div>
                  <span className="text-sm font-medium text-foreground-800">{INSPECTION_TYPE_LABELS[i.inspectionType] || i.inspectionType}</span>
                  <span className="text-xs text-foreground-500 ml-2">{new Date(i.inspectionDate).toLocaleDateString('en-GB')}</span>
                  {i.performedByName && <span className="text-xs text-foreground-400 ml-2">by {i.performedByName}</span>}
                  {i.externalExaminerName && <span className="text-xs text-foreground-400 ml-2">— {i.externalExaminerName} ({i.externalCompany})</span>}
                  {i.defectSummary && <p className="text-xs text-foreground-600 mt-1">{i.defectSummary}</p>}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ml-2 ${outcomeColor(i.outcome)}`}>{i.outcome.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}