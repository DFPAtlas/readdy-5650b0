import { useEffect, useState, FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { listVehicles, listCustomers, createVehicle } from '@/lib/dataClient';
import type { Vehicle, Customer } from '@/types';
import Table from '@/components/feature/Table';
import Modal from '@/components/feature/Modal';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Button from '@/components/base/Button';
import { useToast } from '@/components/feature/Toast';

export default function VehiclesPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [vehicles, setVehicles] = useState<Vehicle[] | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [registration, setRegistration] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function refresh() {
    if (!user?.garageId) return;
    const [v, c] = await Promise.all([listVehicles(user.garageId), listCustomers(user.garageId)]);
    setVehicles(v);
    setCustomers(c);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.garageId]);

  function customerName(customerId: string) {
    return customers.find((c) => c.id === customerId)?.name ?? '—';
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user?.garageId || !customerId) return;
    setSubmitting(true);
    try {
      await createVehicle(user.garageId, {
        registration: registration.toUpperCase(),
        make: make || undefined,
        model: model || undefined,
        customerId,
      });
      setRegistration('');
      setMake('');
      setModel('');
      setCustomerId('');
      setModalOpen(false);
      addToast('success', 'Vehicle added');
      refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Vehicles</h1>
          <p className="mt-1 text-sm text-foreground-500">Every vehicle your garage has worked on.</p>
        </div>
        <Button
          variant="primary"
          leadingIcon="ri-add-line"
          onClick={() => setModalOpen(true)}
          disabled={customers.length === 0}
        >
          Add vehicle
        </Button>
      </div>

      {customers.length === 0 && (
        <p className="mb-4 text-sm text-foreground-500">
          Add a customer first before you can attach a vehicle to their record.
        </p>
      )}

      <Table
        loading={vehicles === null}
        columns={[
          { key: 'registration', header: 'Registration' },
          { key: 'makeModel', header: 'Make / Model' },
          { key: 'owner', header: 'Owner' },
        ]}
        data={(vehicles ?? []).map((v) => ({
          registration: v.registration,
          makeModel: [v.make, v.model].filter(Boolean).join(' ') || '—',
          owner: customerName(v.customerId),
        }))}
        emptyTitle="No vehicles yet"
        emptyDescription="Add a vehicle to a customer record to start tracking service history."
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add vehicle">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Registration"
            required
            value={registration}
            onChange={(e) => setRegistration(e.target.value)}
          />
          <Input label="Make" value={make} onChange={(e) => setMake(e.target.value)} />
          <Input label="Model" value={model} onChange={(e) => setModel(e.target.value)} />
          <Select
            label="Owner"
            required
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            placeholder="Select a customer"
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Button type="submit" variant="primary" loading={submitting} className="w-full">
            Add vehicle
          </Button>
        </form>
      </Modal>
    </div>
  );
}
