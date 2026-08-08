import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listCommunicationSuppressions } from '@/lib/dataClient';
import type { CommunicationSuppression } from '@/types';
import Button from '@/components/base/Button';

export default function CommunicationSettings() {
  const { user } = useAuth();
  const [suppressions, setSuppressions] = useState<CommunicationSuppression[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const data = await listCommunicationSuppressions(garageId);
      setSuppressions(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Communication Settings</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Email and SMS configuration, suppressions, and provider settings</p>
        </div>
        <Link to="/dashboard/communications" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
          <i className="ri-arrow-left-line" aria-hidden="true"></i> Communications
        </Link>
      </div>

      {/* Email Configuration */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-6 mb-6">
        <h2 className="text-base font-bold text-foreground-900 font-heading mb-1">Email Provider</h2>
        <p className="text-sm text-foreground-500 mb-4">Email delivery is handled through Resend. Configure your sending domain and API key in the Resend integration panel.</p>
        <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-md">
          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-green-100"><i className="ri-check-line text-green-600"></i></div>
          <div>
            <p className="text-sm font-medium text-green-800">Email configured</p>
            <p className="text-xs text-green-600">Resend integration is active for sending customer communications</p>
          </div>
        </div>
      </div>

      {/* SMS Configuration */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-6 mb-6">
        <h2 className="text-base font-bold text-foreground-900 font-heading mb-1">SMS Provider</h2>
        <p className="text-sm text-foreground-500 mb-4">SMS reminders are disabled until you configure a provider. Email reminders will continue to work normally.</p>
        <div className="flex items-center gap-3 p-3 bg-foreground-100 border border-background-300 rounded-md">
          <div className="w-8 h-8 flex items-center justify-center rounded-full bg-background-200"><i className="ri-error-warning-line text-foreground-500"></i></div>
          <div>
            <p className="text-sm font-medium text-foreground-700">SMS not configured</p>
            <p className="text-xs text-foreground-500">SMS provider not configured. Email reminders are still active.</p>
          </div>
        </div>
      </div>

      {/* Suppressions */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-6">
        <h2 className="text-base font-bold text-foreground-900 font-heading mb-1">Suppressed Recipients</h2>
        <p className="text-sm text-foreground-500 mb-4">Customers who have opted out or whose emails have bounced</p>

        {loading ? (
          <p className="text-sm text-foreground-500">Loading...</p>
        ) : error ? (
          <div className="text-sm text-red-600">{error} <Button variant="secondary" size="sm" onClick={loadData}>Retry</Button></div>
        ) : suppressions.length === 0 ? (
          <p className="text-sm text-foreground-500">No suppressions recorded.</p>
        ) : (
          <div className="space-y-2">
            {suppressions.map(s => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
                <div>
                  <p className="text-sm text-foreground-700 font-mono text-xs">{s.normalisedDestinationHash.substring(0, 16)}...</p>
                  <p className="text-xs text-foreground-500">{s.channel} · {s.reason || 'Unknown'} · {new Date(s.suppressedAt).toLocaleDateString('en-GB')}</p>
                </div>
                {s.liftedAt ? (
                  <span className="text-xs text-green-600 font-medium">Lifted</span>
                ) : (
                  <span className="text-xs text-red-600 font-medium">Active</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}