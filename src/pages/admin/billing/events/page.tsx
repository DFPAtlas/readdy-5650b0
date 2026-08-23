import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import { adminRetryWebhookEvent } from '@/lib/dataClient';
import { supabase } from '@/lib/supabase';
import type { BillingWebhookEvent } from '@/types';

export default function AdminBillingEvents() {
  const [events, setEvents] = useState<BillingWebhookEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await supabase.from('billing_webhook_events').select('*').order('received_at', { ascending: false }).limit(100);
      setEvents(data || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }

  async function handleRetry(eventId: string) {
    setActionMsg(null);
    try {
      await adminRetryWebhookEvent(eventId);
      setActionMsg('Event queued for retry');
      loadEvents();
    } catch (e: any) {
      setActionMsg('Failed: ' + e.message);
    }
  }

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <Link to="/admin/billing" className="text-sm text-foreground-500 hover:text-foreground-700 inline-flex items-center gap-1 mb-2 cursor-pointer">
          <i className="ri-arrow-left-line"></i> Back to Admin
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Webhook Events</h1>
        <p className="text-sm text-foreground-600 mt-1">Stripe platform billing webhook processing log</p>
      </div>

      {error && <div className="mb-4 p-4 bg-accent-50 border border-accent-200 rounded-lg text-sm text-accent-700">{error}</div>}
      {actionMsg && <div className="mb-4 p-3 bg-accent-50 border border-accent-200 rounded-lg text-sm text-accent-700">{actionMsg}</div>}

      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-background-100 border-b border-background-200">
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Event ID</th>
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Type</th>
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Object</th>
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Status</th>
                <th className="text-left py-2 px-3 text-foreground-500 font-medium">Received</th>
                <th className="text-right py-2 px-3 text-foreground-500 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-foreground-500">No webhook events found</td>
                </tr>
              ) : (
                events.map((evt) => (
                  <tr key={evt.id} className="border-b border-background-100 last:border-0">
                    <td className="py-2 px-3 text-foreground-600 font-mono text-xs">{evt.stripeEventId.slice(-16)}</td>
                    <td className="py-2 px-3 text-foreground-600">{evt.eventType || '—'}</td>
                    <td className="py-2 px-3 text-foreground-500 font-mono text-xs">{evt.objectId?.slice(-12) || '—'}</td>
                    <td className="py-2 px-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${evt.processingStatus === 'processed' ? 'bg-primary-100 text-primary-700' : evt.processingStatus === 'failed' ? 'bg-accent-100 text-accent-700' : 'bg-secondary-100 text-secondary-700'}`}>
                        {evt.processingStatus}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-foreground-500 text-xs">{new Date(evt.receivedAt).toLocaleString('en-GB')}</td>
                    <td className="py-2 px-3 text-right">
                      {evt.processingStatus !== 'processed' && (
                        <button onClick={() => handleRetry(evt.id)} className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap cursor-pointer">Retry</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}