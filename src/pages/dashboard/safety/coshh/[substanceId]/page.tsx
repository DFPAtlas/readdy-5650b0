import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getCOSHHSubstance, updateCOSHHSubstance } from '@/lib/dataClient';
import { COSHH_STATUS_LABELS } from '@/types/safety';
import { MOCK_COSHH_SUBSTANCES, MOCK_COSHH_LOCATIONS } from '@/mocks/safetyData';
import type { COSHHSubstance, COSHHLocationAssignment } from '@/types/safety';

export default function COSHHDetailPage() {
  const { substanceId } = useParams<{ substanceId: string }>();
  const [substance, setSubstance] = useState<COSHHSubstance | null>(null);
  const [locations, setLocations] = useState<COSHHLocationAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!substanceId) return;
    getCOSHHSubstance(substanceId)
      .then(d => {
        if (d?.substance) {
          setSubstance(d.substance);
          setLocations(d.locations || []);
          setStatus(d.substance.assessmentStatus);
        } else {
          const mock = MOCK_COSHH_SUBSTANCES.find(s => s.id === substanceId);
          setSubstance(mock || null);
          setLocations(MOCK_COSHH_LOCATIONS[substanceId] || []);
          if (mock) setStatus(mock.assessmentStatus);
        }
      })
      .catch(() => {
        const mock = MOCK_COSHH_SUBSTANCES.find(s => s.id === substanceId);
        setSubstance(mock || null);
        setLocations(MOCK_COSHH_LOCATIONS[substanceId] || []);
        if (mock) setStatus(mock.assessmentStatus);
      })
      .finally(() => setLoading(false));
  }, [substanceId]);

  async function handleStatusChange(newStatus: string) {
    if (!substanceId) return;
    setSaving(true);
    try {
      await updateCOSHHSubstance(substanceId, { assessmentStatus: newStatus });
      setStatus(newStatus);
      setSubstance(prev => prev ? { ...prev, assessmentStatus: newStatus as any } : null);
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (loading) return <PageLoading />;
  if (!substance) return <ErrorState message="Substance not found." />;

  const isReviewOverdue = substance.reviewDate && new Date(substance.reviewDate) < new Date();

  const sections: { icon: string; label: string; value: string | null | undefined }[] = [
    { icon: 'ri-building-line', label: 'Manufacturer', value: substance.manufacturer },
    { icon: 'ri-barcode-line', label: 'Product Code', value: substance.productCode },
    { icon: 'ri-truck-line', label: 'Supplier', value: substance.supplier },
    { icon: 'ri-information-line', label: 'How Used', value: substance.useDescription },
    { icon: 'ri-map-pin-line', label: 'Storage Location', value: substance.storageLocation },
    { icon: 'ri-error-warning-line', label: 'Hazard Summary', value: substance.hazardSummary },
    { icon: 'ri-lungs-line', label: 'Exposure Routes', value: substance.exposureRoutes },
    { icon: 'ri-shield-check-line', label: 'Required Controls', value: substance.requiredControls },
    { icon: 'ri-user-settings-line', label: 'Required PPE', value: substance.requiredPPE },
    { icon: 'ri-heart-pulse-line', label: 'First Aid', value: substance.firstAidSummary },
    { icon: 'ri-drop-line', label: 'Spill Response', value: substance.spillResponse },
    { icon: 'ri-delete-back-line', label: 'Disposal Guidance', value: substance.disposalGuidance },
    { icon: 'ri-alarm-warning-line', label: 'Emergency Action', value: substance.emergencyAction },
  ];

  return (
    <div className="space-y-5">
      <div>
        <Link to="/dashboard/safety/coshh" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>COSHH Register</Link>
        <div className="flex items-center justify-between mt-1">
          <div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">{substance.productName}</h1>
            <p className="text-sm text-foreground-500">
              {substance.assessmentStatus === 'review_due' && <span className="text-red-600 font-medium mr-2">Review overdue</span>}
              {substance.assessmentDate && <span>Assessed: {new Date(substance.assessmentDate).toLocaleDateString('en-GB')}</span>}
              {substance.reviewDate && <span className={isReviewOverdue ? 'text-red-600 font-medium ml-2' : 'ml-2'}>Review: {new Date(substance.reviewDate).toLocaleDateString('en-GB')}</span>}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xs px-2.5 py-1 rounded-full ${substance.assessmentStatus === 'approved' ? 'bg-green-100 text-green-700' : substance.assessmentStatus === 'review_due' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
              {COSHH_STATUS_LABELS[substance.assessmentStatus] || substance.assessmentStatus}
            </span>
            <select value={status} onChange={e => handleStatusChange(e.target.value)} disabled={saving} className="text-sm px-3 py-1.5 border border-background-300 rounded-md">
              {Object.entries(COSHH_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        <i className="ri-information-line mr-1"></i>
        The uploaded safety data sheet is supporting evidence and does not replace a workplace-specific COSHH assessment. This record must be reviewed against actual workplace use, quantities and exposure.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sections.map(s => s.value && (
          <div key={s.label} className={`bg-background-50 border border-background-200 rounded-lg p-4 ${s.label === 'Hazard Summary' || s.label === 'Emergency Action' ? 'md:col-span-2 border-l-4 border-l-red-300' : s.label === 'First Aid' ? 'md:col-span-2 border-l-4 border-l-green-300' : ''}`}>
            <dt className="text-xs text-foreground-400 uppercase flex items-center gap-1.5 mb-1.5">
              <i className={s.icon}></i>{s.label}
            </dt>
            <dd className="text-sm text-foreground-800 leading-relaxed">{s.value}</dd>
          </div>
        ))}
      </div>

      {substance.safetyDataSheetDate && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <dt className="text-xs text-foreground-400 uppercase mb-1">Safety Data Sheet</dt>
          <dd className="text-sm text-foreground-800">SDS dated: {new Date(substance.safetyDataSheetDate).toLocaleDateString('en-GB')}</dd>
        </div>
      )}

      {locations.length > 0 && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h3 className="font-semibold text-foreground-900 mb-3"><i className="ri-map-pin-line mr-1"></i>Storage Locations</h3>
          <div className="space-y-1">
            {locations.map(l => (
              <div key={l.id} className="flex items-center justify-between py-2 border-t border-background-200 text-sm">
                <span className="text-foreground-700"><i className="ri-checkbox-blank-circle-fill text-[6px] mr-2 text-primary-400"></i>{l.locationDescription}</span>
                {l.quantity && <span className="text-foreground-500 bg-background-100 px-2 py-0.5 rounded text-xs">{l.quantity}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}