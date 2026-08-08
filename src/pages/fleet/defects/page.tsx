import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { listFleetPortalDefects, createFleetPortalDefect, listFleetPortalVehicles } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetDefectReport, FleetVehicle } from '@/types/fleet';
import {
  FLEET_DEFECT_STATUS_LABELS,
  FLEET_DEFECT_SEVERITY_LABELS,
  FLEET_DEFECT_CATEGORY_LABELS,
  FLEET_DEFECT_SEVERITY_COLORS,
} from '@/types/fleet';
import { isSafetyCriticalDefect, SAFETY_CRITICAL_WARNING_MESSAGE, DEFECT_DISCLAIMER } from '@/mocks/fleetDefectData';

type DefectSeverity = 'low' | 'medium' | 'high' | 'safety_critical';

interface DefectFormData {
  vehicleId: string;
  currentMileage: string;
  category: string;
  severity: DefectSeverity;
  description: string;
  warningLights: string;
  vehicleDriveableAnswer: boolean | null;
  preferredContact: string;
  vehicleLocation: string;
}

const INITIAL_FORM: DefectFormData = {
  vehicleId: '',
  currentMileage: '',
  category: 'other',
  severity: 'medium',
  description: '',
  warningLights: '',
  vehicleDriveableAnswer: null,
  preferredContact: '',
  vehicleLocation: '',
};

export default function FleetPortalDefectsPage() {
  const [defects, setDefects] = useState<FleetDefectReport[]>([]);
  const [vehicles, setVehicles] = useState<FleetVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<DefectFormData>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submittedDefect, setSubmittedDefect] = useState<FleetDefectReport | null>(null);
  const [showSafetyWarning, setShowSafetyWarning] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      setLoading(true);
      setError('');
      const [d, v] = await Promise.all([listFleetPortalDefects(), listFleetPortalVehicles()]);
      setDefects(d);
      setVehicles(v);
      if (v.length === 1) setForm(prev => ({ ...prev, vehicleId: v[0].vehicleId }));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const isFormCritical = useMemo(() => {
    if (form.severity === 'safety_critical') return true;
    return false;
  }, [form.severity, form.category]);

  function updateField<K extends keyof DefectFormData>(key: K, value: DefectFormData[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  function canSubmit(): boolean {
    if (!form.vehicleId) return false;
    if (!form.description.trim()) return false;
    if (form.vehicleDriveableAnswer === null) return false;
    return true;
  }

  async function handleSubmit() {
    if (!canSubmit()) return;

    // Show safety warning for critical defects before submitting
    if (isFormCritical && !showSafetyWarning) {
      setShowSafetyWarning(true);
      return;
    }

    try {
      setSubmitting(true);
      const created = await createFleetPortalDefect({
        vehicleId: form.vehicleId,
        category: form.category,
        severity: form.severity,
        description: form.description,
        vehicleDriveableAnswer: form.vehicleDriveableAnswer,
        currentMileage: form.currentMileage ? parseInt(form.currentMileage) : undefined,
        warningLights: form.warningLights || undefined,
        preferredContact: form.preferredContact || undefined,
        vehicleLocation: form.vehicleLocation || undefined,
      });

      setSubmittedDefect(created);
      setShowForm(false);
      setShowSafetyWarning(false);
      setForm(INITIAL_FORM);
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  function dismissSubmitted() {
    setSubmittedDefect(null);
  }

  if (loading) return <PageLoading />;
  if (error) return (
    <div className="max-w-3xl mx-auto p-4 md:p-6">
      <div className="p-6 rounded-lg bg-red-50 border border-red-200">
        <p className="text-red-700 font-medium">Could not load defects</p>
        <p className="text-red-600 text-sm mt-1">{error}</p>
        <button onClick={load} className="mt-3 inline-flex items-center gap-1 px-4 py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors">
          <i className="ri-refresh-line" aria-hidden="true"></i> Try Again
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-3xl mx-auto p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <Link to="/fleet" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block">
            <i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Defect Reports</h1>
          <p className="text-sm text-foreground-600 mt-1">Report vehicle defects and track their resolution</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setShowSafetyWarning(false); }}
          className="whitespace-nowrap inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors"
        >
          <i className={showForm ? 'ri-close-line' : 'ri-add-line'} aria-hidden="true"></i>
          {showForm ? 'Cancel' : 'Report Defect'}
        </button>
      </div>

      {/* Disclaimer */}
      <div className="p-3 rounded-md bg-background-100 border border-background-200 text-xs text-foreground-500 leading-relaxed">
        <i className="ri-information-line mr-1 inline-block" aria-hidden="true"></i>
        {DEFECT_DISCLAIMER}
      </div>

      {/* Submitted Confirmation */}
      {submittedDefect && (
        <div className={`p-5 rounded-lg border-2 ${isSafetyCriticalDefect(submittedDefect) ? 'border-red-400 bg-red-50' : 'border-green-400 bg-green-50'}`}>
          <div className="flex items-start gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${isSafetyCriticalDefect(submittedDefect) ? 'bg-red-100' : 'bg-green-100'}`}>
              {isSafetyCriticalDefect(submittedDefect) ? (
                <i className="ri-alert-fill text-red-600 text-lg" aria-hidden="true"></i>
              ) : (
                <i className="ri-check-line text-green-600 text-lg" aria-hidden="true"></i>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className={`font-semibold ${isSafetyCriticalDefect(submittedDefect) ? 'text-red-800' : 'text-green-800'}`}>
                {isSafetyCriticalDefect(submittedDefect) ? 'Safety-Critical Defect Reported' : 'Defect Report Submitted'}
              </h3>
              <p className={`text-sm mt-1 ${isSafetyCriticalDefect(submittedDefect) ? 'text-red-700' : 'text-green-700'}`}>
                Your report has been logged and the garage has been notified.
              </p>
              {isSafetyCriticalDefect(submittedDefect) && (
                <div className="mt-3 p-3 rounded-md bg-red-100 border border-red-300">
                  <p className="text-sm font-medium text-red-800 mb-2">{SAFETY_CRITICAL_WARNING_MESSAGE}</p>
                  <p className="text-xs text-red-700">
                    <strong>What to expect:</strong> The fleet manager and relevant garage contacts have been notified urgently.
                    Do not attempt to move or use this vehicle until you have received explicit confirmation that it has been inspected and cleared.
                  </p>
                </div>
              )}
              <button
                onClick={dismissSubmitted}
                className="mt-4 text-sm font-medium text-foreground-600 hover:text-foreground-800 underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Form */}
      {showForm && (
        <div className="p-5 rounded-lg bg-background-50 border border-background-200 space-y-5">
          <h3 className="font-semibold text-foreground-900 text-base">New Defect Report</h3>

          {/* Vehicle & Mileage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">
                Vehicle <span className="text-red-500">*</span>
              </label>
              <select
                value={form.vehicleId}
                onChange={e => updateField('vehicleId', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
              >
                <option value="">Select vehicle</option>
                {vehicles.map(v => (
                  <option key={v.vehicleId} value={v.vehicleId}>
                    {(v as any).vehicles?.registration || v.registration || v.vehicleId}
                    {v.fleetNumber ? ` (Fleet #${v.fleetNumber})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Current Mileage</label>
              <div className="relative">
                <input
                  type="number"
                  value={form.currentMileage}
                  onChange={e => updateField('currentMileage', e.target.value)}
                  placeholder="e.g. 78500"
                  className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-foreground-400">miles</span>
              </div>
            </div>
          </div>

          {/* Category & Severity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">
                Defect Category <span className="text-red-500">*</span>
              </label>
              <select
                value={form.category}
                onChange={e => updateField('category', e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
              >
                {Object.entries(FLEET_DEFECT_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">
                Severity <span className="text-red-500">*</span>
              </label>
              <select
                value={form.severity}
                onChange={e => updateField('severity', e.target.value as DefectSeverity)}
                className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
              >
                {Object.entries(FLEET_DEFECT_SEVERITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
              {isFormCritical && (
                <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                  <i className="ri-alert-fill" aria-hidden="true"></i>
                  Reporting a safety-critical defect will trigger an urgent notification
                </p>
              )}
            </div>
          </div>

          {/* Warning Lights */}
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Warning Lights on Dashboard</label>
            <input
              type="text"
              value={form.warningLights}
              onChange={e => updateField('warningLights', e.target.value)}
              placeholder="e.g. ABS warning, engine management light, brake system warning"
              className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={e => updateField('description', e.target.value)}
              rows={4}
              maxLength={500}
              className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300 resize-none"
              placeholder="Describe the defect in detail — what you noticed, when it started, any sounds, smells, or changes in how the vehicle drives..."
            />
            <p className="text-xs text-foreground-400 mt-1 text-right">{form.description.length}/500</p>
          </div>

          {/* Driveable */}
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-2">
              Does the vehicle appear driveable? <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="driveable"
                  checked={form.vehicleDriveableAnswer === true}
                  onChange={() => updateField('vehicleDriveableAnswer', true)}
                  className="w-4 h-4 text-primary-500 focus:ring-primary-400"
                />
                <span className="text-sm text-foreground-700">Yes</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="driveable"
                  checked={form.vehicleDriveableAnswer === false}
                  onChange={() => updateField('vehicleDriveableAnswer', false)}
                  className="w-4 h-4 text-primary-500 focus:ring-primary-400"
                />
                <span className="text-sm text-foreground-700">No — vehicle should not be driven</span>
              </label>
            </div>
          </div>

          {/* Contact & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Preferred Contact</label>
              <input
                type="text"
                value={form.preferredContact}
                onChange={e => updateField('preferredContact', e.target.value)}
                placeholder="e.g. 07700 900123 or driver@company.com"
                className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Current Vehicle Location</label>
              <input
                type="text"
                value={form.vehicleLocation}
                onChange={e => updateField('vehicleLocation', e.target.value)}
                placeholder="e.g. Depot A, Birmingham"
                className="w-full px-3 py-2 rounded-md border border-background-200 bg-background-50 text-sm text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
              />
            </div>
          </div>

          {/* Photo/Video Note */}
          <div className="p-3 rounded-md bg-background-100 border border-background-200 text-xs text-foreground-500">
            <i className="ri-image-add-line mr-1 inline-block" aria-hidden="true"></i>
            Photos or videos of the defect can be submitted by contacting the garage directly or through your fleet manager. Media attachments help technicians assess the issue before the vehicle arrives.
          </div>

          {/* Safety Warning Overlay */}
          {showSafetyWarning && (
            <div className="p-4 rounded-lg bg-red-50 border-2 border-red-300">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <i className="ri-alert-fill text-red-600" aria-hidden="true"></i>
                </div>
                <div>
                  <h4 className="font-semibold text-red-800 text-sm">Safety-Critical Defect Confirmation</h4>
                  <p className="text-sm text-red-700 mt-1">{SAFETY_CRITICAL_WARNING_MESSAGE}</p>
                  <p className="text-xs text-red-600 mt-2">
                    By submitting this report, you confirm that:
                  </p>
                  <ul className="text-xs text-red-600 mt-1 space-y-0.5 list-disc pl-4">
                    <li>The vehicle should not be driven until inspected</li>
                    <li>The garage and fleet manager will be notified urgently</li>
                    <li>This system does not provide a diagnosis or determine roadworthiness</li>
                  </ul>
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="whitespace-nowrap inline-flex items-center gap-2 px-4 py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      {submitting ? (
                        <>Submitting...</>
                      ) : (
                        <><i className="ri-alert-fill" aria-hidden="true"></i> I Understand — Submit Report</>
                      )}
                    </button>
                    <button
                      onClick={() => setShowSafetyWarning(false)}
                      className="whitespace-nowrap px-4 py-2 rounded-md text-sm font-medium text-foreground-600 border border-background-200 hover:bg-background-100 transition-colors"
                    >
                      Go Back
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Submit buttons */}
          {!showSafetyWarning && (
            <div className="flex gap-3 pt-1">
              <button
                onClick={handleSubmit}
                disabled={submitting || !canSubmit()}
                className="whitespace-nowrap px-4 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Defect Report'}
              </button>
              <button
                onClick={() => { setShowForm(false); setForm(INITIAL_FORM); }}
                className="whitespace-nowrap px-4 py-2.5 rounded-md text-sm font-medium text-foreground-600 border border-background-200 hover:bg-background-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Defect List */}
      {!defects.length && !showForm ? (
        <EmptyState
          title="No defect reports yet"
          message="When defects are reported, they will appear here. Use the button above to submit a new report."
        />
      ) : defects.length > 0 ? (
        <div className="space-y-3">
          {defects.map(d => {
            const critical = isSafetyCriticalDefect(d);
            return (
              <div
                key={d.id}
                className={`rounded-lg border p-4 ${critical ? 'border-red-300 bg-red-50/50' : 'border-background-200 bg-background-50'}`}
              >
                {/* Status & Severity Row */}
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {critical && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                      <i className="ri-alert-fill text-xs" aria-hidden="true"></i> URGENT
                    </span>
                  )}
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${FLEET_DEFECT_SEVERITY_COLORS[d.severity]}`}>
                    {FLEET_DEFECT_SEVERITY_LABELS[d.severity]}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">
                    {FLEET_DEFECT_STATUS_LABELS[d.status]}
                  </span>
                  <span className="text-xs text-foreground-500">
                    {FLEET_DEFECT_CATEGORY_LABELS[d.category] || d.category}
                  </span>
                </div>

                {/* Vehicle */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-background-200 flex items-center justify-center flex-shrink-0">
                    <i className="ri-car-line text-foreground-600 text-sm" aria-hidden="true"></i>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground-900">
                      {(d as any).vehicles?.registration || d.registration || 'Unknown Vehicle'}
                    </p>
                    {d.fleetNumber && (
                      <p className="text-xs text-foreground-500">Fleet #{d.fleetNumber}</p>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-foreground-700 mb-3 leading-relaxed">{d.description}</p>

                {/* Metadata */}
                <div className="flex items-center gap-4 text-xs text-foreground-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <i className="ri-calendar-line" aria-hidden="true"></i>
                    {new Date(d.reportedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {' at '}
                    {new Date(d.reportedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {d.reporterName && (
                    <span className="flex items-center gap-1">
                      <i className="ri-user-line" aria-hidden="true"></i>
                      {d.reporterName}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <i className="ri-car-washing-line" aria-hidden="true"></i>
                    {d.vehicleDriveableAnswer ? 'Driveable' : 'Not driveable'}
                  </span>
                  {d.status === 'booking_requested' && (
                    <span className="flex items-center gap-1 text-primary-600 font-medium">
                      <i className="ri-calendar-check-line" aria-hidden="true"></i>
                      Booking requested
                    </span>
                  )}
                </div>

                {/* Safety-critical message on card */}
                {critical && d.status === 'submitted' && (
                  <div className="mt-3 p-3 rounded-md bg-red-100 border border-red-200 text-xs text-red-700 leading-relaxed">
                    <strong>Safety notice:</strong> This defect has been marked as safety-critical. The vehicle should remain parked until a technician has assessed it. The garage and fleet manager have been notified.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}