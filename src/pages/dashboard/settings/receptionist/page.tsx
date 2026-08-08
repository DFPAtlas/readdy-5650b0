import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getReceptionistSettings, saveReceptionistSettings, getReceptionistPhoneNumbers, getReceptionistEntitlement, requestReceptionistTrial } from '@/lib/dataClient';
import type { AIReceptionistSettings, GarageEntitlement, GaragePhoneNumber } from '@/types';
import { OPERATING_MODE_LABELS, BOOKING_MODE_LABELS } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function ReceptionistSettingsPage() {
  const [settings, setSettings] = useState<AIReceptionistSettings | null>(null);
  const [entitlement, setEntitlement] = useState<GarageEntitlement | null>(null);
  const [phoneNumbers, setPhoneNumbers] = useState<GaragePhoneNumber[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [requestingTrial, setRequestingTrial] = useState(false);

  const [form, setForm] = useState<Record<string, any>>({});

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [data, ent, phones] = await Promise.all([
          getReceptionistSettings(),
          getReceptionistEntitlement().catch(() => null),
          getReceptionistPhoneNumbers().catch(() => []),
        ]);
        setSettings(data.settings);
        setEntitlement(ent);
        setPhoneNumbers(phones);
        if (data.settings) {
          setForm({
            enabled: data.settings.enabled,
            operating_mode: data.settings.operatingMode,
            assistant_name: data.settings.assistantName,
            voice_key: data.settings.voiceKey || '',
            opening_script: data.settings.openingScript || '',
            disclosure_text: data.settings.disclosureText || '',
            record_calls: data.settings.recordCalls,
            transcript_retention_days: data.settings.transcriptRetentionDays,
            recording_retention_days: data.settings.recordingRetentionDays,
            transfer_number: data.settings.transferNumber || '',
            overflow_delay_seconds: data.settings.overflowDelaySeconds,
            max_call_seconds: data.settings.maxCallSeconds,
            booking_mode: data.settings.bookingMode,
            booking_duration_minutes: data.settings.bookingDurationMinutes,
            min_booking_notice_hours: data.settings.minBookingNoticeHours,
            max_advance_booking_days: data.settings.maxAdvanceBookingDays,
            courtesy_car_enabled: data.settings.courtesyCarEnabled,
            collection_delivery_enabled: data.settings.collectionDeliveryEnabled,
            emergency_escalation_number: data.settings.emergencyEscalationNumber || '',
            voicemail_enabled: data.settings.voicemailEnabled,
            follow_up_channel: data.settings.followUpChannel,
            call_summary_enabled: data.settings.callSummaryEnabled,
          });
        }
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      await saveReceptionistSettings(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRequestTrial() {
    setRequestingTrial(true);
    try {
      await requestReceptionistTrial();
      const ent = await getReceptionistEntitlement().catch(() => null);
      setEntitlement(ent);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setRequestingTrial(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Receptionist Settings</h1>
          <p className="text-sm text-foreground-600 mt-1">Configure your AI receptionist</p>
        </div>
        <Link to="/dashboard/receptionist" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">
          <i className="ri-arrow-left-line mr-1"></i>Dashboard
        </Link>
      </div>

      {/* Entitlement */}
      {(!entitlement || (entitlement.status !== 'active' && entitlement.status !== 'trial')) ? (
        <div className="bg-accent-50 border border-accent-200 rounded-xl p-5">
          <p className="text-sm font-medium text-accent-800 mb-2">No active AI Receptionist entitlement</p>
          <button onClick={handleRequestTrial} disabled={requestingTrial} className="px-4 py-2 text-sm font-medium rounded-md bg-accent-500 text-background-50 hover:bg-accent-600 transition-colors disabled:opacity-50 whitespace-nowrap">
            {requestingTrial ? 'Activating...' : 'Start 14-Day Free Trial'}
          </button>
        </div>
      ) : (
        <>
          {entitlement.status === 'trial' && (
            <div className="bg-accent-50 border border-accent-200 rounded-lg px-4 py-3 text-sm text-accent-800">
              Trial active — expires {entitlement.trialEndsAt ? new Date(entitlement.trialEndsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'soon'}
            </div>
          )}

          <div className="bg-background-50 border border-background-200 rounded-xl divide-y divide-background-200">
            {/* Basic Settings */}
            <div className="p-5 space-y-4">
              <h3 className="text-sm font-semibold text-foreground-950 font-heading">Basic</h3>

              <FormToggle label="Enable Receptionist" value={form.enabled} onChange={(v) => setForm({ ...form, enabled: v })} />

              <FormSelect label="Operating Mode" value={form.operating_mode} onChange={(v) => setForm({ ...form, operating_mode: v })} options={Object.entries(OPERATING_MODE_LABELS).map(([k, v]) => ({ value: k, label: v }))} />

              <FormInput label="Assistant Name" value={form.assistant_name} onChange={(v) => setForm({ ...form, assistant_name: v })} placeholder="e.g. GarageFlow Assistant" />

              <FormTextarea label="Opening Script" value={form.opening_script} onChange={(v) => setForm({ ...form, opening_script: v })} placeholder="Hello, you've reached [Garage Name]..." rows={3} />

              <FormTextarea label="AI Disclosure Text" value={form.disclosure_text} onChange={(v) => setForm({ ...form, disclosure_text: v })} placeholder="This call is handled by an automated assistant..." rows={2} />
            </div>

            {/* Booking Settings */}
            <div className="p-5 space-y-4">
              <h3 className="text-sm font-semibold text-foreground-950 font-heading">Booking</h3>

              <FormSelect label="Booking Mode" value={form.booking_mode} onChange={(v) => setForm({ ...form, booking_mode: v })} options={Object.entries(BOOKING_MODE_LABELS).map(([k, v]) => ({ value: k, label: v }))} />
              {form.booking_mode === 'controlled_auto_booking' && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
                  <i className="ri-alert-line mr-2"></i>
                  Auto-booking confirms slots immediately. Ensure your diary and service durations are accurate.
                </div>
              )}

              <FormInput type="number" label="Booking Duration (minutes)" value={form.booking_duration_minutes} onChange={(v) => setForm({ ...form, booking_duration_minutes: parseInt(v) || 60 })} />

              <FormInput type="number" label="Min Booking Notice (hours)" value={form.min_booking_notice_hours} onChange={(v) => setForm({ ...form, min_booking_notice_hours: parseInt(v) || 24 })} />

              <FormInput type="number" label="Max Advance Booking (days)" value={form.max_advance_booking_days} onChange={(v) => setForm({ ...form, max_advance_booking_days: parseInt(v) || 60 })} />

              <FormToggle label="Offer Courtesy Cars" value={form.courtesy_car_enabled} onChange={(v) => setForm({ ...form, courtesy_car_enabled: v })} />
              <FormToggle label="Offer Collection & Delivery" value={form.collection_delivery_enabled} onChange={(v) => setForm({ ...form, collection_delivery_enabled: v })} />
            </div>

            {/* Call Settings */}
            <div className="p-5 space-y-4">
              <h3 className="text-sm font-semibold text-foreground-950 font-heading">Call Handling</h3>

              <FormInput label="Transfer Number" value={form.transfer_number} onChange={(v) => setForm({ ...form, transfer_number: v })} placeholder="+44 7..." />
              <FormInput label="Emergency Escalation Number" value={form.emergency_escalation_number} onChange={(v) => setForm({ ...form, emergency_escalation_number: v })} placeholder="+44 7..." />
              <FormInput type="number" label="Overflow Delay (seconds)" value={form.overflow_delay_seconds} onChange={(v) => setForm({ ...form, overflow_delay_seconds: parseInt(v) || 20 })} />
              <FormInput type="number" label="Max Call Duration (seconds)" value={form.max_call_seconds} onChange={(v) => setForm({ ...form, max_call_seconds: parseInt(v) || 600 })} />
              <FormToggle label="Enable Voicemail" value={form.voicemail_enabled} onChange={(v) => setForm({ ...form, voicemail_enabled: v })} />
              <FormSelect label="Follow-up Channel" value={form.follow_up_channel} onChange={(v) => setForm({ ...form, follow_up_channel: v })} options={[{ value: 'email', label: 'Email' }, { value: 'sms', label: 'SMS' }, { value: 'both', label: 'Both' }, { value: 'none', label: 'None' }]} />
            </div>

            {/* Recording & Retention */}
            <div className="p-5 space-y-4">
              <h3 className="text-sm font-semibold text-foreground-950 font-heading">Recording & Retention</h3>

              <FormToggle label="Record Calls" value={form.record_calls} onChange={(v) => setForm({ ...form, record_calls: v })} />
              {form.record_calls && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
                  <i className="ri-information-line mr-2"></i>
                  You must inform callers that calls are recorded. Configure your disclosure text above.
                </div>
              )}
              <FormInput type="number" label="Transcript Retention (days)" value={form.transcript_retention_days} onChange={(v) => setForm({ ...form, transcript_retention_days: parseInt(v) || 90 })} />
              <FormInput type="number" label="Recording Retention (days)" value={form.recording_retention_days} onChange={(v) => setForm({ ...form, recording_retention_days: parseInt(v) || 30 })} />
              <FormToggle label="Generate Call Summaries" value={form.call_summary_enabled} onChange={(v) => setForm({ ...form, call_summary_enabled: v })} />
            </div>
          </div>

          {/* Phone Numbers */}
          <div className="bg-background-50 border border-background-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground-950 font-heading mb-3">Phone Numbers</h3>
            {phoneNumbers.length === 0 ? (
              <p className="text-sm text-foreground-500">No phone numbers configured. Add one in the telephony provider dashboard.</p>
            ) : (
              <div className="space-y-2">
                {phoneNumbers.map((pn) => (
                  <div key={pn.id} className="flex items-center justify-between py-2 px-3 bg-background-100 rounded-lg">
                    <div className="flex items-center gap-2">
                      <i className="ri-phone-line text-foreground-400"></i>
                      <span className="text-sm font-medium text-foreground-900">{pn.phoneNumber}</span>
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-background-200 text-foreground-600">{pn.status}</span>
                    </div>
                    <span className="text-xs text-foreground-500">{pn.provider}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Save */}
          <div className="flex items-center gap-4">
            <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 text-sm font-medium rounded-md bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors disabled:opacity-50 whitespace-nowrap">
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
            {saved && <span className="text-sm text-green-600 font-medium">Saved!</span>}
          </div>
        </>
      )}
    </div>
  );
}

function FormInput({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: any; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground-700 mb-1">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 placeholder:text-foreground-400" />
    </div>
  );
}

function FormTextarea({ label, value, onChange, placeholder, rows = 3 }: { label: string; value: any; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground-700 mb-1">{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} placeholder={placeholder} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none placeholder:text-foreground-400" />
    </div>
  );
}

function FormSelect({ label, value, onChange, options }: { label: string; value: any; onChange: (v: string) => void; options: Array<{ value: string; label: string }> }) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground-700 mb-1">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-3 py-2 text-sm border border-background-200 rounded-lg bg-background-50 text-foreground-900 focus:outline-none focus:ring-2 focus:ring-primary-300">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function FormToggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-foreground-700">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative w-10 h-5 rounded-full transition-colors ${value ? 'bg-primary-500' : 'bg-background-300'}`}
      >
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${value ? 'left-5' : 'left-0.5'}`} />
      </button>
    </div>
  );
}