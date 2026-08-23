import { useState, useEffect } from 'react';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import Modal from '@/components/feature/Modal';
import { listWebhookEndpoints, createWebhookEndpoint, updateWebhookEndpoint, deleteWebhookEndpoint, rotateWebhookSecret, sendTestWebhook } from '@/lib/dataClient';
import type { WebhookEndpoint, WebhookEndpointCreateResponse } from '@/types/integration';
import {
  WEBHOOK_EVENTS, WEBHOOK_EVENT_LABELS, WEBHOOK_EVENT_CATEGORIES,
  WEBHOOK_ENDPOINT_STATUS_LABELS, WEBHOOK_ENDPOINT_STATUS_COLORS,
} from '@/types/integration';

export default function WebhooksPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newEndpoint, setNewEndpoint] = useState<WebhookEndpointCreateResponse | null>(null);
  const [rotatedSecret, setRotatedSecret] = useState<string | null>(null);

  const [formUrl, setFormUrl] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formEvents, setFormEvents] = useState<string[]>([]);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => { loadEndpoints(); }, []);

  async function loadEndpoints() {
    try { setLoading(true); setError(null); const data = await listWebhookEndpoints(); setEndpoints(data); }
    catch (e: any) { setError(e.message || 'Failed to load webhooks'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!formUrl.trim() || !formEvents.length) return;
    try {
      setFormSaving(true); setFormError(null);
      const result = await createWebhookEndpoint({ url: formUrl.trim(), description: formDesc.trim() || undefined, events: formEvents });
      setNewEndpoint(result);
      setShowCreate(false);
      resetForm();
      loadEndpoints();
    } catch (e: any) { setFormError(e.message || 'Failed to create endpoint'); }
    finally { setFormSaving(false); }
  }

  function resetForm() { setFormUrl(''); setFormDesc(''); setFormEvents([]); setFormError(null); }

  function toggleEvent(evt: string) {
    setFormEvents((prev) => prev.includes(evt) ? prev.filter((e) => e !== evt) : [...prev, evt]);
  }

  async function handlePauseToggle(ep: WebhookEndpoint) {
    const newStatus = ep.status === 'active' ? 'paused' : 'active';
    try { await updateWebhookEndpoint({ endpoint_id: ep.id, status: newStatus }); loadEndpoints(); }
    catch (e: any) { alert(e.message); }
  }

  async function handleDelete(epId: string) {
    if (!window.confirm('Delete this endpoint? It will stop receiving webhooks.')) return;
    try { await deleteWebhookEndpoint(epId); loadEndpoints(); } catch (e: any) { alert(e.message); }
  }

  async function handleRotateSecret(epId: string) {
    if (!window.confirm('Rotate the signing secret? The old secret will stop working.')) return;
    try { const result = await rotateWebhookSecret(epId); setRotatedSecret(result.signing_secret); loadEndpoints(); }
    catch (e: any) { alert(e.message); }
  }

  async function handleTest(epId: string) {
    try {
      await sendTestWebhook(epId);
      alert('Test event queued. Check the webhook logs for delivery status.');
    } catch (e: any) { alert(e.message); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadEndpoints} />;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Webhooks</h1>
          <p className="text-sm text-foreground-600 mt-1">Receive real-time event notifications at your HTTPS endpoints.</p>
        </div>
        <button onClick={() => { resetForm(); setShowCreate(true); }} className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 whitespace-nowrap cursor-pointer">
          <i className="ri-add-line mr-1.5"></i>Add Endpoint
        </button>
      </div>

      {/* New endpoint reveal */}
      {newEndpoint && (
        <div className="mb-6 p-5 rounded-lg border-2 border-green-300 bg-green-50">
          <div className="flex items-center gap-2 mb-3">
            <i className="ri-check-double-line text-green-700 text-lg"></i>
            <h2 className="text-base font-semibold text-green-900">Endpoint Created</h2>
          </div>
          <p className="text-sm text-green-800 mb-2">Copy this signing secret now. <strong>You won&apos;t be able to see it again.</strong></p>
          <div className="bg-white border border-green-200 rounded-md p-3 mb-3">
            <code className="text-sm font-mono text-foreground-950 break-all">{newEndpoint.signing_secret}</code>
          </div>
          <p className="text-xs text-green-700 mb-2">Use this secret to verify webhook signatures. See the documentation for verification details.</p>
          <div className="flex items-center gap-2">
            <button onClick={() => { navigator.clipboard.writeText(newEndpoint.signing_secret); }} className="px-3 py-1.5 rounded bg-green-600 text-white text-xs font-medium hover:bg-green-700 whitespace-nowrap cursor-pointer">
              <i className="ri-file-copy-line mr-1"></i>Copy Secret
            </button>
            <button onClick={() => setNewEndpoint(null)} className="text-xs text-green-700 hover:text-green-900 whitespace-nowrap cursor-pointer">Dismiss</button>
          </div>
        </div>
      )}

      {/* Rotated secret reveal */}
      {rotatedSecret && (
        <div className="mb-6 p-5 rounded-lg border-2 border-amber-300 bg-amber-50">
          <p className="text-sm text-amber-800 mb-2">New signing secret (copy now):</p>
          <code className="text-sm font-mono break-all bg-white border border-amber-200 rounded-md p-2 block mb-2">{rotatedSecret}</code>
          <button onClick={() => { navigator.clipboard.writeText(rotatedSecret); }} className="px-3 py-1.5 rounded bg-amber-600 text-white text-xs font-medium hover:bg-amber-700 whitespace-nowrap cursor-pointer mr-2">
            <i className="ri-file-copy-line mr-1"></i>Copy
          </button>
          <button onClick={() => setRotatedSecret(null)} className="text-xs text-amber-700 hover:text-amber-900 whitespace-nowrap cursor-pointer">Dismiss</button>
        </div>
      )}

      {endpoints.length === 0 ? (
        <div className="text-center py-16 text-foreground-500">
          <i className="ri-link text-4xl mb-3 block opacity-30"></i>
          <p className="text-sm">No webhook endpoints yet. Add one to start receiving events.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {endpoints.map((ep) => (
            <div key={ep.id} className="rounded-lg border border-background-200 bg-background-50 p-4">
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-foreground-950 text-sm truncate">{ep.description || 'Untitled Endpoint'}</h3>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${WEBHOOK_ENDPOINT_STATUS_COLORS[ep.status]}`}>
                      {WEBHOOK_ENDPOINT_STATUS_LABELS[ep.status]}
                    </span>
                  </div>
                  <code className="text-xs text-foreground-500 break-all block mb-1.5">{ep.url}</code>
                  <div className="flex flex-wrap gap-1">
                    {ep.events.map((evt) => (
                      <span key={evt} className="px-1.5 py-0.5 text-[10px] rounded bg-background-100 text-foreground-600">{WEBHOOK_EVENT_LABELS[evt]}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-foreground-400 mt-1.5">
                    {ep.last_success_at && <span className="text-green-600"><i className="ri-check-line mr-0.5"></i>Last success {new Date(ep.last_success_at).toLocaleDateString()}</span>}
                    {ep.last_error_at && <span className="text-red-600"><i className="ri-error-warning-line mr-0.5"></i>Last error {new Date(ep.last_error_at).toLocaleDateString()}</span>}
                    <span>Secret: {ep.signing_secret_prefix}</span>
                    <span>{ep.failure_count} failures</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button onClick={() => handleTest(ep.id)} className="px-2.5 py-1.5 text-xs text-foreground-600 hover:text-foreground-800 rounded hover:bg-background-100 whitespace-nowrap cursor-pointer" title="Send test event">
                    <i className="ri-send-plane-line mr-1"></i>Test
                  </button>
                  <button onClick={() => handlePauseToggle(ep)} className="px-2.5 py-1.5 text-xs text-foreground-600 hover:text-foreground-800 rounded hover:bg-background-100 whitespace-nowrap cursor-pointer">
                    {ep.status === 'active' ? 'Pause' : 'Resume'}
                  </button>
                  <button onClick={() => handleRotateSecret(ep.id)} className="px-2.5 py-1.5 text-xs text-foreground-600 hover:text-foreground-800 rounded hover:bg-background-100 whitespace-nowrap cursor-pointer">Rotate</button>
                  <button onClick={() => handleDelete(ep.id)} className="px-2.5 py-1.5 text-xs text-red-600 hover:text-red-700 rounded hover:bg-red-50 whitespace-nowrap cursor-pointer">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => { setShowCreate(false); resetForm(); }} title="Add Webhook Endpoint">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground-800 mb-1">Endpoint URL (HTTPS only)</label>
            <input type="url" value={formUrl} onChange={(e) => setFormUrl(e.target.value)} placeholder="https://your-server.com/webhooks/garageflow" className="w-full px-3 py-2 rounded-md border border-background-200 bg-white text-sm text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-800 mb-1">Description (optional)</label>
            <input type="text" value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="e.g. n8n workflow trigger" className="w-full px-3 py-2 rounded-md border border-background-200 bg-white text-sm text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-800 mb-2">Events to Subscribe</label>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {Object.entries(WEBHOOK_EVENT_CATEGORIES).map(([category, events]) => (
                <div key={category}>
                  <p className="text-xs font-medium text-foreground-500 mb-1">{category}</p>
                  <div className="grid grid-cols-2 gap-1">
                    {events.map((evt) => (
                      <label key={evt} className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs cursor-pointer ${formEvents.includes(evt) ? 'bg-accent-100 text-accent-800' : 'hover:bg-background-100 text-foreground-700'}`}>
                        <input type="checkbox" checked={formEvents.includes(evt)} onChange={() => toggleEvent(evt)} className="rounded" />
                        {WEBHOOK_EVENT_LABELS[evt]}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {formError && <p className="text-sm text-red-600">{formError}</p>}

          <div className="text-xs text-foreground-400 p-3 rounded bg-background-100">
            <p className="font-medium mb-1">Security requirements:</p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>Only HTTPS URLs are accepted</li>
              <li>Private/local IPs are blocked</li>
              <li>A unique signing secret will be generated for this endpoint</li>
              <li>Use the secret to verify HMAC-SHA256 signatures on incoming webhooks</li>
            </ul>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button onClick={() => { setShowCreate(false); resetForm(); }} className="px-4 py-2 text-sm text-foreground-600 hover:text-foreground-800 whitespace-nowrap cursor-pointer">Cancel</button>
            <button onClick={handleCreate} disabled={formSaving || !formUrl.trim() || !formEvents.length} className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer">
              {formSaving ? 'Creating...' : 'Create Endpoint'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}