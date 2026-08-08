import { useState, FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createJob } from '@/lib/dataClient';
import type { Customer, Vehicle } from '@/types';
import Modal from '@/components/feature/Modal';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Button from '@/components/base/Button';
import { useToast } from '@/components/feature/Toast';

interface BookJobModalProps {
  open: boolean;
  onClose: () => void;
  customers: Customer[];
  vehicles: Vehicle[];
  onCreated: () => void;
}

export default function BookJobModal({ open, onClose, customers, vehicles, onCreated }: BookJobModalProps) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [customerId, setCustomerId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [title, setTitle] = useState('');
  const [scheduledFor, setScheduledFor] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  const customerVehicles = vehicles.filter((v) => v.customerId === customerId);
  const canSubmit = customerId && vehicleId && title.trim();

  function reset() {
    setCustomerId('');
    setVehicleId('');
    setTitle('');
    setScheduledFor(new Date().toISOString().split('T')[0]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user?.garageId || !customerId || !vehicleId) return;
    setSubmitting(true);
    try {
      await createJob(user.garageId, {
        vehicleId,
        customerId,
        title: title.trim(),
        scheduledFor: scheduledFor || undefined,
      });
      reset();
      onClose();
      addToast('success', 'Job booked');
      onCreated();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => { reset(); onClose(); }}
      title="Book a job"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Customer"
          required
          value={customerId}
          onChange={(e) => {
            setCustomerId(e.target.value);
            setVehicleId('');
          }}
          placeholder="Select a customer"
          options={customers.map((c) => ({ value: c.id, label: c.name }))}
        />

        {customerId && customerVehicles.length === 0 ? (
          <div className="flex items-start gap-2 p-3 rounded-md bg-secondary-50 text-secondary-800 text-sm">
            <i className="ri-information-line mt-0.5 flex-shrink-0"></i>
            <span>This customer has no vehicles on file — add one from the Vehicles page first.</span>
          </div>
        ) : (
          <Select
            label="Vehicle"
            required
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            placeholder={customerId ? 'Select a vehicle' : 'Pick a customer first'}
            disabled={!customerId}
            options={customerVehicles.map((v) => ({
              value: v.id,
              label: `${v.registration}${v.make ? ` — ${v.make} ${v.model ?? ''}` : ''}`,
            }))}
          />
        )}

        <Input
          label="Job title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Full service, Brake pads front, MOT test"
        />

        <Input
          label="Scheduled date"
          type="date"
          value={scheduledFor}
          onChange={(e) => setScheduledFor(e.target.value)}
        />

        <Button
          type="submit"
          variant="primary"
          loading={submitting}
          disabled={!canSubmit}
          className="w-full"
        >
          Book job
        </Button>
      </form>
    </Modal>
  );
}