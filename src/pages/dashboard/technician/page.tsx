import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listJobsDetailed, listJobLabour, manageJobTimer, manageJobTasks, listJobTasks, createJobNote } from '@/lib/dataClient';
import type { Job, JobLabourEntry, JobTask } from '@/types';
import { JOB_CARD_STATUS_LABELS, PRIORITY_LABELS } from '@/types';
import type { JobCardStatus } from '@/types';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';

export default function TechnicianPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [activeTimer, setActiveTimer] = useState<{ entryId: string; jobId: string; startedAt: string; elapsed: number } | null>(null);
  const [timerTick, setTimerTick] = useState(0);

  // Timer tick
  useEffect(() => {
    if (!activeTimer) return;
    const interval = setInterval(() => setTimerTick((t) => t + 1), 10000);
    return () => clearInterval(interval);
  }, [activeTimer]);

  useEffect(() => {
    if (!activeTimer) return;
    setActiveTimer((prev) => prev ? { ...prev, elapsed: Math.round((Date.now() - new Date(prev.startedAt).getTime()) / 60000) } : null);
  }, [timerTick]);

  const refresh = useCallback(async () => {
    if (!user?.garageId) return;
    try {
      const j = await listJobsDetailed(user.garageId);
      setJobs(j);
      // Find active timer
      for (const job of j) {
        try {
          const labour = await listJobLabour(user.garageId, job.id);
          const active = labour.find((l) => !l.endedAt);
          if (active) {
            setActiveTimer({ entryId: active.id, jobId: job.id, startedAt: active.startedAt, elapsed: Math.round((Date.now() - new Date(active.startedAt).getTime()) / 60000) });
            break;
          }
        } catch { /* ignore individual job labour fetch errors */ }
      }
    } catch { /* ignore top-level fetch errors */ }
  }, [user?.garageId]);

  useEffect(() => { refresh(); }, [refresh]);

  async function handleTimerAction(jobId: string, action: 'start' | 'stop' | 'pause') {
    try {
      await manageJobTimer({ action, jobId });
      refresh();
    } catch (err: any) { alert(err.message); }
  }

  async function handleQuickNote(jobId: string) {
    const note = prompt('Quick note:');
    if (note && user?.garageId) {
      try {
        await createJobNote({ garageId: user.garageId, jobId, noteType: 'technician', body: note, authorUserId: user.id });
        refresh();
      } catch (err: any) { alert(err.message); }
    }
  }

  const activeJobs = (jobs ?? []).filter((j) => !['completed','cancelled'].includes(j.status));
  const completedToday = (jobs ?? []).filter((j) => {
    if (j.status !== 'completed' || !j.completedAt) return false;
    const today = new Date().toDateString();
    return new Date(j.completedAt).toDateString() === today;
  });

  const formatTime = (d?: string | null) => d ? new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';

  if (!jobs) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-foreground-500">Loading jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-foreground-950 font-heading mb-1">My Jobs</h1>
      <p className="text-sm text-foreground-500 mb-4">Your assigned workshop jobs for today.</p>

      {/* Active Timer Banner */}
      {activeTimer && (
        <div className="mb-5 p-4 bg-green-50 border border-green-200 rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              <div>
                <div className="text-sm font-semibold text-green-800">Timer Running</div>
                <div className="text-2xl font-mono font-bold text-green-900">{activeTimer.elapsed} min</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => handleTimerAction(activeTimer.jobId, 'pause')}>Pause</Button>
              <Button variant="primary" size="sm" onClick={() => handleTimerAction(activeTimer.jobId, 'stop')}>Stop</Button>
            </div>
          </div>
          <button onClick={() => navigate(`/dashboard/technician/jobs/${activeTimer.jobId}`)} className="mt-2 text-xs text-green-600 hover:text-green-700 font-medium cursor-pointer">
            Open job <i className="ri-arrow-right-line ml-0.5" aria-hidden="true"></i>
          </button>
        </div>
      )}

      {/* Active Jobs */}
      {activeJobs.length === 0 ? (
        <EmptyState icon="ri-tools-line" title="No active jobs" description="No workshop jobs assigned to you right now." />
      ) : (
        <div className="space-y-3 mb-8">
          {activeJobs.map((job) => {
            const isTimerActive = activeTimer?.jobId === job.id;
            const status = (job.status || 'draft') as JobCardStatus;
            return (
              <div key={job.id} onClick={() => navigate(`/dashboard/technician/jobs/${job.id}`)}
                className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                  isTimerActive ? 'bg-green-50 border-green-200' : 'bg-background-50 border-background-200 hover:border-background-300'
                }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-foreground-500">{job.jobNumber ?? job.id.slice(0,8)}</span>
                      {job.priority === 'urgent' || job.priority === 'vehicle_off_road' ? <span className="w-2 h-2 bg-red-500 rounded-full" /> : null}
                    </div>
                    <div className="text-sm font-semibold text-foreground-900 truncate">{job.title}</div>
                    <div className="text-xs text-foreground-500 mt-0.5">
                      {job.vehicleRegistration} {job.vehicleMake} — {job.customerName}
                      {job.bayId && <span> · Bay {job.bayId}</span>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      status === 'paused' ? 'bg-amber-100 text-amber-700' :
                      status === 'awaiting_parts' ? 'bg-orange-100 text-orange-700' :
                      status === 'ready' ? 'bg-green-100 text-green-700' :
                      'bg-foreground-100 text-foreground-500'
                    }`}>{JOB_CARD_STATUS_LABELS[status] ?? status}</span>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-background-100" onClick={(e) => e.stopPropagation()}>
                  {!isTimerActive && status !== 'completed' && status !== 'cancelled' && (
                    <Button variant="primary" size="sm" onClick={() => handleTimerAction(job.id, 'start')} leadingIcon="ri-play-fill">Start Work</Button>
                  )}
                  <Button variant="secondary" size="sm" onClick={() => handleQuickNote(job.id)} leadingIcon="ri-sticky-note-line">Note</Button>
                  <Button variant="secondary" size="sm" onClick={() => navigate(`/dashboard/technician/jobs/${job.id}`)} leadingIcon="ri-file-list-3-line">Details</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Completed Today */}
      {completedToday.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-foreground-600 uppercase tracking-wide mb-3">Completed Today</h2>
          <div className="space-y-2">
            {completedToday.map((job) => (
              <div key={job.id} onClick={() => navigate(`/dashboard/technician/jobs/${job.id}`)}
                className="flex items-center gap-3 p-3 bg-background-50 border border-background-200 rounded-xl cursor-pointer hover:border-background-300">
                <div className="w-8 h-8 flex items-center justify-center rounded-full bg-green-100 text-green-600 shrink-0">
                  <i className="ri-check-line" aria-hidden="true"></i>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground-800 truncate">{job.title}</div>
                  <div className="text-xs text-foreground-500">{job.vehicleRegistration}</div>
                </div>
                <span className="text-xs text-foreground-400">{formatTime(job.completedAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}