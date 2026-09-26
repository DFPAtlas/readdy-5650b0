import { useState, FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { updateJobSchedule } from '@/lib/dataClient';
import type { Job, Vehicle, Customer } from '@/types';
import Modal from '@/components/feature/Modal';
import Input from '@/components/base/Input';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';
import { useToast } from '@/components/feature/Toast';

const STATUS_LABEL: Record<Job['status'], string> = {
  booked: 'Booked',
  draft: 'Draft',
  ready_to_start: 'Ready to start',
  in_progress: 'Repairing',
  paused: 'Paused',
  awaiting_approval: 'Awaiting approval',
  awaiting_parts: 'Waiting for parts',
  quality_check: 'Quality check',
  ready: 'Ready for collection',
  invoiced: 'Invoiced',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

interface JobDetailModalProps {
  open: boolean;
  onClose: () => void;
  job: Job | null;
  vehicle: Vehicle | undefined;
  customer: Customer | undefined;
  onUpdated: () => void;
}

export default function JobDetailModal({ open, onClose, job, vehicle, customer, onUpdated }: JobDetailModalProps) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [scheduledFor, setScheduledFor] = useState('');
  const [saving, setSaving] = useState(false);

  // Sync local state when job changes
  if (job && scheduledFor !== (job.scheduledFor ?? '')) {
    setScheduledFor(job.scheduledFor ?? '');
  }

  if (!job) return null;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!user?.garageId) return;
    setSaving(true);
    try {
      const updated = await updateJobSchedule(job!.id, scheduledFor || (new Date().toISOString().split('T')[0]), user.garageId);
      addToast('success', 'Schedule updated');
      onUpdated();
      // Update local job ref for immediate display
      job!.scheduledFor = updated.scheduledFor;
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Job details" size="md">
      <div className="space-y-5">
        {/* Read-only info */}
        <div className="space-y-3">
          <div>
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Job</p>
            <p className="text-sm font-medium text-foreground-900">{job.title}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-foreground-500 uppercase tracking-wide">Vehicle</p>
              <p className="text-sm text-foreground-800">
                {vehicle?.registration ?? '—'}
                {vehicle?.make ? ` — ${vehicle.make} ${vehicle.model ?? ''}` : ''}
              </p>
            </div>
            <div>
              <p className="text-xs text-foreground-500 uppercase tracking-wide">Customer</p>
              <p className="text-sm text-foreground-800">{customer?.name ?? '—'}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Status</p>
            <StatusBadge label={STATUS_LABEL[job.status]} />
          </div>

          <div>
            <p className="text-xs text-foreground-500 uppercase tracking-wide">Created</p>
            <p className="text-sm text-foreground-800">
              {new Date(job.createdAt).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Editable schedule */}
        <form onSubmit={handleSave} className="border-t border-background-200 pt-5 space-y-4">
          <Input
            label="Scheduled date"
            type="date"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
          />
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving} className="flex-1">
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}