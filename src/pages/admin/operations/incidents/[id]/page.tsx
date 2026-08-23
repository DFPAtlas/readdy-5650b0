import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getPlatformIncident, addIncidentUpdate, resolvePlatformIncident } from '@/lib/dataClient';
import { mockIncidents, mockIncidentUpdates } from '@/mocks/operationsData';
import type { PlatformIncident, IncidentUpdate } from '@/types/operations';
import { INCIDENT_SEVERITY_LABELS, INCIDENT_SEVERITY_COLORS, INCIDENT_STATUS_LABELS, INCIDENT_STATUS_COLORS } from '@/types/operations';

export default function OperationsIncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [incident, setIncident] = useState<PlatformIncident | null>(null);
  const [updates, setUpdates] = useState<IncidentUpdate[]>([]);
  const [newUpdate, setNewUpdate] = useState('');
  const [publicNewUpdate, setPublicNewUpdate] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [resolveLoading, setResolveLoading] = useState(false);
  const [resolutionSummary, setResolutionSummary] = useState('');

  useEffect(() => { if (id) loadIncident(); }, [id]);

  async function loadIncident() {
    try {
      setLoading(true); setError(null);
      if (!id) return;
      const data = await getPlatformIncident(id);
      if (data && data.incident) {
        setIncident(data.incident);
        setUpdates(data.updates || []);
      } else {
        const mock = mockIncidents.find(i => i.id === id);
        if (mock) { setIncident(mock); setUpdates(mockIncidentUpdates.filter(u => u.incidentId === id)); }
        else setError('Incident not found');
      }
    } catch (e: any) {
      const mock = mockIncidents.find(i => i.id === id);
      if (mock) { setIncident(mock); setUpdates(mockIncidentUpdates.filter(u => u.incidentId === id)); }
      else setError(e.message || 'Failed to load incident');
    } finally { setLoading(false); }
  }

  async function handleAddUpdate() {
    if (!id || !newUpdate.trim()) return;
    setSubmitLoading(true);
    try {
      await addIncidentUpdate({ incidentId: id, internalMessage: newUpdate, publicMessage: publicNewUpdate || null, publicVisible: !!publicNewUpdate });
      setNewUpdate(''); setPublicNewUpdate('');
      await loadIncident();
    } catch (e: any) { /* silently fallback */ }
    finally { setSubmitLoading(false); }
  }

  async function handleResolve() {
    if (!id || !resolutionSummary.trim()) return;
    setResolveLoading(true);
    try {
      if (resolvePlatformIncident) await resolvePlatformIncident(id, resolutionSummary);
      await loadIncident();
    } catch (e: any) { /* silently fallback */ }
    finally { setResolveLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error || !incident) return <ErrorState message={error || 'Not found'} onRetry={loadIncident} />;

  const isActive = ['investigating','identified','monitoring'].includes(incident.status);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Link to="/admin/operations/incidents" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Incidents
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">{incident.title}</h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-sm text-foreground-500 font-mono">{incident.incidentReference}</span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${INCIDENT_SEVERITY_COLORS[incident.severity]}`}>{INCIDENT_SEVERITY_LABELS[incident.severity]}</span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${INCIDENT_STATUS_COLORS[incident.status]}`}>{INCIDENT_STATUS_LABELS[incident.status]}</span>
            </div>
          </div>
          {isActive && (
            <button
              onClick={() => document.getElementById('resolve-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 rounded-md bg-primary-600 text-background-50 text-sm font-medium hover:bg-primary-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              Resolve Incident
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-lg border border-background-200 bg-background-50 p-5">
            <h2 className="font-semibold text-foreground-950 mb-3">Internal Summary</h2>
            <p className="text-sm text-foreground-700 whitespace-pre-wrap">{incident.internalSummary || 'No internal summary.'}</p>
          </div>

          {incident.publicSummary && (
            <div className="rounded-lg border border-accent-200 bg-accent-50 p-5">
              <h2 className="font-semibold text-foreground-950 mb-3 flex items-center gap-2">
                <i className="ri-eye-line text-accent-600"></i> Public Summary
              </h2>
              <p className="text-sm text-foreground-700">{incident.publicSummary}</p>
            </div>
          )}

          {incident.rootCauseSummary && (
            <div className="rounded-lg border border-background-200 bg-background-50 p-5">
              <h2 className="font-semibold text-foreground-950 mb-2">Root Cause</h2>
              <p className="text-sm text-foreground-700 whitespace-pre-wrap">{incident.rootCauseSummary}</p>
            </div>
          )}

          {incident.correctiveActions && (
            <div className="rounded-lg border border-background-200 bg-background-50 p-5">
              <h2 className="font-semibold text-foreground-950 mb-2">Corrective Actions</h2>
              <p className="text-sm text-foreground-700 whitespace-pre-wrap">{incident.correctiveActions}</p>
            </div>
          )}

          {/* Timeline */}
          <div className="rounded-lg border border-background-200 bg-background-50 p-5">
            <h2 className="font-semibold text-foreground-950 mb-4">Timeline</h2>
            {updates.length === 0 ? (
              <p className="text-sm text-foreground-500">No updates recorded.</p>
            ) : (
              <div className="space-y-0">
                {updates.map((u, i) => (
                  <div key={i} className="flex gap-3 pb-4 relative">
                    {i < updates.length - 1 && <div className="absolute left-[7px] top-7 bottom-0 w-px bg-background-200"></div>}
                    <div className="w-[15px] h-[15px] rounded-full bg-background-300 flex-shrink-0 mt-0.5"></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-foreground-700">{u.postedByName || 'System'}</span>
                        <span className="text-xs text-foreground-500">{new Date(u.postedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        {u.publicVisible && <span className="px-1.5 py-0.5 text-[10px] rounded bg-accent-100 text-accent-700">Public</span>}
                      </div>
                      <p className="text-sm text-foreground-700">{u.internalMessage}</p>
                      {u.publicMessage && u.publicVisible && (
                        <p className="text-xs text-accent-700 mt-1 bg-accent-50 p-2 rounded">Public: {u.publicMessage}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add update form */}
            {isActive && (
              <div className="mt-4 border-t border-background-200 pt-4">
                <h3 className="text-sm font-semibold text-foreground-800 mb-3">Post Update</h3>
                <textarea
                  value={newUpdate}
                  onChange={e => setNewUpdate(e.target.value)}
                  placeholder="Internal update..."
                  rows={3}
                  maxLength={1000}
                  className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:border-background-300 resize-none"
                />
                <input
                  type="text"
                  value={publicNewUpdate}
                  onChange={e => setPublicNewUpdate(e.target.value)}
                  placeholder="Public-facing message (optional)..."
                  maxLength={500}
                  className="w-full mt-2 rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:border-background-300"
                />
                <button onClick={handleAddUpdate} disabled={submitLoading || !newUpdate.trim()} className="mt-3 px-4 py-2 rounded-md bg-foreground-950 text-background-50 text-sm font-medium hover:bg-foreground-800 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer">
                  {submitLoading ? 'Posting...' : 'Post Update'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="rounded-lg border border-background-200 bg-background-50 p-5">
            <h3 className="text-sm font-semibold text-foreground-800 mb-3">Details</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-foreground-500">Severity</dt><dd className="text-foreground-800 font-medium">{INCIDENT_SEVERITY_LABELS[incident.severity].split(' — ')[0]}</dd></div>
              <div className="flex justify-between"><dt className="text-foreground-500">Status</dt><dd className="text-foreground-800">{INCIDENT_STATUS_LABELS[incident.status]}</dd></div>
              <div className="flex justify-between"><dt className="text-foreground-500">Detected</dt><dd className="text-foreground-800">{new Date(incident.detectedAt).toLocaleDateString('en-GB')}</dd></div>
              {incident.acknowledgedAt && <div className="flex justify-between"><dt className="text-foreground-500">Acknowledged</dt><dd className="text-foreground-800">{new Date(incident.acknowledgedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</dd></div>}
              {incident.resolvedAt && <div className="flex justify-between"><dt className="text-foreground-500">Resolved</dt><dd className="text-foreground-800">{new Date(incident.resolvedAt).toLocaleString('en-GB')}</dd></div>}
              {incident.incidentCommanderName && <div className="flex justify-between"><dt className="text-foreground-500">Commander</dt><dd className="text-foreground-800">{incident.incidentCommanderName}</dd></div>}
              <div className="flex justify-between"><dt className="text-foreground-500">Public</dt><dd className="text-foreground-800">{incident.publicVisible ? 'Yes' : 'No'}</dd></div>
            </dl>
          </div>

          {incident.affectedComponents && incident.affectedComponents.length > 0 && (
            <div className="rounded-lg border border-background-200 bg-background-50 p-5">
              <h3 className="text-sm font-semibold text-foreground-800 mb-3">Affected Components</h3>
              <div className="flex flex-wrap gap-1">
                {incident.affectedComponents.map((c, i) => (
                  <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-background-100 text-foreground-600">{c}</span>
                ))}
              </div>
            </div>
          )}

          {incident.impactScope && (
            <div className="rounded-lg border border-background-200 bg-background-50 p-5">
              <h3 className="text-sm font-semibold text-foreground-800 mb-2">Impact Scope</h3>
              <p className="text-sm text-foreground-600">{incident.impactScope}</p>
            </div>
          )}
        </div>
      </div>

      {/* Resolution section */}
      {isActive && (
        <div id="resolve-section" className="rounded-lg border-2 border-primary-200 bg-primary-50/50 p-6">
          <h2 className="text-lg font-semibold text-primary-800 mb-3">Resolve Incident</h2>
          <p className="text-sm text-foreground-600 mb-4">Resolving a SEV1 or SEV2 incident requires a resolution summary and corrective actions.</p>
          <textarea
            value={resolutionSummary}
            onChange={e => setResolutionSummary(e.target.value)}
            placeholder="Resolution summary and corrective actions..."
            rows={3}
            maxLength={2000}
            className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:border-green-300 resize-none"
          />
          <button onClick={handleResolve} disabled={resolveLoading || !resolutionSummary.trim()} className="mt-3 px-4 py-2 rounded-md bg-primary-600 text-background-50 text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer">
            {resolveLoading ? 'Resolving...' : 'Resolve Incident'}
          </button>
        </div>
      )}
    </div>
  );
}