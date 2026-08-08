import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getEmergencyInfo, saveEmergencyInfo } from '@/lib/dataClient';
import { MOCK_EMERGENCY_INFO } from '@/mocks/safetyData';
import type { EmergencyInfo } from '@/types/safety';

export default function EmergencyPage() {
  const [info, setInfo] = useState<EmergencyInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    getEmergencyInfo()
      .then(d => {
        if (d?.siteAddress) {
          setInfo(d);
          setForm({ siteAddress: d.siteAddress || '', what3words: d.what3words || '', assemblyPoint: d.assemblyPoint || '', utilityIsolationInfo: d.utilityIsolationInfo || '', spillEquipmentLocation: d.spillEquipmentLocation || '', emergencyContacts: d.emergencyContacts || '', insurerContact: d.insurerContact || '', equipmentIsolationContacts: d.equipmentIsolationContacts || '', firstAiders: d.firstAiders || '', fireMarshals: d.fireMarshals || '', fireExtinguisherLocations: d.fireExtinguisherLocations || '' });
        } else {
          setInfo(MOCK_EMERGENCY_INFO);
          setForm({ siteAddress: MOCK_EMERGENCY_INFO.siteAddress || '', what3words: MOCK_EMERGENCY_INFO.what3words || '', assemblyPoint: MOCK_EMERGENCY_INFO.assemblyPoint || '', utilityIsolationInfo: MOCK_EMERGENCY_INFO.utilityIsolationInfo || '', spillEquipmentLocation: MOCK_EMERGENCY_INFO.spillEquipmentLocation || '', emergencyContacts: MOCK_EMERGENCY_INFO.emergencyContacts || '', insurerContact: MOCK_EMERGENCY_INFO.insurerContact || '', equipmentIsolationContacts: MOCK_EMERGENCY_INFO.equipmentIsolationContacts || '', firstAiders: MOCK_EMERGENCY_INFO.firstAiders || '', fireMarshals: MOCK_EMERGENCY_INFO.fireMarshals || '', fireExtinguisherLocations: MOCK_EMERGENCY_INFO.fireExtinguisherLocations || '' });
        }
      })
      .catch(() => {
        setInfo(MOCK_EMERGENCY_INFO);
        setForm({ siteAddress: MOCK_EMERGENCY_INFO.siteAddress || '', what3words: MOCK_EMERGENCY_INFO.what3words || '', assemblyPoint: MOCK_EMERGENCY_INFO.assemblyPoint || '', utilityIsolationInfo: MOCK_EMERGENCY_INFO.utilityIsolationInfo || '', spillEquipmentLocation: MOCK_EMERGENCY_INFO.spillEquipmentLocation || '', emergencyContacts: MOCK_EMERGENCY_INFO.emergencyContacts || '', insurerContact: MOCK_EMERGENCY_INFO.insurerContact || '', equipmentIsolationContacts: MOCK_EMERGENCY_INFO.equipmentIsolationContacts || '', firstAiders: MOCK_EMERGENCY_INFO.firstAiders || '', fireMarshals: MOCK_EMERGENCY_INFO.fireMarshals || '', fireExtinguisherLocations: MOCK_EMERGENCY_INFO.fireExtinguisherLocations || '' });
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveEmergencyInfo(form);
      setInfo(prev => ({ ...prev, ...form } as EmergencyInfo));
      setEditing(false);
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  }

  if (loading) return <PageLoading />;

  const fields: { key: string; label: string; multiline?: boolean; icon?: string }[] = [
    { key: 'siteAddress', label: 'Site Address', icon: 'ri-map-pin-line' },
    { key: 'what3words', label: 'What3Words / Location Note', icon: 'ri-compass-line' },
    { key: 'assemblyPoint', label: 'Assembly Point', icon: 'ri-flag-line', multiline: true },
    { key: 'firstAiders', label: 'First Aiders', icon: 'ri-heart-pulse-line', multiline: true },
    { key: 'fireMarshals', label: 'Fire Marshals', icon: 'ri-shield-flash-line', multiline: true },
    { key: 'fireExtinguisherLocations', label: 'Fire Extinguisher Locations', icon: 'ri-fire-line', multiline: true },
    { key: 'emergencyContacts', label: 'Emergency Contacts', icon: 'ri-phone-line', multiline: true },
    { key: 'insurerContact', label: 'Insurer Contact', icon: 'ri-building-line' },
    { key: 'utilityIsolationInfo', label: 'Utility Isolation Information', icon: 'ri-plug-line', multiline: true },
    { key: 'spillEquipmentLocation', label: 'Spill Equipment Location', icon: 'ri-drop-line' },
    { key: 'equipmentIsolationContacts', label: 'Equipment Isolation Contacts', icon: 'ri-tools-line', multiline: true },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Emergency Information</h1>
          <p className="text-sm text-foreground-500 mt-1">Quick-access emergency details for all authorised staff</p>
        </div>
        <button onClick={() => setEditing(!editing)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
          <i className={`${editing ? 'ri-close-line' : 'ri-edit-line'} mr-1`}></i>{editing ? 'Cancel' : 'Edit'}
        </button>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
        <i className="ri-shield-check-line mr-1"></i>
        Door codes, alarm codes and sensitive site-security details must not be stored on this page. Use role-controlled access for sensitive information.
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(f => (
              <div key={f.key} className={f.multiline ? 'md:col-span-2' : ''}>
                <label className="text-xs text-foreground-400 uppercase flex items-center gap-1 mb-1">
                  {f.icon && <i className={f.icon}></i>}{f.label}
                </label>
                {f.multiline ? (
                  <textarea value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} rows={3} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm font-mono text-xs" />
                ) : (
                  <input value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
                )}
              </div>
            ))}
          </div>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
            {saving ? 'Saving...' : 'Save Emergency Info'}
          </button>
        </form>
      ) : info ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map(f => {
            const val = (info as any)[f.key] || info[f.key as keyof EmergencyInfo];
            if (!val) return null;
            return (
              <div key={f.key} className={`bg-background-50 border border-background-200 rounded-lg p-4 ${f.multiline ? 'md:col-span-2' : ''}`}>
                <dt className="text-xs text-foreground-400 uppercase flex items-center gap-1 mb-1.5">
                  {f.icon && <i className={f.icon}></i>}{f.label}
                </dt>
                <dd className="text-sm text-foreground-800 whitespace-pre-wrap leading-relaxed">{String(val)}</dd>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 text-foreground-400">
          <i className="ri-fire-line text-4xl block mb-2"></i>
          <p>No emergency information configured yet.</p>
          <p className="text-sm">Click Edit to add emergency details for your workshop.</p>
        </div>
      )}
    </div>
  );
}