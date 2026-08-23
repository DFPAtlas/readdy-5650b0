import { useEffect, useState, useCallback } from 'react';
import { getTechHistory } from '@/lib/dataClient';
import type { TechJobCard } from '@/types/techWorkspace';
import EmptyState from '@/components/feature/EmptyState';
import { TechJobCard as JobCard } from '@/pages/tech/components/techUi';

export default function TechHistoryPage() {
  const [jobs, setJobs] = useState<TechJobCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTechHistory();
      setJobs(data.jobs ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (error) {
    return <EmptyState icon="ri-wifi-off-line" title="Couldn't load history" description={error} primaryAction={{ label: 'Try again', onClick: refresh }} />;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-foreground-950 font-heading">History</h1>
        <p className="text-sm text-foreground-500 mt-0.5">Completed and cancelled jobs.</p>
      </div>

      {jobs.length === 0 ? (
        <EmptyState icon="ri-time-line" title="No history yet" description="Jobs you've completed or cancelled will appear here." />
      ) : (
        <div className="space-y-2">
          {jobs.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}
    </div>
  );
}