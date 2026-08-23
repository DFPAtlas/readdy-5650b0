import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPrivacyIncident, updatePrivacyIncident } from '@/lib/dataClientPrivacy';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import { PrivacyBanner, PageHeader, StatusBadge } from '@/pages/admin/privacy/components/privacyUi';
import { formatPrivacyDate } from '@/types/privacy';
import type { PrivacyIncident } from '@/types/privacy';

const NOTIFICATION_DECISION_OPTIONS = [
  { value: 'not_required', label: 'Not required' }, { value: 'notify_ico', label: 'Notify ICO' },
  { value: 'notify_individuals', label: 'Notify individuals' }, { value: 'notify_both', label: 'Notify both' },
  { value: 'under_review', label: 'Under review' },
];

export default function PrivacyIncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [incident, setIncident] = useState<PrivacyIncident | null>(null);
  const [timer, setTimer] = useState({ hoursSinceAwareness: 0, timer72: 72 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true); setError(null);
    try {
      const d = await getPrivacyIncident(id);
      setIncident(d.incident);
      setTimer({ hoursSinceAwareness: d.hoursSinceAwareness, timer72: d.timer72 });
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function update(fields: Record<string, unknown>) {
    setSaving(true);
    try {
      const updated = await updatePrivacyIncident(id!, fields);
      setIncident(updated);
      addToast('success', 'Incident updated');
      load();
    } catch (e: any) { addToast('error', e.message); } finally { setSaving(false); }
  }

  if (loading) {
    return <div className="py-20 text-center text-foreground-500"><i className="ri-loader-4-line animate-spin mr-2"></i>Loading incident...</div>;
  }
  if (!incident) return <div className="py-10 text-center text-foreground-500">Incident not found.</div>;

  return (
    <div>
      <PrivacyBanner />
      <PageHeader
        title={incident.reference}
        description={incident.title || 'Privacy incident'}
        actions={<Button size="sm" variant="outline" onClick={() => navigate('/admin/privacy/incidents')}>Back to incidents</Button>}
      />

      {error && <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>}

      {/* 72-hour timer */}
      <div className={`mb-6 rounded-xl p-4 border ${timer.timer72 <= 0 ? 'bg-accent-50 border-accent-200/60' : 'bg-secondary-50 border-secondary-200/60'}`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <i className={`ri-timer-flash-line text-2xl ${timer.timer72 <= 0 ? 'text-accent-600' : 'text-secondary-600'}`} aria-hidden="true"></i>
            <div>
              <div className="text-sm font-semibold text-foreground-900">ICO notification assessment window</div>
              <div className="text-xs text-foreground-500">Aware since {formatPrivacyDate(incident.awarenessAt)}</div>
            </div>
          </div>
          <div className={`text-xl font-bold ${timer.timer72 <= 0 ? 'text-accent-700' : 'text-secondary-700'}`}>
            {timer.timer72 <= 0 ? '72 hours elapsed — escalate now' : `${timer.timer72} hours remaining`}
          </div>
        </div>
        <p className="text-xs text-foreground-500 mt-2">
          This timer is a prompt only. GarageFlow does not decide whether notification is legally required — that decision must be made and recorded by an authorised person,
          with reference to current ICO guidance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incident facts */}
        <div className="bg-background-50 border border-background-200/70 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground-900">Incident details</h2>
          <DetailRow label="Type" value={incident.incidentType?.replace(/_/g, ' ')} />
          <DetailRow label="Approx. people affected" value={incident.approxPeopleAffected ?? '—'} />
          <DetailRow label="Systems affected" value={(incident.systemsAffected ?? []).join(', ') || '—'} />
          <DetailRow label="Data categories" value={(incident.dataCategories ?? []).join(', ') || '—'} />
          <div>
            <div className="text-xs text-foreground-500 mb-1">Description</div>
            <div className="text-sm text-foreground-800 whitespace-pre-wrap">{incident.description || '—'}</div>
          </div>
          <DetailRow label="Status" value={<StatusBadge value={incident.status} />} />
          <DetailRow label="Closure date" value={formatPrivacyDate(incident.closureDate)} />
        </div>

        {/* Assessment & decisions */}
        <div className="bg-background-50 border border-background-200/70 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground-900">Assessment & decisions</h2>
          <Textarea label="Containment actions" value={incident.containmentActions ?? ''} onChange={(e) => setIncident({ ...incident, containmentActions: e.target.value })} />
          <Textarea label="Risk assessment" value={incident.riskAssessment ?? ''} onChange={(e) => setIncident({ ...incident, riskAssessment: e.target.value })} />
          <Select label="Notification decision" options={NOTIFICATION_DECISION_OPTIONS} value={incident.notificationDecision ?? ''} onChange={(e) => setIncident({ ...incident, notificationDecision: e.target.value })} />
          <Input label="ICO notification status" value={incident.icoNotificationStatus ?? ''} onChange={(e) => setIncident({ ...incident, icoNotificationStatus: e.target.value })} placeholder="e.g. not_required, reported, pending" />
          <Input label="Individual notification status" value={incident.individualNotificationStatus ?? ''} onChange={(e) => setIncident({ ...incident, individualNotificationStatus: e.target.value })} />
          <Textarea label="Lessons learned" value={incident.lessonsLearned ?? ''} onChange={(e) => setIncident({ ...incident, lessonsLearned: e.target.value })} />
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" loading={saving} onClick={() => update({
              containmentActions: incident.containmentActions, riskAssessment: incident.riskAssessment,
              notificationDecision: incident.notificationDecision, icoNotificationStatus: incident.icoNotificationStatus,
              individualNotificationStatus: incident.individualNotificationStatus, lessonsLearned: incident.lessonsLearned,
            })}>Save assessment</Button>
            {incident.status !== 'closed' && (
              <Button size="sm" variant="danger" onClick={() => update({ status: 'closed' })}>Close incident</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-background-100 pb-2">
      <span className="text-xs text-foreground-500 whitespace-nowrap">{label}</span>
      <span className="text-sm text-foreground-800 text-right">{value}</span>
    </div>
  );
}