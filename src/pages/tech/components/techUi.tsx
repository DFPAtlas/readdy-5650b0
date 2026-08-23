import { useNavigate } from 'react-router-dom';
import type { TechJobCard } from '@/types/techWorkspace';

export const JOB_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  ready_to_start: 'Ready to Start',
  in_progress: 'In Progress',
  paused: 'Paused',
  awaiting_approval: 'Awaiting Approval',
  awaiting_parts: 'Awaiting Parts',
  quality_check: 'Quality Check',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const JOB_STATUS_COLORS: Record<string, string> = {
  draft: 'bg-foreground-100 text-foreground-600',
  ready_to_start: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-green-100 text-green-700',
  paused: 'bg-amber-100 text-amber-700',
  awaiting_approval: 'bg-purple-100 text-purple-700',
  awaiting_parts: 'bg-orange-100 text-orange-700',
  quality_check: 'bg-secondary-100 text-secondary-700',
  ready: 'bg-accent-100 text-accent-700',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-700',
};

export const PRIORITY_LABELS: Record<string, string> = {
  normal: 'Normal',
  urgent: 'Urgent',
  vehicle_off_road: 'Vehicle Off Road',
};

export function formatMinutes(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatPence(pence: number | null | undefined): string {
  if (!pence) return '£0.00';
  return `£${(pence / 100).toFixed(2)}`;
}

export function formatTime(d?: string | null): string {
  return d ? new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
}

export function formatDate(d?: string | null): string {
  return d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

export function TechJobCard({ job, onPress }: { job: TechJobCard; onPress?: () => void }) {
  const navigate = useNavigate();
  const status = job.status || 'draft';
  const isUrgent = job.priority === 'urgent' || job.priority === 'vehicle_off_road';

  return (
    <button
      type="button"
      onClick={() => (onPress ? onPress() : navigate(`/tech/jobs/${job.id}`))}
      className="w-full text-left p-4 rounded-xl border border-background-200 bg-background-50 hover:border-background-300 transition-colors cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-foreground-500 whitespace-nowrap">{job.jobNumber ?? job.id.slice(0, 8)}</span>
            {isUrgent && <span className="w-2 h-2 bg-red-500 rounded-full" aria-label="Urgent" />}
          </div>
          <div className="text-base font-semibold text-foreground-900 truncate">
            {job.vehicleRegistration} <span className="text-foreground-500 font-normal">{job.vehicleMake} {job.vehicleModel}</span>
          </div>
          <div className="text-sm text-foreground-600 truncate mt-0.5">{job.customerName || 'No customer'}</div>
          {job.customerReportedIssue && (
            <div className="text-xs text-foreground-500 truncate mt-1">{job.customerReportedIssue}</div>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-foreground-500">
            {job.scheduledFor && <span><i className="ri-calendar-line mr-1" aria-hidden="true"></i>{formatDate(job.scheduledFor)}</span>}
            {job.bayId != null && <span><i className="ri-map-pin-line mr-1" aria-hidden="true"></i>Bay {job.bayId}</span>}
            {job.priority && job.priority !== 'normal' && <span className="text-red-600 font-medium">{PRIORITY_LABELS[job.priority] ?? job.priority}</span>}
          </div>
        </div>
        <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${JOB_STATUS_COLORS[status] ?? 'bg-foreground-100 text-foreground-600'}`}>
          {JOB_STATUS_LABELS[status] ?? status}
        </span>
      </div>
    </button>
  );
}