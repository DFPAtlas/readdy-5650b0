import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listWebhookEvents, listWebhookDeliveries, retryWebhookDelivery, listWebhookEndpoints } from '@/lib/dataClient';
import type { WebhookEvent, WebhookDelivery, WebhookEndpoint } from '@/types/integration';
import { WEBHOOK_EVENT_LABELS, WEBHOOK_EVENT_STATUS_LABELS, WEBHOOK_DELIVERY_STATUS_LABELS } from '@/types/integration';

export default function WebhookLogsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<WebhookEvent | null>(null);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [deliveriesLoading, setDeliveriesLoading] = useState(false);

  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => { loadData(); }, [filterStatus, filterType]);

  async function loadData() {
    try {
      setLoading(true); setError(null);
      const [evtData, epData] = await Promise.all([
        listWebhookEvents(filterStatus || undefined, filterType || undefined, 50, 0),
        listWebhookEndpoints(),
      ]);
      setEvents(evtData.events || []);
      setEndpoints(epData);
    } catch (e: any) { setError(e.message || 'Failed to load logs'); }
    finally { setLoading(false); }
  }

  async function loadDeliveries(eventId: string) {
    try {
      setDeliveriesLoading(true);
      const data = await listWebhookDeliveries(eventId);
      setDeliveries(data.deliveries || []);
    } catch (e: any) { /* ignore */ }
    finally { setDeliveriesLoading(false); }
  }

  function handleSelectEvent(evt: WebhookEvent) {
    setSelectedEvent(evt);
    loadDeliveries(evt.id);
  }

  async function handleRetry(deliveryId: string) {
    try { await retryWebhookDelivery(deliveryId); if (selectedEvent) loadDeliveries(selectedEvent.id); }
    catch (e: any) { alert(e.message); }
  }

  function getEndpointUrl(epId: string): string {
    return endpoints.find((e) => e.id === epId)?.url || epId.substring(0, 12) + '...';
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Webhook Logs</h1>
          <p className="text-sm text-foreground-600 mt-1">View event delivery history, retries and errors.</p>
        </div>
        <Link to="/dashboard/settings/developers/webhooks" className="px-4 py-2 rounded-md border border-background-200 text-sm font-medium hover:bg-background-100 whitespace-nowrap cursor-pointer">
          Manage Endpoints
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 rounded-md border border-background-200 bg-white text-sm text-foreground-950">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="delivered">Delivered</option>
          <option value="failed">Failed</option>
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 rounded-md border border-background-200 bg-white text-sm text-foreground-950">
          <option value="">All event types</option>
          {Object.entries(WEBHOOK_EVENT_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-16 text-foreground-500">
          <i className="ri-file-list-3-line text-4xl mb-3 block opacity-30"></i>
          <p className="text-sm">No webhook events yet. Events appear here when data changes trigger webhooks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Events list */}
          <div>
            <h2 className="text-sm font-semibold text-foreground-800 mb-2">Events</h2>
            <div className="space-y-1.5 max-h-[600px] overflow-y-auto">
              {events.map((evt) => (
                <button
                  key={evt.id}
                  onClick={() => handleSelectEvent(evt)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${selectedEvent?.id === evt.id ? 'border-accent-300 bg-accent-50' : 'border-background-200 bg-background-50 hover:bg-background-100'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground-800">{WEBHOOK_EVENT_LABELS[evt.event_type as keyof typeof WEBHOOK_EVENT_LABELS] || evt.event_type}</span>
                    <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${evt.status === 'delivered' ? 'bg-green-100 text-green-700' : evt.status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {WEBHOOK_EVENT_STATUS_LABELS[evt.status]}
                    </span>
                  </div>
                  <p className="text-[11px] text-foreground-400 mt-1">{new Date(evt.created_at).toLocaleString()}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Delivery details */}
          <div>
            <h2 className="text-sm font-semibold text-foreground-800 mb-2">Delivery Attempts</h2>
            {!selectedEvent ? (
              <div className="text-center py-16 text-foreground-400 text-sm border border-background-200 rounded-lg">
                Select an event to view deliveries
              </div>
            ) : deliveriesLoading ? (
              <div className="text-center py-8"><PageLoading /></div>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {deliveries.length === 0 ? (
                  <div className="text-sm text-foreground-400 p-4 border border-background-200 rounded-lg">No deliveries recorded</div>
                ) : (
                  deliveries.map((del) => (
                    <div key={del.id} className="p-3 rounded-lg border border-background-200 bg-background-50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-foreground-800">Attempt #{del.attempt_number}</span>
                        <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${del.status === 'success' ? 'bg-green-100 text-green-700' : del.status === 'failed' || del.status === 'permanent_failure' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                          {WEBHOOK_DELIVERY_STATUS_LABELS[del.status]}
                        </span>
                      </div>
                      <p className="text-[11px] text-foreground-500 truncate">{getEndpointUrl(del.webhook_endpoint_id)}</p>
                      <div className="flex items-center gap-3 text-[11px] text-foreground-400 mt-1">
                        {del.http_status && <span>HTTP {del.http_status}</span>}
                        {del.duration_ms != null && <span>{del.duration_ms}ms</span>}
                        <span>{new Date(del.created_at).toLocaleString()}</span>
                      </div>
                      {del.error_message && (
                        <p className="text-[11px] text-red-600 mt-1 truncate">{del.error_message}</p>
                      )}
                      {del.response_summary && (
                        <p className="text-[11px] text-foreground-500 mt-1 truncate">{del.response_summary}</p>
                      )}
                      {del.status === 'failed' && del.next_retry_at && (
                        <p className="text-[11px] text-amber-600 mt-1">Retry after {new Date(del.next_retry_at).toLocaleString()}</p>
                      )}
                      {(del.status === 'failed' || del.status === 'permanent_failure') && (
                        <button onClick={() => handleRetry(del.id)} className="mt-2 text-xs text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap cursor-pointer">
                          <i className="ri-refresh-line mr-1"></i>Retry
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}