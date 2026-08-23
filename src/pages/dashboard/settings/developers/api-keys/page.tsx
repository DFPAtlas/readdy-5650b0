import { useState, useEffect } from 'react';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import Modal from '@/components/feature/Modal';
import { listApiKeys, createApiKey, revokeApiKey, rotateApiKey, pauseApiKey, resumeApiKey } from '@/lib/dataClient';
import type { ApiKey, ApiKeyCreateResponse } from '@/types/integration';
import {
  API_KEY_SCOPES, API_KEY_SCOPE_LABELS, HIGH_RISK_SCOPES,
  API_KEY_STATUS_LABELS, API_KEY_STATUS_COLORS,
} from '@/types/integration';

export default function ApiKeysPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newKey, setNewKey] = useState<ApiKeyCreateResponse | null>(null);
  const [rotatedKey, setRotatedKey] = useState<{ prefix: string; secret: string } | null>(null);

  const [formName, setFormName] = useState('');
  const [formScopes, setFormScopes] = useState<string[]>([]);
  const [formExpiry, setFormExpiry] = useState('');
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => { loadKeys(); }, []);

  async function loadKeys() {
    try { setLoading(true); setError(null); const data = await listApiKeys(); setKeys(data); }
    catch (e: any) { setError(e.message || 'Failed to load API keys'); }
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!formName.trim() || !formScopes.length) return;
    const hasHighRisk = formScopes.some((s) => HIGH_RISK_SCOPES.includes(s as any));
    if (hasHighRisk) {
      const ok = window.confirm('This key includes high-risk write scopes which can modify data. Are you sure you want to proceed?');
      if (!ok) return;
    }
    try {
      setFormSaving(true); setFormError(null);
      const result = await createApiKey({
        name: formName.trim(),
        scopes: formScopes,
        expires_at: formExpiry || undefined,
      });
      setNewKey(result);
      setShowCreate(false);
      resetForm();
      loadKeys();
    } catch (e: any) { setFormError(e.message || 'Failed to create key'); }
    finally { setFormSaving(false); }
  }

  function resetForm() {
    setFormName(''); setFormScopes([]); setFormExpiry(''); setFormError(null);
  }

  function toggleScope(scope: string) {
    setFormScopes((prev) => prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]);
  }

  async function handleRevoke(keyId: string) {
    if (!window.confirm('Revoke this key? It will stop working immediately.')) return;
    try { await revokeApiKey(keyId); loadKeys(); } catch (e: any) { alert(e.message); }
  }

  async function handleRotate(keyId: string) {
    if (!window.confirm('Rotate this key? The old key will stop working immediately.')) return;
    try { const result = await rotateApiKey(keyId); setRotatedKey(result); loadKeys(); } catch (e: any) { alert(e.message); }
  }

  async function handlePause(keyId: string) {
    try { await pauseApiKey(keyId); loadKeys(); } catch (e: any) { alert(e.message); }
  }

  async function handleResume(keyId: string) {
    try { await resumeApiKey(keyId); loadKeys(); } catch (e: any) { alert(e.message); }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadKeys} />;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">API Keys</h1>
          <p className="text-sm text-foreground-600 mt-1">Create scoped keys for programmatic access to your garage data.</p>
        </div>
        <button onClick={() => { resetForm(); setShowCreate(true); }} className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 whitespace-nowrap cursor-pointer">
          <i className="ri-add-line mr-1.5"></i>Create Key
        </button>
      </div>

      {/* New key reveal */}
      {newKey && (
        <div className="mb-6 p-5 rounded-lg border-2 border-green-300 bg-green-50">
          <div className="flex items-center gap-2 mb-3">
            <i className="ri-check-double-line text-green-700 text-lg"></i>
            <h2 className="text-base font-semibold text-green-900">API Key Created</h2>
          </div>
          <p className="text-sm text-green-800 mb-3">Copy this key now. <strong>You won&apos;t be able to see it again.</strong></p>
          <div className="bg-white border border-green-200 rounded-md p-3 mb-3">
            <code className="text-sm font-mono text-foreground-950 break-all">{newKey.secret}</code>
          </div>
          <div className="flex items-center gap-3 text-xs text-green-700">
            <span>Prefix: <code>{newKey.prefix}</code></span>
            <span>Scopes: {newKey.scopes.join(', ')}</span>
          </div>
          <button onClick={() => { navigator.clipboard.writeText(newKey.secret); }} className="mt-3 px-3 py-1.5 rounded bg-green-600 text-white text-xs font-medium hover:bg-green-700 whitespace-nowrap cursor-pointer">
            <i className="ri-file-copy-line mr-1"></i>Copy to Clipboard
          </button>
          <button onClick={() => setNewKey(null)} className="mt-3 ml-2 text-xs text-green-700 hover:text-green-900 whitespace-nowrap cursor-pointer">Dismiss</button>
        </div>
      )}

      {/* Rotated key reveal */}
      {rotatedKey && (
        <div className="mb-6 p-5 rounded-lg border-2 border-amber-300 bg-amber-50">
          <div className="flex items-center gap-2 mb-3">
            <i className="ri-refresh-line text-amber-700 text-lg"></i>
            <h2 className="text-base font-semibold text-amber-900">Key Rotated</h2>
          </div>
          <p className="text-sm text-amber-800 mb-3">The old key stops working now. Copy the new key.</p>
          <div className="bg-white border border-amber-200 rounded-md p-3 mb-3">
            <code className="text-sm font-mono text-foreground-950 break-all">{rotatedKey.secret}</code>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { navigator.clipboard.writeText(rotatedKey.secret); }} className="px-3 py-1.5 rounded bg-amber-600 text-white text-xs font-medium hover:bg-amber-700 whitespace-nowrap cursor-pointer">
              <i className="ri-file-copy-line mr-1"></i>Copy
            </button>
            <button onClick={() => setRotatedKey(null)} className="text-xs text-amber-700 hover:text-amber-900 whitespace-nowrap cursor-pointer">Dismiss</button>
          </div>
        </div>
      )}

      {keys.length === 0 ? (
        <div className="text-center py-16 text-foreground-500">
          <i className="ri-key-2-line text-4xl mb-3 block opacity-30"></i>
          <p className="text-sm">No API keys yet. Create one to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {keys.map((k) => (
            <div key={k.id} className="rounded-lg border border-background-200 bg-background-50 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium text-foreground-950 text-sm truncate">{k.name}</h3>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${API_KEY_STATUS_COLORS[k.status]}`}>
                    {API_KEY_STATUS_LABELS[k.status]}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-foreground-500">
                  <code className="bg-background-100 px-1.5 py-0.5 rounded">{k.prefix}...{k.last_four}</code>
                  {k.scopes.map((s) => (
                    <span key={s} className="bg-background-100 px-1.5 py-0.5 rounded text-foreground-600">{API_KEY_SCOPE_LABELS[s]}</span>
                  ))}
                </div>
                <div className="flex items-center gap-4 text-xs text-foreground-400 mt-1.5">
                  <span>Created {new Date(k.created_at).toLocaleDateString()}</span>
                  {k.last_used_at && <span>Last used {new Date(k.last_used_at).toLocaleDateString()}</span>}
                  {k.expires_at && <span>Expires {new Date(k.expires_at).toLocaleDateString()}</span>}
                  {k.usage_count > 0 && <span>{k.usage_count} requests</span>}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {k.status === 'active' && (
                  <>
                    <button onClick={() => handlePause(k.id)} className="px-2.5 py-1.5 text-xs text-foreground-600 hover:text-foreground-800 rounded hover:bg-background-100 whitespace-nowrap cursor-pointer">Pause</button>
                    <button onClick={() => handleRotate(k.id)} className="px-2.5 py-1.5 text-xs text-foreground-600 hover:text-foreground-800 rounded hover:bg-background-100 whitespace-nowrap cursor-pointer">Rotate</button>
                    <button onClick={() => handleRevoke(k.id)} className="px-2.5 py-1.5 text-xs text-red-600 hover:text-red-700 rounded hover:bg-red-50 whitespace-nowrap cursor-pointer">Revoke</button>
                  </>
                )}
                {k.status === 'paused' && (
                  <button onClick={() => handleResume(k.id)} className="px-2.5 py-1.5 text-xs text-green-600 hover:text-green-700 rounded hover:bg-green-50 whitespace-nowrap cursor-pointer">Resume</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => { setShowCreate(false); resetForm(); }} title="Create API Key">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground-800 mb-1">Key Name</label>
            <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. n8n Automation" className="w-full px-3 py-2 rounded-md border border-background-200 bg-white text-sm text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-800 mb-2">Scopes</label>
            <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto">
              {API_KEY_SCOPES.map((scope) => (
                <label key={scope} className={`flex items-center gap-2 px-2.5 py-2 rounded text-xs cursor-pointer transition-colors ${formScopes.includes(scope) ? 'bg-primary-100 text-primary-800' : 'hover:bg-background-100 text-foreground-700'}`}>
                  <input type="checkbox" checked={formScopes.includes(scope)} onChange={() => toggleScope(scope)} className="rounded" />
                  <span>{API_KEY_SCOPE_LABELS[scope]}</span>
                  {HIGH_RISK_SCOPES.includes(scope) && <span className="text-[10px] text-amber-600 font-medium ml-auto">High risk</span>}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-800 mb-1">Expiry (optional)</label>
            <input type="date" value={formExpiry} onChange={(e) => setFormExpiry(e.target.value)} className="w-full px-3 py-2 rounded-md border border-background-200 bg-white text-sm text-foreground-950 focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>

          {formError && <p className="text-sm text-red-600">{formError}</p>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button onClick={() => { setShowCreate(false); resetForm(); }} className="px-4 py-2 text-sm text-foreground-600 hover:text-foreground-800 whitespace-nowrap cursor-pointer">Cancel</button>
            <button onClick={handleCreate} disabled={formSaving || !formName.trim() || !formScopes.length} className="px-4 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer">
              {formSaving ? 'Creating...' : 'Create Key'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}