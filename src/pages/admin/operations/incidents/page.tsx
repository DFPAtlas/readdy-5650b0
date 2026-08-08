import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listPlatformIncidents } from '@/lib/dataClient';
import { mockIncidents } from '@/mocks/operationsData';
import type { PlatformIncident } from '@/types/operations';
import { INCIDENT_SEVERITY_LABELS, INCIDENT_SEVERITY_COLORS, INCIDENT_STATUS_LABELS, INCIDENT_STATUS_COLORS } from '@/types/operations';

export default function OperationsIncidentsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [incidents, setIncidents] = useState<PlatformIncident[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => { loadIncidents(); }, []);

  async function loadIncidents() {
    try { setLoading(true); setError(null); const data = await listPlatformIncidents(); setIncidents(data && data.length > 0 ? data : mockIncidents); }
    catch (e: any) { setIncidents(mockIncidents); }
    finally { setLoading(false); }
  }

  const filtered = filter === 'all' ? incidents : filter === 'active' ? incidents.filter(i => ['investigating','identified','monitoring'].includes(i.status)) : incidents.filter(i => i.status === filter);

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <Link to="/admin/operations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Operations
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">Incident Management</h1>
            <p className="text-sm text-foreground-600 mt-1">Track, investigate and resolve platform incidents.</p>
          </div>
          <Link to="/admin/operations/incidents/new" className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors whitespace-nowrap cursor-pointer">
            <i className="ri-add-line"></i> New Incident
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'all', label: 'All' },
          { key: 'active', label: 'Active' },
          { key: 'investigating', label: 'Investigating' },
          { key: 'identified', label: 'Identified' },
          { key: 'monitoring', label: 'Monitoring' },
          { key: 'resolved', label: 'Resolved' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${filter === f.key ? 'bg-foreground-950 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200 cursor-pointer'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-background-100 flex items-center justify-center mx-auto mb-3">
            <i className="ri-shield-check-line text-2xl text-foreground-400"></i>
          </div>
          <p className="text-foreground-600 text-sm">No incidents matching this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(inc => (
            <Link key={inc.id} to={`/admin/operations/incidents/${inc.id}`} className="block rounded-lg border border-background-200 bg-background-50 p-5 hover:bg-background-100 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs text-foreground-500 font-mono">{inc.incidentReference}</span>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${INCIDENT_SEVERITY_COLORS[inc.severity]}`}>{INCIDENT_SEVERITY_LABELS[inc.severity]}</span>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${INCIDENT_STATUS_COLORS[inc.status]}`}>{INCIDENT_STATUS_LABELS[inc.status]}</span>
                  </div>
                  <p className="text-base font-semibold text-foreground-950 mt-1">{inc.title}</p>
                  <p className="text-sm text-foreground-600 mt-1 line-clamp-2">{inc.internalSummary}</p>
                  {inc.affectedComponents && inc.affectedComponents.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {inc.affectedComponents.map((comp, i) => (
                        <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-background-100 text-foreground-600">{comp}</span>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-foreground-500 mt-2">
                    Started {new Date(inc.startedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    {inc.incidentCommanderName && <span> — Commander: {inc.incidentCommanderName}</span>}
                  </p>
                </div>
                <div className="flex-shrink-0 text-foreground-400">
                  <i className="ri-arrow-right-s-line text-xl"></i>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}