import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listJobsDetailed, listWorkshopBookings } from '@/lib/dataClient';
import type { Job, WorkshopBooking } from '@/types';
import { JOB_CARD_STATUS_LABELS, PRIORITY_LABELS } from '@/types';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';
import CreateJobModal from './components/CreateJobModal';

export default function JobsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [bookings, setBookings] = useState<WorkshopBooking[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const refresh = useCallback(async () => {
    if (!user?.garageId) return;
    const [j, b] = await Promise.all([
      listJobsDetailed(user.garageId),
      listWorkshopBookings(user.garageId, { status: 'arrived' }),
    ]);
    setJobs(j);
    setBookings(b ?? []);
  }, [user?.garageId]);

  useEffect(() => { refresh(); }, [refresh]);

  const filteredJobs = (jobs ?? []).filter((j) => {
    if (search && !j.title.toLowerCase().includes(search.toLowerCase()) && !(j.jobNumber ?? '').toLowerCase().includes(search.toLowerCase()) && !(j.vehicleRegistration ?? '').toLowerCase().includes(search.toLowerCase()) && !(j.customerName ?? '').toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter && j.status !== statusFilter) return false;
    return true;
  });

  const activeJobs = filteredJobs.filter((j) => !['completed', 'cancelled'].includes(j.status));
  const completedJobs = filteredJobs.filter((j) => j.status === 'completed');
  const cancelledJobs = filteredJobs.filter((j) => j.status === 'cancelled');

  const arrivedWithoutJob = bookings.filter((b) => !b.jobId);

  const statusCounts = (jobs ?? []).reduce((acc: Record<string, number>, j) => {
    acc[j.status] = (acc[j.status] || 0) + 1;
    return acc;
  }, {});

  const formatDate = (d?: string | null) => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
  const formatTime = (d?: string | null) => d ? new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Digital Job Cards</h1>
          <p className="mt-1 text-sm text-foreground-500">Manage workshop jobs, tasks and inspections.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => setShowCreate(true)} leadingIcon="ri-add-line">Create Job Card</Button>
          <Link to="/dashboard/workshop/calendar" className="whitespace-nowrap text-sm text-primary-600 hover:text-primary-700 font-medium">Calendar</Link>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
        {['in_progress','paused','awaiting_parts','awaiting_approval','quality_check','ready','completed','cancelled'].map((s) => (
          <button key={s} onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
            className={`p-3 rounded-lg border transition-colors cursor-pointer ${
              statusFilter === s ? 'border-primary-400 bg-primary-50' : 'border-background-200 bg-background-50 hover:border-background-300'
            }`}>
            <div className="text-lg font-bold text-foreground-900">{statusCounts[s] || 0}</div>
            <div className="text-xs text-foreground-500 truncate">{JOB_CARD_STATUS_LABELS[s as keyof typeof JOB_CARD_STATUS_LABELS] || s}</div>
          </button>
        ))}
      </div>

      {/* Search & filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm" aria-hidden="true"></i>
          <input type="text" placeholder="Search by job number, reg, customer or title..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-background-50 border border-background-200 rounded-lg text-sm text-foreground-800 placeholder:text-foreground-400 focus:outline-none focus:border-primary-400" />
        </div>
        {statusFilter && (
          <button onClick={() => setStatusFilter('')} className="flex items-center gap-1 px-3 py-2 text-xs text-primary-600 bg-primary-50 rounded-lg whitespace-nowrap cursor-pointer">
            <i className="ri-close-line" aria-hidden="true"></i> Clear filter
          </button>
        )}
      </div>

      {/* Arrived bookings without jobs */}
      {arrivedWithoutJob.length > 0 && (
        <div className="mb-6 p-4 bg-accent-50 border border-accent-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <i className="ri-alert-line text-accent-600" aria-hidden="true"></i>
            <span className="text-sm font-semibold text-accent-800">{arrivedWithoutJob.length} arrived booking{arrivedWithoutJob.length > 1 ? 's' : ''} without job card</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {arrivedWithoutJob.map((b) => (
              <div key={b.id} className="flex items-center justify-between p-2.5 bg-background-50 rounded-lg border border-background-200">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-foreground-800 truncate">{b.title}</div>
                  <div className="text-xs text-foreground-500">{b.vehicleRegistration} — {b.customerName}</div>
                </div>
                <button onClick={() => setShowCreate(true)} className="whitespace-nowrap ml-2 text-xs text-accent-600 hover:text-accent-700 font-medium flex items-center gap-1 cursor-pointer">
                  <i className="ri-add-circle-line" aria-hidden="true"></i> Job Card
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {jobs === null ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-foreground-500">Loading jobs...</p>
          </div>
        </div>
      ) : filteredJobs.length === 0 ? (
        <EmptyState icon="ri-file-list-3-line" title="No job cards found" description={search || statusFilter ? 'Try adjusting your filters.' : 'Create your first job card from a booking or manually.'}
          primaryAction={{ label: 'Create Job Card', onClick: () => setShowCreate(true) }} />
      ) : (
        <div className="space-y-8">
          {/* Active jobs */}
          {activeJobs.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-foreground-600 uppercase tracking-wide mb-3">Active Jobs ({activeJobs.length})</h2>
              <div className="space-y-2">
                {activeJobs.map((job) => (
                  <JobRow key={job.id} job={job} onClick={() => navigate(`/dashboard/jobs/${job.id}`)} formatDate={formatDate} formatTime={formatTime} />
                ))}
              </div>
            </section>
          )}

          {/* Completed */}
          {completedJobs.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-foreground-600 uppercase tracking-wide mb-3">Completed ({completedJobs.length})</h2>
              <div className="space-y-2">
                {completedJobs.map((job) => (
                  <JobRow key={job.id} job={job} onClick={() => navigate(`/dashboard/jobs/${job.id}`)} formatDate={formatDate} formatTime={formatTime} />
                ))}
              </div>
            </section>
          )}

          {/* Cancelled */}
          {cancelledJobs.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-foreground-600 uppercase tracking-wide mb-3">Cancelled ({cancelledJobs.length})</h2>
              <div className="space-y-2">
                {cancelledJobs.map((job) => (
                  <JobRow key={job.id} job={job} onClick={() => navigate(`/dashboard/jobs/${job.id}`)} formatDate={formatDate} formatTime={formatTime} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <CreateJobModal open={showCreate} onClose={() => setShowCreate(false)} bookings={arrivedWithoutJob} onCreated={() => { setShowCreate(false); refresh(); }} />
    </div>
  );
}

function JobRow({ job, onClick, formatDate, formatTime }: { job: Job; onClick: () => void; formatDate: (d?: string | null) => string; formatTime: (d?: string | null) => string }) {
  const status = job.status as keyof typeof JOB_CARD_STATUS_LABELS;
  const priority = (job.priority ?? 'normal') as keyof typeof PRIORITY_LABELS;
  const isUrgent = job.priority === 'urgent' || job.priority === 'vehicle_off_road';

  return (
    <div onClick={onClick} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 bg-background-50 border border-background-200 rounded-xl hover:border-background-300 transition-colors cursor-pointer">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="shrink-0">
          <span className="inline-block px-2 py-0.5 text-xs font-mono font-semibold bg-background-100 text-foreground-700 rounded">{job.jobNumber ?? job.id.slice(0,8)}</span>
        </div>
        {isUrgent && <span className="shrink-0 inline-block w-2 h-2 rounded-full bg-red-500" title={PRIORITY_LABELS[priority]} />}
        <div className="min-w-0">
          <div className="text-sm font-semibold text-foreground-900 truncate">{job.title}</div>
          <div className="text-xs text-foreground-500 truncate">{job.vehicleRegistration} {job.vehicleMake} {job.vehicleModel} — {job.customerName}</div>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {job.leadTechName && <span className="text-xs text-foreground-500 whitespace-nowrap"><i className="ri-user-settings-line mr-1" aria-hidden="true"></i>{job.leadTechName}</span>}
        {job.startedAt && <span className="text-xs text-foreground-500 whitespace-nowrap"><i className="ri-timer-line mr-1" aria-hidden="true"></i>{formatTime(job.startedAt)}</span>}
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
          status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
          status === 'draft' ? 'bg-foreground-100 text-foreground-600' :
          status === 'ready_to_start' ? 'bg-secondary-100 text-secondary-700' :
          status === 'paused' ? 'bg-amber-100 text-amber-700' :
          status === 'awaiting_parts' ? 'bg-orange-100 text-orange-700' :
          status === 'awaiting_approval' ? 'bg-purple-100 text-purple-700' :
          status === 'quality_check' ? 'bg-teal-100 text-teal-700' :
          status === 'ready' ? 'bg-green-100 text-green-700' :
          status === 'completed' ? 'bg-green-50 text-green-600' :
          status === 'cancelled' ? 'bg-red-50 text-red-500' : 'bg-foreground-100 text-foreground-600'
        }`}>
          {JOB_CARD_STATUS_LABELS[status] ?? status}
        </span>
      </div>
    </div>
  );
}