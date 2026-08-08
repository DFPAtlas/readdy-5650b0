import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getSafetyIncident, updateSafetyIncident, addIncidentPerson } from '@/lib/dataClient';
import { INCIDENT_TYPE_LABELS, INCIDENT_STATUS_LABELS, RIDDOR_STATUS_LABELS } from '@/types/safety';
import { MOCK_SAFETY_INCIDENTS, MOCK_INCIDENT_PEOPLE, MOCK_INCIDENT_EVENTS } from '@/mocks/safetyData';
import type { SafetyIncident, SafetyIncidentPerson, SafetyIncidentEvent } from '@/types/safety';

export default function IncidentDetailPage() {
  const { incidentId } = useParams<{ incidentId: string }>();
  const [incident, setIncident] = useState<SafetyIncident | null>(null);
  const [people, setPeople] = useState<SafetyIncidentPerson[]>([]);
  const [events, setEvents] = useState<SafetyIncidentEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [personForm, setPersonForm] = useState({ name: '', personType: 'injured_person', injurySummary: '', firstAidGiven: '', hospitalAnswer: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!incidentId) return;
    getSafetyIncident(incidentId)
      .then(d => {
        if (d?.incident) {
          setIncident(d.incident);
          setPeople(d.people || []);
          setEvents(d.events || []);
        } else {
          const mock = MOCK_SAFETY_INCIDENTS.find(i => i.id === incidentId);
          setIncident(mock || null);
          setPeople(MOCK_INCIDENT_PEOPLE[incidentId] || []);
          setEvents(MOCK_INCIDENT_EVENTS[incidentId] || []);
        }
      })
      .catch(() => {
        const mock = MOCK_SAFETY_INCIDENTS.find(i => i.id === incidentId);
        setIncident(mock || null);
        setPeople(MOCK_INCIDENT_PEOPLE[incidentId] || []);
        setEvents(MOCK_INCIDENT_EVENTS[incidentId] || []);
      })
      .finally(() => setLoading(false));
  }, [incidentId]);

  async function handleStatusChange(newStatus: string) {
    if (!incidentId) return;
    try {
      await updateSafetyIncident(incidentId, { status: newStatus });
      setIncident(prev => prev ? { ...prev, status: newStatus as any } : null);
    } catch (err: any) { setError(err.message); }
  }

  async function handleAddPerson(e: React.FormEvent) {
    e.preventDefault();
    if (!personForm.name.trim()) return;
    setAdding(true);
    try {
      await addIncidentPerson({ incidentId: incidentId!, ...personForm });
      setShowAddPerson(false);
      setPersonForm({ name: '', personType: 'injured_person', injurySummary: '', firstAidGiven: '', hospitalAnswer: '' });
      const d = await getSafetyIncident(incidentId!);
      setPeople(d.people);
      setEvents(d.events);
    } catch (err: any) { setError(err.message); }
    finally { setAdding(false); }
  }

  if (loading) return <PageLoading />;
  if (!incident) return <ErrorState message="Incident not found." />;

  const severityColor = (s: string) => s === 'critical' ? 'bg-red-100 text-red-700' : s === 'high' ? 'bg-orange-100 text-orange-700' : s === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700';

  return (
    <div className="space-y-5">
      <div>
        <Link to="/dashboard/safety/incidents" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Incidents</Link>
        <div className="flex items-center justify-between mt-1">
          <div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading">{incident.incidentNumber}</h1>
            <div className="flex items-center gap-2 mt-1 text-sm">
              <span className="text-foreground-600">{INCIDENT_TYPE_LABELS[incident.incidentType] || incident.incidentType}</span>
              <span className={severityColor(incident.severity) + ' text-xs px-2 py-0.5 rounded-full'}>{incident.severity.toUpperCase()}</span>
              <span className={incident.status === 'closed' ? 'text-green-600' : 'text-amber-600'}>
                {INCIDENT_STATUS_LABELS[incident.status]}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select value={incident.status} onChange={e => handleStatusChange(e.target.value)} className="text-sm px-3 py-1.5 border border-background-300 rounded-md">
              {Object.entries(INCIDENT_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button onClick={() => setShowAddPerson(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
              <i className="ri-user-add-line mr-1"></i>Add Person
            </button>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        <i className="ri-information-line mr-1"></i>
        <strong>Confidential record.</strong> GarageFlow does not automatically assign blame, determine fault, or decide legal liability. Only the authorised responsible person may decide RIDDOR reportability.
      </div>

      {incident.description && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h3 className="text-xs text-foreground-400 uppercase mb-2">Description</h3>
          <p className="text-sm text-foreground-800 leading-relaxed">{incident.description}</p>
        </div>
      )}

      {incident.immediateAction && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4 border-l-4 border-l-amber-400">
          <h3 className="text-xs text-foreground-400 uppercase mb-2">Immediate Action Taken</h3>
          <p className="text-sm text-foreground-800 leading-relaxed">{incident.immediateAction}</p>
        </div>
      )}

      <dl className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {incident.occurredAt && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Occurred</dt><dd className="text-sm text-foreground-800 mt-0.5">{new Date(incident.occurredAt).toLocaleString('en-GB')}</dd></div>}
        {incident.reportedAt && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Reported</dt><dd className="text-sm text-foreground-800 mt-0.5">{new Date(incident.reportedAt).toLocaleString('en-GB')}</dd></div>}
        {incident.location && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Location</dt><dd className="text-sm text-foreground-800 mt-0.5">{incident.location}</dd></div>}
        {incident.workActivity && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Work Activity</dt><dd className="text-sm text-foreground-800 mt-0.5">{incident.workActivity}</dd></div>}
        <div className="bg-background-50 border border-background-200 rounded-lg p-3">
          <dt className="text-xs text-foreground-400">RIDDOR Status</dt>
          <dd className="text-sm mt-0.5">
            <span className={`text-xs px-2 py-0.5 rounded-full ${incident.riddorReviewStatus === 'reported_externally' ? 'bg-green-100 text-green-700' : incident.riddorReviewStatus === 'review_required' || incident.riddorReviewStatus === 'under_review' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
              {RIDDOR_STATUS_LABELS[incident.riddorReviewStatus]}
            </span>
          </dd>
        </div>
        {incident.regulatorReference && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Regulator Ref</dt><dd className="text-sm text-foreground-800 mt-0.5">{incident.regulatorReference}</dd></div>}
        {incident.insurerReference && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Insurer Ref</dt><dd className="text-sm text-foreground-800 mt-0.5">{incident.insurerReference}</dd></div>}
        {incident.createdByName && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Recorded By</dt><dd className="text-sm text-foreground-800 mt-0.5">{incident.createdByName}</dd></div>}
        {incident.assignedInvestigatorName && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Investigator</dt><dd className="text-sm text-foreground-800 mt-0.5">{incident.assignedInvestigatorName}</dd></div>}
        {incident.responsiblePersonName && <div className="bg-background-50 border border-background-200 rounded-lg p-3"><dt className="text-xs text-foreground-400">Responsible Person</dt><dd className="text-sm text-foreground-800 mt-0.5">{incident.responsiblePersonName}</dd></div>}
      </dl>

      {showAddPerson && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <h3 className="font-semibold text-foreground-900 mb-3">Add Person</h3>
          <form onSubmit={handleAddPerson} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={personForm.name} onChange={e => setPersonForm(p => ({ ...p, name: e.target.value }))} placeholder="Name *" className="px-3 py-2 border border-background-300 rounded-md text-sm" required />
              <select value={personForm.personType} onChange={e => setPersonForm(p => ({ ...p, personType: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                <option value="injured_person">Injured Person</option><option value="witness">Witness</option><option value="involved_person">Involved Person</option><option value="first_aider">First Aider</option>
              </select>
            </div>
            <input value={personForm.injurySummary} onChange={e => setPersonForm(p => ({ ...p, injurySummary: e.target.value }))} placeholder="Injury summary" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <input value={personForm.firstAidGiven} onChange={e => setPersonForm(p => ({ ...p, firstAidGiven: e.target.value }))} placeholder="First aid given" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <input value={personForm.hospitalAnswer} onChange={e => setPersonForm(p => ({ ...p, hospitalAnswer: e.target.value }))} placeholder="Hospital visit?" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" />
            <div className="flex gap-2">
              <button type="submit" disabled={adding} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{adding ? 'Adding...' : 'Add'}</button>
              <button type="button" onClick={() => setShowAddPerson(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {people.length > 0 && (
        <div>
          <h2 className="font-semibold text-foreground-900 mb-2">People ({people.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {people.map(p => (
              <div key={p.id} className="bg-background-50 border border-background-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-foreground-800">{p.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-background-100 text-foreground-500">{p.personType.replace(/_/g, ' ')}</span>
                </div>
                {p.injurySummary && <p className="text-xs text-foreground-600"><strong>Injury:</strong> {p.injurySummary}</p>}
                {p.firstAidGiven && <p className="text-xs text-green-700 mt-0.5"><strong>First Aid:</strong> {p.firstAidGiven}</p>}
                {p.hospitalAnswer && <p className="text-xs text-foreground-500 mt-0.5"><strong>Hospital:</strong> {p.hospitalAnswer}</p>}
                {p.role && <p className="text-xs text-foreground-400 mt-0.5">{p.role}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {events.length > 0 && (
        <div>
          <h2 className="font-semibold text-foreground-900 mb-2">Timeline</h2>
          <div className="space-y-0">
            {events.map((e, i) => (
              <div key={e.id} className={`flex items-start gap-3 text-sm py-2.5 ${e.confidential ? 'bg-amber-50/50 -mx-2 px-2 rounded' : ''}`}>
                <div className="flex flex-col items-center mt-0.5">
                  <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${e.confidential ? 'bg-amber-400' : 'bg-primary-400'}`}></div>
                  {i < events.length - 1 && <div className="w-px h-full bg-background-200 mt-0.5"></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-foreground-700">{e.note}</span>
                  {e.confidential && <span className="text-xs text-amber-600 ml-1">(confidential)</span>}
                  <div className="text-xs text-foreground-400 mt-0.5">
                    {e.createdByName && <span>{e.createdByName} · </span>}
                    {new Date(e.createdAt).toLocaleString('en-GB')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}