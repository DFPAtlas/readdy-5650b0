import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  getTechJobWorkspace, startTechTimer, stopTechTimer, pauseTechTimer,
  requestTimeCorrection, decideTimeCorrection,
} from '@/lib/dataClient';
import type { TechJobWorkspace, TechTimer, TechActivityType } from '@/types/techWorkspace';
import { ACTIVITY_TYPES, ACTIVITY_TYPE_LABELS, TIME_CORRECTION_STATUS_LABELS } from '@/types/techWorkspace';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';
import { formatMinutes, formatDate } from '@/pages/tech/components/techUi';

export default function TechTimePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [data, setData] = useState<TechJobWorkspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activityType, setActivityType] = useState<TechActivityType>('repair');
  const [showStart, setShowStart] = useState(false);
  const [correcting, setCorrecting] = useState<TechTimer | null>(null);
  const [reason, setReason] = useState('');
  const [requestedDuration, setRequestedDuration] = useState('');
  const [requestedActivity, setRequestedActivity] = useState<TechActivityType>('repair');
  const [tick, setTick] = useState(0);

  const isManager = user?.role === 'owner' || user?.role === 'manager';

  const refresh = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      setData(await getTechJobWorkspace(id));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const active = data?.labour.find((l) => !l.endedAt);
    if (!active) return;
    const interval = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, [data?.labour]);

  const activeTimer = data?.labour.find((l) => !l.endedAt);
  const elapsed = activeTimer ? Math.round((Date.now() - new Date(activeTimer.startedAt).getTime()) / 60000) : 0;
  const totalMinutes = (data?.labour ?? []).reduce((s, l) => s + (l.durationMinutes ?? 0), 0);

  async function handleTimer(action: 'start' | 'stop' | 'pause') {
    if (!id) return;
    try {
      if (action === 'start') await startTechTimer(id, activityType);
      else if (action === 'stop') await stopTechTimer(id);
      else await pauseTechTimer(id);
      setShowStart(false);
      addToast('info', action === 'start' ? 'Timer started' : action === 'stop' ? 'Timer stopped' : 'Timer paused');
      refresh();
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  function openCorrection(entry: TechTimer) {
    setCorrecting(entry);
    setReason('');
    setRequestedDuration(entry.durationMinutes != null ? String(entry.durationMinutes) : '');
    setRequestedActivity(entry.activityType ?? 'repair');
  }

  async function submitCorrection() {
    if (!id || !correcting || !reason.trim() || !requestedDuration) return;
    try {
      await requestTimeCorrection({
        jobId: id, labourEntryId: correcting.id, reason: reason.trim(),
        requestedDurationMinutes: Number(requestedDuration), requestedActivityType: requestedActivity,
      });
      addToast('info', 'Correction requested');
      setCorrecting(null);
      refresh();
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handleDecision(correctionId: string, decision: 'approved' | 'rejected') {
    try {
      await decideTimeCorrection(correctionId, decision);
      addToast('info', decision === 'approved' ? 'Correction approved' : 'Correction rejected');
      refresh();
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (error || !data) {
    return <EmptyState icon="ri-time-line" title="Couldn't load time" description={error ?? 'Job not found.'} primaryAction={{ label: 'Back', onClick: () => navigate(`/tech/jobs/${id}`) }} />;
  }

  return (
    <div className="space-y-5 pb-4">
      <button onClick={() => navigate(`/tech/jobs/${id}`)} className="flex items-center gap-1 text-sm text-foreground-500 hover:text-foreground-700 cursor-pointer">
        <i className="ri-arrow-left-line" aria-hidden="true"></i> Job
      </button>

      <div>
        <h1 className="text-xl font-bold text-foreground-950 font-heading">Time Tracking</h1>
        <p className="text-sm text-foreground-500 mt-0.5">Operational job costing, not payroll.</p>
      </div>

      {/* Timer */}
      <div className="p-4 rounded-xl bg-background-50 border border-background-200">
        {activeTimer ? (
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-green-700 font-medium">Timer · {ACTIVITY_TYPE_LABELS[activeTimer.activityType] ?? activeTimer.activityType}</div>
              <div className="text-3xl font-mono font-bold text-foreground-900">{formatMinutes(elapsed)}</div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => handleTimer('pause')}>Pause</Button>
              <Button variant="primary" size="sm" onClick={() => handleTimer('stop')}>Stop</Button>
            </div>
          </div>
        ) : (
          <div>
            {showStart ? (
              <div className="space-y-2">
                <div className="flex gap-1.5 flex-wrap">
                  {ACTIVITY_TYPES.map((a) => (
                    <button key={a} onClick={() => setActivityType(a)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${activityType === a ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600'}`}>
                      {ACTIVITY_TYPE_LABELS[a]}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button variant="primary" size="sm" onClick={() => handleTimer('start')} leadingIcon="ri-play-fill">Start</Button>
                  <Button variant="text" size="sm" onClick={() => setShowStart(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-foreground-500 font-medium">Total Time</div>
                  <div className="text-2xl font-mono font-bold text-foreground-900">{formatMinutes(totalMinutes)}</div>
                </div>
                <Button variant="primary" size="sm" onClick={() => setShowStart(true)} leadingIcon="ri-play-fill">Start Timer</Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Entries */}
      <section>
        <h2 className="text-sm font-semibold text-foreground-700 mb-2">Time Entries ({data.labour.length})</h2>
        {data.labour.length === 0 ? (
          <p className="text-sm text-foreground-500 py-1">No time recorded yet.</p>
        ) : (
          <div className="space-y-1.5">
            {data.labour.map((l) => (
              <div key={l.id} className="p-3 bg-background-50 border border-background-200 rounded-lg">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground-800 capitalize">{ACTIVITY_TYPE_LABELS[l.activityType] ?? l.activityType}</div>
                    <div className="text-xs text-foreground-400">{formatDate(l.startedAt)} {l.memberName ? `· ${l.memberName}` : ''}</div>
                  </div>
                  <div className="text-sm font-mono font-semibold text-foreground-900 whitespace-nowrap">{l.endedAt ? formatMinutes(l.durationMinutes) : 'running'}</div>
                </div>
                {l.notes && <div className="text-xs text-foreground-500 mt-1">{l.notes}</div>}
                {l.endedAt && (
                  <button onClick={() => openCorrection(l)} className="mt-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 cursor-pointer">
                    <i className="ri-edit-line" aria-hidden="true"></i> Request correction
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Correction form */}
      {correcting && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
          <h3 className="text-sm font-semibold text-amber-900">Request Correction</h3>
          <p className="text-xs text-amber-800">Original: {formatMinutes(correcting.durationMinutes)} · {ACTIVITY_TYPE_LABELS[correcting.activityType] ?? correcting.activityType}</p>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="Reason for correction…"
            className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 resize-none" />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-foreground-600">Correct duration (min)</label>
              <input type="number" value={requestedDuration} onChange={(e) => setRequestedDuration(e.target.value)}
                className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
            </div>
            <div>
              <label className="text-xs text-foreground-600">Activity type</label>
              <select value={requestedActivity} onChange={(e) => setRequestedActivity(e.target.value as TechActivityType)}
                className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400">
                {ACTIVITY_TYPES.map((a) => <option key={a} value={a}>{ACTIVITY_TYPE_LABELS[a]}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="primary" size="sm" onClick={submitCorrection} disabled={!reason.trim() || !requestedDuration}>Submit</Button>
            <Button variant="text" size="sm" onClick={() => setCorrecting(null)}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Corrections */}
      {data.corrections.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-foreground-700 mb-2">Correction Requests</h2>
          <div className="space-y-1.5">
            {data.corrections.map((c) => (
              <div key={c.id} className="p-3 bg-background-50 border border-background-200 rounded-lg">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground-800">{formatMinutes(c.originalDurationMinutes)} → {formatMinutes(c.requestedDurationMinutes)}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === 'approved' ? 'bg-green-100 text-green-700' : c.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                    {TIME_CORRECTION_STATUS_LABELS[c.status]}
                  </span>
                </div>
                <div className="text-xs text-foreground-500 mt-1">{c.reason}</div>
                {c.reviewNote && <div className="text-xs text-foreground-400 mt-1">Review: {c.reviewNote}</div>}
                {c.status === 'pending' && isManager && (
                  <div className="flex gap-2 mt-2">
                    <Button variant="primary" size="sm" onClick={() => handleDecision(c.id, 'approved')}>Approve</Button>
                    <Button variant="outline" size="sm" onClick={() => handleDecision(c.id, 'rejected')}>Reject</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}