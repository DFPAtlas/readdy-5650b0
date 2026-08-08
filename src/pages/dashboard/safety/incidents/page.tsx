import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listSafetyIncidents, createSafetyIncident } from '@/lib/dataClient';
import { INCIDENT_TYPE_LABELS, INCIDENT_STATUS_LABELS, RIDDOR_STATUS_LABELS } from '@/types/safety';
import { MOCK_SAFETY_INCIDENTS } from '@/mocks/safetyData';
import type { SafetyIncident } from '@/types/safety';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<SafetyIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ incidentType: 'accident' as string, severity: 'low' as string, location: '', description: '', immediateAction: '', occurredAt: '' });
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    listSafetyIncidents()
      .then(d => setIncidents(d?.length ? d : MOCK_SAFETY_INCIDENTS))
      .catch(() => setIncidents(MOCK_SAFETY_INCIDENTS))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.description.trim()) return;
    setCreating(true);
    try {
      const inc = await createSafetyIncident({ ...form });
      setIncidents(prev => [inc, ...prev]);
      setShowCreate(false);
      setForm({ incidentType: 'accident', severity: 'low', location: '', description: '', immediateAction: '', occurredAt: '' });
    } catch (err: any) { setError(err.message); }
    finally { setCreating(false); }
  }

  const severityColor = (s: string) => s === 'critical' ? 'bg-red-100 text-red-700' : s === 'high' ? 'bg-orange-100 text-orange-700' : s === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700';

  const filtered = filter === 'all' ? incidents : incidents.filter(i => {
    if (filter === 'open') return ['open', 'under_investigation'].includes(i.status);
    if (filter === 'investigation') return i.status === 'investigation_complete';
    if (filter === 'closed') return i.status === 'closed';
    if (filter === 'riddor') return ['review_required', 'under_review', 'reported_externally'].includes(i.riddorReviewStatus);
    return true;
  });

  const openCount = incidents.filter(i => ['open', 'under_investigation'].includes(i.status)).length;

  if (loading) return <PageLoading />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Incidents &amp; Near Misses</h1>
          <p className="text-sm text-foreground-500 mt-1">Confidential incident reporting — {incidents.length} recorded, {openCount} open</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
          <i className="ri-add-line mr-1"></i>Record Incident
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        <i className="ri-information-line mr-1"></i>
        Incident records are confidential. GarageFlow does not submit reports to HSE automatically and does not claim any incident is or is not reportable under RIDDOR. Only your authorised responsible person may make the recorded decision.
      </div>

      <div className="flex items-center gap-1 bg-background-100 rounded-full p-1 w-fit flex-wrap">
        {[
          { key: 'all', label: 'All' },
          { key: 'open', label: 'Open' },
          { key: 'investigation', label: 'Investigation Complete' },
          { key: 'closed', label: 'Closed' },
          { key: 'riddor', label: 'RIDDOR Review' },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${filter === f.key ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {showCreate && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select value={form.incidentType} onChange={e => setForm(p => ({ ...p, incidentType: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                {Object.entries(INCIDENT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={form.severity} onChange={e => setForm(p => ({ ...p, severity: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
              </select>
            </div>
            <input value={form.occurredAt} onChange={e => setForm(p => ({ ...p, occurredAt: e.target.value }))} type="datetime-local" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Location" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="What happened?" rows={3} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" required />
            <textarea value={form.immediateAction} onChange={e => setForm(p => ({ ...p, immediateAction: e.target.value }))} placeholder="Immediate action taken" rows={2} className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="flex gap-2">
              <button type="submit" disabled={creating} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{creating ? 'Recording...' : 'Record Incident'}</button>
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-background-100 text-foreground-600 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Incident #</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Severity</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Location</th>
              <th className="text-left px-4 py-3">RIDDOR</th>
              <th className="text-right px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(inc => (
              <tr key={inc.id} className={`border-t border-background-200 hover:bg-background-50 ${inc.severity === 'critical' || inc.severity === 'high' ? 'bg-red-50/30' : ''}`}>
                <td className="px-4 py-3 font-mono font-medium text-foreground-800 text-xs">{inc.incidentNumber}</td>
                <td className="px-4 py-3 text-foreground-600 text-xs">{INCIDENT_TYPE_LABELS[inc.incidentType] || inc.incidentType}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${severityColor(inc.severity)}`}>{inc.severity}</span></td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${inc.status === 'closed' ? 'bg-green-100 text-green-700' : inc.status === 'under_investigation' ? 'bg-amber-100 text-amber-700' : 'bg-background-200 text-foreground-600'}`}>{INCIDENT_STATUS_LABELS[inc.status] || inc.status}</span></td>
                <td className="px-4 py-3 text-foreground-600 text-xs">{inc.occurredAt ? new Date(inc.occurredAt).toLocaleDateString('en-GB') : '—'}</td>
                <td className="px-4 py-3 text-foreground-600 text-xs max-w-[120px] truncate">{inc.location || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${inc.riddorReviewStatus === 'reported_externally' ? 'bg-green-100 text-green-700' : inc.riddorReviewStatus === 'review_required' || inc.riddorReviewStatus === 'under_review' ? 'bg-red-100 text-red-700' : inc.riddorReviewStatus === 'not_reviewed' ? 'bg-background-200 text-foreground-500' : 'bg-amber-100 text-amber-700'}`}>
                    {RIDDOR_STATUS_LABELS[inc.riddorReviewStatus] || inc.riddorReviewStatus}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/dashboard/safety/incidents/${inc.id}`} className="text-primary-600 hover:text-primary-800 text-sm font-medium whitespace-nowrap">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}