import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getPublicStatus } from '@/lib/dataClient';
import { mockPublicStatus } from '@/mocks/operationsData';
import type { PublicStatusData } from '@/types/operations';
import {
  SERVICE_STATUS_LABELS, SERVICE_STATUS_DOT_COLORS,
  INCIDENT_SEVERITY_LABELS, INCIDENT_STATUS_LABELS,
} from '@/types/operations';

export default function PublicStatusPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PublicStatusData | null>(null);

  useEffect(() => { loadStatus(); }, []);

  async function loadStatus() {
    try { setLoading(true); setError(null); const result = await getPublicStatus(); setData(result); }
    catch (e: any) { setData(mockPublicStatus); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;

  const d = data || mockPublicStatus;
  const overallDot = d.overallStatus === 'operational' ? 'bg-green-500' : d.overallStatus === 'degraded' ? 'bg-amber-500' : d.overallStatus === 'partial_outage' ? 'bg-orange-500' : 'bg-red-500';

  return (
    <div className="min-h-screen bg-background-50">
      {/* Header */}
      <header className="border-b border-background-200 bg-background-50">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-lg font-bold text-foreground-950 font-heading">GarageFlow</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-background-200 text-foreground-600">Status</span>
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${overallDot}`}></div>
            <h1 className="text-xl font-semibold text-foreground-950">
              {d.overallStatus === 'operational' ? 'All Systems Operational' : d.overallStatus === 'degraded' ? 'Some Systems Degraded' : d.overallStatus === 'partial_outage' ? 'Partial Service Outage' : 'Major Service Outage'}
            </h1>
          </div>
          <p className="text-xs text-foreground-500 mt-2">Last updated: {new Date(d.lastUpdated).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-6 py-8">
        {/* Active Incidents */}
        {d.activeIncidents.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-foreground-950 mb-4">Active Incidents</h2>
            <div className="space-y-4">
              {d.activeIncidents.map((inc, i) => (
                <div key={i} className={`rounded-lg border-2 p-5 ${inc.severity === 'sev1_critical' ? 'border-red-300 bg-red-50/50' : inc.severity === 'sev2_high' ? 'border-orange-300 bg-orange-50/50' : 'border-amber-200 bg-amber-50/30'}`}>
                  <div className="flex items-start gap-3 justify-between">
                    <div>
                      <p className="font-semibold text-foreground-950">{inc.title}</p>
                      <p className="text-xs text-foreground-500 mt-0.5">
                        {INCIDENT_STATUS_LABELS[inc.status]} — Started {new Date(inc.startedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className={`flex-shrink-0 px-2 py-0.5 text-xs rounded-full font-medium ${inc.severity === 'sev1_critical' ? 'bg-red-100 text-red-700' : inc.severity === 'sev2_high' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'}`}>
                      {INCIDENT_SEVERITY_LABELS[inc.severity]}
                    </span>
                  </div>
                  {inc.publicSummary && <p className="text-sm text-foreground-700 mt-3">{inc.publicSummary}</p>}
                  {inc.updates.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-background-200 pt-3">
                      {inc.updates.map((u, j) => (
                        <div key={j} className="text-sm text-foreground-600">
                          <span className="text-xs text-foreground-400">{new Date(u.postedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                          {u.publicMessage && <span className="ml-2">{u.publicMessage}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Components */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-foreground-950 mb-4">Service Components</h2>
          <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
            <div className="divide-y divide-background-200">
              {d.components.map((c, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-foreground-800">{c.name}</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${SERVICE_STATUS_DOT_COLORS[c.status]}`}></div>
                    <span className="text-sm text-foreground-600">{SERVICE_STATUS_LABELS[c.status]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scheduled Maintenance */}
        {d.scheduledMaintenance.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-foreground-950 mb-4">Scheduled Maintenance</h2>
            <div className="space-y-3">
              {d.scheduledMaintenance.map((m, i) => (
                <div key={i} className="rounded-lg border border-background-200 bg-background-50 p-4">
                  <p className="font-medium text-foreground-900">{m.title}</p>
                  <p className="text-sm text-foreground-500 mt-1">
                    {new Date(m.scheduledStartAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} — {new Date(m.scheduledEndAt).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  {m.publicDescription && <p className="text-sm text-foreground-600 mt-2">{m.publicDescription}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="text-center py-8 border-t border-background-200 mt-8">
          <p className="text-xs text-foreground-400">GarageFlow status page — showing public information only.</p>
          <Link to="/" className="text-xs text-foreground-500 hover:text-foreground-700 mt-1 inline-block">Return to GarageFlow</Link>
        </footer>
      </main>
    </div>
  );
}