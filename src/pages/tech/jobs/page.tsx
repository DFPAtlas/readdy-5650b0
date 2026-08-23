import { useEffect, useState, useCallback } from 'react';
import { getTechWorkspace } from '@/lib/dataClient';
import type { TechJobCard } from '@/types/techWorkspace';
import EmptyState from '@/components/feature/EmptyState';
import { TechJobCard as JobCard } from '@/pages/tech/components/techUi';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'awaiting_parts', label: 'Awaiting Parts' },
  { key: 'awaiting_approval', label: 'Awaiting Approval' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Completed' },
];

export default function TechJobsPage() {
  const [jobs, setJobs] = useState<TechJobCard[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTechWorkspace();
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

  const filtered = jobs.filter((j) => {
    if (filter !== 'all' && j.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      const hay = `${j.vehicleRegistration ?? ''} ${j.vehicleMake ?? ''} ${j.vehicleModel ?? ''} ${j.customerName ?? ''} ${j.jobNumber ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (error) {
    return <EmptyState icon="ri-wifi-off-line" title="Couldn't load jobs" description={error} primaryAction={{ label: 'Try again', onClick: refresh }} />;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-foreground-950 font-heading">Jobs</h1>
        <p className="text-sm text-foreground-500 mt-0.5">{jobs.length} job{jobs.length === 1 ? '' : 's'} assigned to you.</p>
      </div>

      {/* Search */}
      <div className="relative">
        <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm" aria-hidden="true"></i>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search registration, customer, job number…"
          className="w-full pl-9 pr-3 py-2.5 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filter === f.key ? 'bg-primary-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="ri-inbox-line" title="No jobs match" description="Try a different filter or search term." />
      ) : (
        <div className="space-y-2">
          {filtered.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}
    </div>
  );
}