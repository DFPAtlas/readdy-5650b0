import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getTechWorkspace, pauseTechTimer, stopTechTimer } from '@/lib/dataClient';
import type { TechWorkspaceData } from '@/types/techWorkspace';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';
import { TechJobCard, formatMinutes } from '@/pages/tech/components/techUi';

export default function TechHomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [data, setData] = useState<TechWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setData(await getTechWorkspace());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!data?.activeTimer) return;
    const interval = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, [data?.activeTimer]);

  async function handleTimer(action: 'pause' | 'stop') {
    if (!data?.activeTimer) return;
    try {
      if (action === 'pause') await pauseTechTimer(data.activeTimer.jobId);
      else await stopTechTimer(data.activeTimer.jobId);
      addToast('info', action === 'pause' ? 'Timer paused' : 'Timer stopped');
      refresh();
    } catch (e: any) {
      addToast('error', e.message);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState icon="ri-wifi-off-line" title="Couldn't load your jobs" description={error} primaryAction={{ label: 'Try again', onClick: refresh }} />
    );
  }

  const elapsed = data?.activeTimer ? Math.round((Date.now() - new Date(data.activeTimer.startedAt).getTime()) / 60000) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground-950 font-heading">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}</h1>
        <p className="text-sm text-foreground-500 mt-0.5">Here's your workshop work today.</p>
      </div>

      {/* Announcements */}
      {data?.announcements && data.announcements.length > 0 && (
        <div className="p-3 rounded-xl bg-secondary-100 border border-secondary-200">
          {data.announcements.map((a) => (
            <div key={a.id} className="flex items-start gap-2 py-0.5">
              <i className="ri-megaphone-line text-secondary-600 mt-0.5" aria-hidden="true"></i>
              <div className="min-w-0">
                <span className="text-sm font-semibold text-secondary-900">{a.title}</span>
                {a.body && <span className="text-sm text-secondary-800"> — {a.body}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Active timer */}
      {data?.activeTimer && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs text-green-700 font-medium">Timer Running · {data.activeTimer.activityType.replace(/_/g, ' ')}</div>
                <div className="text-2xl font-mono font-bold text-green-900">{formatMinutes(elapsed)}</div>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="secondary" size="sm" onClick={() => handleTimer('pause')}>Pause</Button>
              <Button variant="primary" size="sm" onClick={() => handleTimer('stop')}>Stop</Button>
            </div>
          </div>
          <button
            onClick={() => navigate(`/tech/jobs/${data.activeTimer!.jobId}`)}
            className="mt-3 text-xs font-medium text-green-700 hover:text-green-800 flex items-center gap-1 cursor-pointer"
          >
            Open job <i className="ri-arrow-right-line" aria-hidden="true"></i>
          </button>
        </div>
      )}

      <JobSection title="In Progress" count={data?.inProgress.length} jobs={data?.inProgress} empty="No jobs in progress right now." />
      <JobSection title="Today's Jobs" count={data?.todayJobs.length} jobs={data?.todayJobs} empty="Nothing booked in for today." />
      <JobSection title="Awaiting Parts" count={data?.awaitingParts.length} jobs={data?.awaitingParts} empty="No jobs waiting on parts." />
      <JobSection title="Awaiting Authorisation" count={data?.awaitingAuth.length} jobs={data?.awaitingAuth} empty="No jobs waiting on authorisation." />
      <JobSection title="Inspections Needed" count={data?.inspectionsNeeded.length} jobs={data?.inspectionsNeeded} empty="No inspections to complete." />
      <JobSection title="Recently Completed" count={data?.recentlyCompleted.length} jobs={data?.recentlyCompleted} empty="Nothing completed yet." />
    </div>
  );
}

function JobSection({ title, count, jobs, empty }: { title: string; count?: number; jobs?: any[]; empty: string }) {
  if (!jobs || jobs.length === 0) return null;
  return (
    <section>
      <h2 className="text-sm font-semibold text-foreground-700 uppercase tracking-wide mb-2">
        {title} {count != null && <span className="text-foreground-400 font-normal">({count})</span>}
      </h2>
      <div className="space-y-2">
        {jobs.map((job) => <TechJobCard key={job.id} job={job} />)}
      </div>
    </section>
  );
}