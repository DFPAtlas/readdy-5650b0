import { useEffect, useState, useCallback, ReactNode } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getTechJobWorkspace, transitionTechJobStatus, startTechTimer, stopTechTimer, pauseTechTimer,
  markPartFitted, returnTechPart,
} from '@/lib/dataClient';
import type { TechJobWorkspace, TechActivityType } from '@/types/techWorkspace';
import { ACTIVITY_TYPES, ACTIVITY_TYPE_LABELS } from '@/types/techWorkspace';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';
import { JOB_STATUS_LABELS, JOB_STATUS_COLORS, formatMinutes } from '@/pages/tech/components/techUi';

const NEXT_STATUSES: Record<string, { status: string; label: string; icon: string; note: boolean }[]> = {
  ready_to_start: [{ status: 'in_progress', label: 'Start Work', icon: 'ri-play-fill', note: false }],
  in_progress: [
    { status: 'paused', label: 'Pause', icon: 'ri-pause-line', note: false },
    { status: 'awaiting_parts', label: 'Awaiting Parts', icon: 'ri-tools-line', note: true },
    { status: 'awaiting_approval', label: 'Awaiting Approval', icon: 'ri-lock-line', note: true },
    { status: 'quality_check', label: 'Complete Work', icon: 'ri-check-line', note: false },
  ],
  paused: [{ status: 'in_progress', label: 'Resume', icon: 'ri-play-fill', note: false }],
  awaiting_approval: [{ status: 'in_progress', label: 'Resume', icon: 'ri-play-fill', note: false }],
  awaiting_parts: [{ status: 'in_progress', label: 'Resume', icon: 'ri-play-fill', note: false }],
  quality_check: [{ status: 'in_progress', label: 'Return for Review', icon: 'ri-arrow-go-back-line', note: false }],
};

export default function TechJobPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [data, setData] = useState<TechJobWorkspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activityType, setActivityType] = useState<TechActivityType>('repair');
  const [timerNotes, setTimerNotes] = useState('');
  const [showStartControls, setShowStartControls] = useState(false);
  const [pendingTransition, setPendingTransition] = useState<{ status: string; note: boolean } | null>(null);
  const [transitionNote, setTransitionNote] = useState('');
  const [tick, setTick] = useState(0);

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
  const status = data?.job.status ?? 'draft';
  const nextActions = NEXT_STATUSES[status] ?? [];

  async function handleTimer(action: 'start' | 'stop' | 'pause') {
    if (!id) return;
    try {
      if (action === 'start') await startTechTimer(id, activityType, timerNotes || undefined);
      else if (action === 'stop') await stopTechTimer(id);
      else await pauseTechTimer(id);
      addToast('info', action === 'start' ? 'Timer started' : action === 'stop' ? 'Timer stopped' : 'Timer paused');
      setShowStartControls(false);
      setTimerNotes('');
      refresh();
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handleTransition(statusTo: string, note?: string) {
    if (!id) return;
    try {
      await transitionTechJobStatus(id, statusTo, note);
      addToast('info', 'Status updated');
      setPendingTransition(null);
      setTransitionNote('');
      refresh();
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  async function handlePart(action: 'fit' | 'return', jobPartId: string) {
    if (!id) return;
    try {
      if (action === 'fit') await markPartFitted(id, jobPartId);
      else await returnTechPart(id, jobPartId);
      addToast('info', action === 'fit' ? 'Part marked fitted' : 'Part returned');
      refresh();
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (error || !data) {
    return <EmptyState icon="ri-file-search-line" title="Job not found" description={error ?? 'This job does not exist or you do not have access.'} primaryAction={{ label: 'Back to Jobs', onClick: () => navigate('/tech/jobs') }} />;
  }

  const { job } = data;

  return (
    <div className="space-y-5 pb-4">
      <button onClick={() => navigate('/tech/jobs')} className="flex items-center gap-1 text-sm text-foreground-500 hover:text-foreground-700 cursor-pointer">
        <i className="ri-arrow-left-line" aria-hidden="true"></i> Jobs
      </button>

      {/* Job header */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-1">
          <h1 className="text-xl font-bold text-foreground-950 font-heading leading-snug">
            {job.vehicleRegistration} <span className="text-foreground-500 font-normal">{job.vehicleMake} {job.vehicleModel}</span>
          </h1>
          <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${JOB_STATUS_COLORS[status] ?? 'bg-foreground-100 text-foreground-600'}`}>
            {JOB_STATUS_LABELS[status] ?? status}
          </span>
        </div>
        <p className="text-sm text-foreground-500">
          <span className="font-mono">{job.jobNumber}</span> · {job.customerName}
          {job.currentMileage != null && <span> · {job.currentMileage.toLocaleString()} mi</span>}
        </p>
      </div>

      {/* Sticky action bar */}
      <div className="sticky top-16 z-20 -mx-4 px-4 py-3 bg-background-50/95 backdrop-blur border-b border-background-200">
        {activeTimer ? (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-green-700 font-medium">Timer · {ACTIVITY_TYPE_LABELS[activeTimer.activityType] ?? activeTimer.activityType}</div>
              <div className="text-2xl font-mono font-bold text-foreground-900">{formatMinutes(elapsed)}</div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="secondary" size="sm" onClick={() => handleTimer('pause')}>Pause</Button>
              <Button variant="primary" size="sm" onClick={() => handleTimer('stop')}>Stop</Button>
            </div>
          </div>
        ) : (
          <div>
            {showStartControls ? (
              <div className="space-y-2">
                <div className="flex gap-1.5 flex-wrap">
                  {ACTIVITY_TYPES.map((a) => (
                    <button
                      key={a}
                      onClick={() => setActivityType(a)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${activityType === a ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600'}`}
                    >
                      {ACTIVITY_TYPE_LABELS[a]}
                    </button>
                  ))}
                </div>
                <input
                  value={timerNotes}
                  onChange={(e) => setTimerNotes(e.target.value)}
                  placeholder="Notes (optional)"
                  className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400"
                />
                <div className="flex gap-2">
                  <Button variant="primary" size="sm" onClick={() => handleTimer('start')} leadingIcon="ri-play-fill">Start Timer</Button>
                  <Button variant="text" size="sm" onClick={() => setShowStartControls(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-foreground-500 font-medium">Total Time</div>
                  <div className="text-xl font-mono font-bold text-foreground-900">{formatMinutes(totalMinutes)}</div>
                </div>
                <Button variant="primary" size="sm" onClick={() => setShowStartControls(true)} leadingIcon="ri-play-fill" disabled={status === 'completed' || status === 'cancelled'}>Start Work</Button>
              </div>
            )}
          </div>
        )}

        {/* Next status actions */}
        {nextActions.length > 0 && (
          <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
            {nextActions.map((a) => (
              <button
                key={a.status}
                onClick={() => {
                  if (a.note) setPendingTransition({ status: a.status, note: true });
                  else handleTransition(a.status);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background-100 hover:bg-background-200 text-sm font-medium text-foreground-700 whitespace-nowrap transition-colors cursor-pointer"
              >
                <i className={a.icon} aria-hidden="true"></i>{a.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Pending transition note */}
      {pendingTransition && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
          <p className="text-sm font-medium text-amber-800">Add a note for this status change</p>
          <textarea
            value={transitionNote}
            onChange={(e) => setTransitionNote(e.target.value)}
            rows={2}
            placeholder="Reason…"
            className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 resize-none"
          />
          <div className="flex gap-2">
            <Button variant="primary" size="sm" onClick={() => handleTransition(pendingTransition.status, transitionNote || undefined)} disabled={!transitionNote.trim()}>Confirm</Button>
            <Button variant="text" size="sm" onClick={() => { setPendingTransition(null); setTransitionNote(''); }}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Customer concern */}
      {job.customerReportedIssue && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
          <div className="text-xs text-amber-700 font-medium mb-0.5">Customer Reported</div>
          <div className="text-sm text-amber-900">{job.customerReportedIssue}</div>
        </div>
      )}

      {/* Tasks */}
      <Section title="Approved Work" count={data.tasks.length} icon="ri-list-check-3">
        {data.tasks.length === 0 ? <p className="text-sm text-foreground-500 py-1">No tasks assigned.</p> : (
          <div className="space-y-1.5">
            {data.tasks.map((t) => (
              <div key={t.id} className="flex items-center gap-3 p-3 bg-background-50 border border-background-200 rounded-lg">
                <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${t.status === 'completed' ? 'bg-green-500 border-green-500' : 'border-foreground-300'}`}>
                  {t.status === 'completed' && <i className="ri-check-line text-white text-xs" aria-hidden="true"></i>}
                </span>
                <span className={`text-sm flex-1 ${t.status === 'completed' ? 'line-through text-foreground-400' : 'text-foreground-800'}`}>{t.title}</span>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Parts */}
      <Section title="Parts Used" count={data.parts.length} icon="ri-settings-3-line">
        {data.parts.length === 0 ? <p className="text-sm text-foreground-500 py-1">No parts on this job.</p> : (
          <div className="space-y-1.5">
            {data.parts.map((p) => (
              <div key={p.id} className="flex items-center gap-3 p-3 bg-background-50 border border-background-200 rounded-lg">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground-800 truncate">{p.partName ?? p.descriptionSnapshot}</div>
                  {p.partSku && <div className="text-xs text-foreground-400 font-mono">{p.partSku}</div>}
                </div>
                <span className="text-xs text-foreground-500 capitalize">{p.status.replace(/_/g, ' ')}</span>
                {p.status !== 'fitted' && p.status !== 'returned' && p.status !== 'cancelled' && (
                  <button onClick={() => handlePart('fit', p.id)} className="text-xs font-medium text-primary-600 hover:text-primary-700 cursor-pointer whitespace-nowrap">Fit</button>
                )}
                {p.status === 'fitted' && (
                  <button onClick={() => handlePart('return', p.id)} className="text-xs font-medium text-foreground-500 hover:text-foreground-700 cursor-pointer whitespace-nowrap">Return</button>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Inspections */}
      <Section title="Inspections" count={data.inspections.length} icon="ri-clipboard-line">
        {data.inspections.length === 0 ? (
          <button onClick={() => navigate(`/tech/jobs/${id}/inspection`)} className="w-full text-left p-3 bg-background-50 border border-dashed border-background-300 rounded-lg text-sm text-primary-600 hover:border-primary-400 cursor-pointer">
            <i className="ri-add-line mr-1" aria-hidden="true"></i>Start an inspection
          </button>
        ) : (
          <div className="space-y-1.5">
            {data.inspections.map((insp) => (
              <button key={insp.id} onClick={() => navigate(`/tech/jobs/${id}/inspection?inspection=${insp.id}`)} className="w-full flex items-center gap-3 p-3 bg-background-50 border border-background-200 rounded-lg text-left hover:border-background-300 cursor-pointer">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground-800 truncate">{insp.templateName ?? 'Inspection'}</div>
                  <div className="text-xs text-foreground-500">v{insp.versionNumber} · {insp.status.replace(/_/g, ' ')}</div>
                </div>
                <i className="ri-arrow-right-s-line text-foreground-400" aria-hidden="true"></i>
              </button>
            ))}
          </div>
        )}
      </Section>

      {/* Media */}
      {data.media.length > 0 && (
        <Section title="Photos & Evidence" count={data.media.length} icon="ri-camera-line">
          <div className="grid grid-cols-3 gap-2">
            {data.media.map((m) => (
              <div key={m.id} className="aspect-square rounded-lg overflow-hidden bg-background-100 border border-background-200">
                {m.signedUrl ? (
                  m.mediaType === 'video'
                    ? <video src={m.signedUrl} controls className="w-full h-full object-cover" />
                    : <img src={m.signedUrl} alt={m.caption ?? 'Inspection evidence'} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-foreground-400"><i className="ri-image-line" aria-hidden="true"></i></div>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Notes */}
      <Section title="Technician Notes" count={data.notes.length} icon="ri-sticky-note-line">
        {data.notes.length === 0 ? <p className="text-sm text-foreground-500 py-1">No notes yet.</p> : (
          <div className="space-y-2">
            {data.notes.map((n) => (
              <div key={n.id} className="p-3 bg-background-50 border border-background-200 rounded-lg">
                <div className="text-xs text-foreground-400 mb-1">{n.authorName ?? 'Technician'} · {new Date(n.createdAt).toLocaleString('en-GB')}</div>
                <div className="text-sm text-foreground-700 whitespace-pre-wrap">{n.body}</div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Timeline */}
      <Section title="Activity" count={data.timeline.length} icon="ri-history-line">
        <div className="space-y-0">
          {data.timeline.slice(0, 20).map((e) => (
            <div key={e.id} className="flex gap-3 py-2">
              <span className="w-2 h-2 mt-1.5 rounded-full bg-primary-300 shrink-0" aria-hidden="true" />
              <div className="text-sm text-foreground-600 min-w-0">
                <span className="font-medium text-foreground-800 capitalize">{e.eventType.replace(/_/g, ' ')}</span>
                {e.fromStatus && e.toStatus && <span className="text-foreground-400"> · {e.fromStatus.replace(/_/g, ' ')} → {e.toStatus.replace(/_/g, ' ')}</span>}
                <div className="text-xs text-foreground-400">{new Date(e.createdAt).toLocaleString('en-GB')}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, count, icon, children }: { title: string; count?: number; icon: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-sm font-semibold text-foreground-700 mb-2 flex items-center gap-1.5">
        <i className={`${icon} text-foreground-400`} aria-hidden="true"></i>
        {title} {count != null && <span className="text-foreground-400 font-normal">({count})</span>}
      </h2>
      {children}
    </section>
  );
}