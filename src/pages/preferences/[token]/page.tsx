import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { validatePreferenceToken, getCustomerPreferences, updateCustomerPreferences } from '@/lib/dataClientReminders';
import type { CustomerPreferencesData } from '@/types/reminders';
import Button from '@/components/base/Button';
import Toggle from '@/components/base/Toggle';

export default function PreferenceCentre() {
  const { token } = useParams<{ token: string }>();
  const [validating, setValidating] = useState(true);
  const [valid, setValid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenData, setTokenData] = useState<{ garageId: string; customerId: string; scope: string } | null>(null);
  const [prefs, setPrefs] = useState<CustomerPreferencesData | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [form, setForm] = useState({ emailServiceUpdates: true, smsServiceUpdates: false, emailMarketing: false, smsMarketing: false });

  useEffect(() => {
    if (!token) { setValidating(false); setError('No token provided.'); return; }
    validate();
  }, [token]);

  async function validate() {
    setValidating(true);
    try {
      const result = await validatePreferenceToken(token!);
      if (result.valid && result.token) {
        setValid(true);
        setTokenData(result.token);
        const p = await getCustomerPreferences(result.token.garageId, result.token.customerId);
        setPrefs(p);
        setForm({ emailServiceUpdates: p.emailServiceUpdates, smsServiceUpdates: p.smsServiceUpdates, emailMarketing: p.emailMarketing, smsMarketing: p.smsMarketing });
      } else {
        setError(result.reason || 'Invalid or expired link.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to validate your preferences link.');
    } finally {
      setValidating(false);
    }
  }

  async function handleSave() {
    if (!tokenData) return;
    setSaving(true); setSaveError(null);
    try {
      await updateCustomerPreferences(tokenData.garageId, tokenData.customerId, form);
      setSaved(true);
    } catch (err: any) {
      setSaveError(err.message);
    } finally { setSaving(false); }
  }

  if (validating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm text-foreground-500">Verifying your preferences link...</p>
        </div>
      </div>
    );
  }

  if (!valid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
        <div className="max-w-md w-full bg-background-50 border border-background-200 rounded-xl p-8 text-center">
          <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-error-warning-line text-xl text-red-600"></i>
          </div>
          <h1 className="text-lg font-bold text-foreground-950 mb-2">Link Not Available</h1>
          <p className="text-sm text-foreground-500 mb-6">{error || 'This preferences link is no longer valid. Please contact your garage for a new link.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4 py-8">
      <div className="max-w-md w-full bg-background-50 border border-background-200 rounded-xl p-8">
        <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="ri-notification-3-line text-xl text-primary-600"></i>
        </div>
        <h1 className="text-lg font-bold text-foreground-950 mb-1 text-center">Communication Preferences</h1>
        <p className="text-sm text-foreground-500 text-center mb-6">
          {prefs?.garageName || 'Your garage'}
        </p>

        {saved ? (
          <div className="text-center">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-check-line text-xl text-green-600"></i>
            </div>
            <p className="text-sm font-semibold text-green-700 mb-2">Preferences Updated</p>
            <p className="text-xs text-foreground-500">Your communication preferences have been saved. You can close this page.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              <div className="border border-background-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-foreground-900 mb-1">Service Reminders</h3>
                <p className="text-xs text-foreground-500 mb-3">Messages about MOT, service, bookings, and vehicle status.</p>
                <div className="space-y-3">
                  <Toggle label="Email reminders" checked={form.emailServiceUpdates} onChange={v => setForm({...form, emailServiceUpdates: v})} />
                  <Toggle label="SMS reminders" checked={form.smsServiceUpdates} onChange={v => setForm({...form, smsServiceUpdates: v})} />
                </div>
              </div>

              <div className="border border-background-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-foreground-900 mb-1">Marketing &amp; Offers</h3>
                <p className="text-xs text-foreground-500 mb-3">Seasonal promotions, special offers, and garage news.</p>
                <div className="space-y-3">
                  <Toggle label="Marketing email" checked={form.emailMarketing} onChange={v => setForm({...form, emailMarketing: v})} />
                  <Toggle label="Marketing SMS" checked={form.smsMarketing} onChange={v => setForm({...form, smsMarketing: v})} />
                </div>
              </div>
            </div>

            <p className="text-xs text-foreground-400 mb-4">
              You will still receive booking confirmations and essential transaction updates regardless of these settings.
            </p>

            {saveError && <p className="text-xs text-red-600 mb-3">{saveError}</p>}

            <Button variant="primary" onClick={handleSave} loading={saving} className="w-full">Save Preferences</Button>
          </>
        )}
      </div>
    </div>
  );
}