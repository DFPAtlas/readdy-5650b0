import { useState, useCallback, useEffect, useRef, DragEvent } from 'react';
import type { Job, Vehicle, Customer } from '@/types';

const COLUMNS: { status: Job['status']; label: string }[] = [
  { status: 'booked', label: 'Booked' },
  { status: 'in_progress', label: 'Repairing' },
  { status: 'awaiting_parts', label: 'Waiting for parts' },
  { status: 'ready', label: 'Ready for collection' },
  { status: 'invoiced', label: 'Completed' },
];

const COLUMN_COLORS: Partial<Record<Job['status'], string>> = {
  booked: 'bg-secondary-50/70',
  in_progress: 'bg-primary-50/60',
  awaiting_parts: 'bg-secondary-50/70',
  ready: 'bg-accent-50/60',
  invoiced: 'bg-background-100/70',
  completed: 'bg-primary-50/60',
  cancelled: 'bg-accent-50/60',
};

const COLUMN_HEADER_DOT: Partial<Record<Job['status'], string>> = {
  booked: 'bg-secondary-400',
  in_progress: 'bg-primary-400',
  awaiting_parts: 'bg-secondary-400',
  ready: 'bg-accent-400',
  invoiced: 'bg-foreground-400',
  completed: 'bg-primary-400',
  cancelled: 'bg-accent-400',
};

interface KanbanBoardProps {
  jobs: Job[];
  vehicles: Vehicle[];
  customers: Customer[];
  onJobClick: (job: Job) => void;
  onStatusChange: (jobId: string, newStatus: Job['status']) => Promise<void>;
}

export default function KanbanBoard({ jobs, vehicles, customers, onJobClick, onStatusChange }: KanbanBoardProps) {
  const [boardJobs, setBoardJobs] = useState<Job[]>(jobs);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<Job['status'] | null>(null);

  // Keep a ref to the latest boardJobs for the drop handler's rollback
  const boardJobsRef = useRef(boardJobs);
  useEffect(() => {
    boardJobsRef.current = boardJobs;
  }, [boardJobs]);

  // Sync from props when jobs change externally, but not during a drag
  useEffect(() => {
    if (draggingId === null) {
      setBoardJobs(jobs);
    }
  }, [jobs, draggingId]);

  function vehicleLabel(vehicleId: string) {
    return vehicles.find((v) => v.id === vehicleId)?.registration ?? '—';
  }

  function customerName(customerId: string) {
    return customers.find((c) => c.id === customerId)?.name ?? '—';
  }

  function jobsForStatus(status: Job['status']) {
    return boardJobs.filter((j) => j.status === status);
  }

  const handleDragStart = useCallback((e: DragEvent, jobId: string) => {
    setDraggingId(jobId);
    e.dataTransfer.setData('text/plain', jobId);
    e.dataTransfer.effectAllowed = 'move';
    requestAnimationFrame(() => {
      (e.target as HTMLElement).classList.add('opacity-50');
    });
  }, []);

  const handleDragEnd = useCallback((e: DragEvent) => {
    setDraggingId(null);
    setDropTarget(null);
    (e.target as HTMLElement).classList.remove('opacity-50');
  }, []);

  const handleDragOver = useCallback((e: DragEvent, status: Job['status']) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropTarget(status);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent, status: Job['status']) => {
    const relatedTarget = e.relatedTarget as HTMLElement | null;
    const currentTarget = e.currentTarget as HTMLElement;
    if (!currentTarget.contains(relatedTarget)) {
      setDropTarget((prev) => (prev === status ? null : prev));
    }
  }, []);

  const handleDrop = useCallback(async (e: DragEvent, newStatus: Job['status']) => {
    e.preventDefault();
    setDropTarget(null);
    const jobId = e.dataTransfer.getData('text/plain');
    if (!jobId) return;

    // Snapshot current state for rollback
    const previousJobs = boardJobsRef.current;

    setBoardJobs((prev) => {
      const job = prev.find((j) => j.id === jobId);
      if (!job || job.status === newStatus) return prev;
      return prev.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j));
    });

    setDraggingId(null);

    try {
      await onStatusChange(jobId, newStatus);
    } catch {
      // Revert on failure
      setBoardJobs(previousJobs);
    }
  }, [onStatusChange]);

  // ---- Mobile stacked view ----
  function MobileView() {
    return (
      <div className="flex flex-col gap-6 md:hidden">
        {COLUMNS.map((col) => {
          const colJobs = jobsForStatus(col.status);
          return (
            <div key={col.status}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${COLUMN_HEADER_DOT[col.status]}`}></span>
                <h3 className="text-sm font-semibold text-foreground-800 font-heading">{col.label}</h3>
                <span className="text-xs text-foreground-500 ml-1">{colJobs.length}</span>
              </div>
              {colJobs.length === 0 ? (
                <p className="text-xs text-foreground-400 italic pl-5">No jobs</p>
              ) : (
                <div className="space-y-2">
                  {colJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      vehicleReg={vehicleLabel(job.vehicleId)}
                      customerNameStr={customerName(job.customerId)}
                      onClick={() => onJobClick(job)}
                      isDragging={draggingId === job.id}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // ---- Desktop kanban ----
  function DesktopKanban() {
    return (
      <div className="hidden md:block overflow-x-auto -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 pb-2">
        <div className="flex gap-4" style={{ minWidth: '1300px' }}>
          {COLUMNS.map((col) => {
            const colJobs = jobsForStatus(col.status);
            const isTarget = dropTarget === col.status;
            return (
              <div
                key={col.status}
                className={`flex-1 min-w-[240px] flex flex-col rounded-xl transition-colors ${
                  COLUMN_COLORS[col.status]
                } ${isTarget ? 'ring-2 ring-primary-300 ring-offset-2' : ''}`}
                onDragOver={(e) => handleDragOver(e, col.status)}
                onDragLeave={(e) => handleDragLeave(e, col.status)}
                onDrop={(e) => handleDrop(e, col.status)}
              >
                {/* Column header */}
                <div className="flex items-center gap-2 px-3 pt-3 pb-2">
                  <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${COLUMN_HEADER_DOT[col.status]}`}></span>
                  <h3 className="text-sm font-semibold text-foreground-800 font-heading">{col.label}</h3>
                  <span className="text-xs text-foreground-500 ml-auto bg-background-50/80 rounded-full px-2 py-0.5 min-w-[22px] text-center">
                    {colJobs.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex flex-col gap-2 p-2 flex-1 min-h-[120px]">
                  {colJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      vehicleReg={vehicleLabel(job.vehicleId)}
                      customerNameStr={customerName(job.customerId)}
                      onClick={() => onJobClick(job)}
                      isDragging={draggingId === job.id}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    />
                  ))}
                  {colJobs.length === 0 && (
                    <p className="text-xs text-foreground-400 italic px-2 py-4 text-center">
                      Drop jobs here
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <>
      <MobileView />
      <DesktopKanban />
    </>
  );
}

// ---- Job Card sub-component ----
interface JobCardProps {
  job: Job;
  vehicleReg: string;
  customerNameStr: string;
  onClick: () => void;
  isDragging: boolean;
  onDragStart: (e: DragEvent, jobId: string) => void;
  onDragEnd: (e: DragEvent) => void;
}

function JobCard({ job, vehicleReg, customerNameStr, onClick, isDragging, onDragStart, onDragEnd }: JobCardProps) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, job.id)}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={`bg-background-50 rounded-lg border border-background-200 p-3 cursor-pointer hover:border-background-300 transition-colors ${
        isDragging ? 'opacity-50' : ''
      }`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <p className="text-sm font-medium text-foreground-900 mb-1.5 truncate">{job.title}</p>
      <div className="flex items-center gap-2 text-xs text-foreground-500">
        <span className="font-mono text-foreground-700">{vehicleReg}</span>
        <span className="text-foreground-300">·</span>
        <span className="truncate">{customerNameStr}</span>
      </div>
      {job.scheduledFor && (
        <p className="mt-1.5 text-[11px] text-foreground-400 flex items-center gap-1">
          <i className="ri-calendar-line text-xs"></i>
          {new Date(job.scheduledFor).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </p>
      )}
    </div>
  );
}