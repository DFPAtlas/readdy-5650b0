import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { listJobs, listVehicles, listCustomers } from '@/lib/dataClient';
import type { Job, Vehicle, Customer } from '@/types';
import Table from '@/components/feature/Table';
import StatusBadge from '@/components/feature/StatusBadge';
import EmptyState from '@/components/feature/EmptyState';

const STATUS_LABEL: Record<Job['status'], string> = {
  booked: 'Booked',
  in_progress: 'Repairing',
  awaiting_parts: 'Waiting for parts',
  ready: 'Ready for collection',
  invoiced: 'Completed',
};

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    if (!user?.garageId) return;
    Promise.all([
      listJobs(user.garageId),
      listVehicles(user.garageId),
      listCustomers(user.garageId),
    ]).then(([j, v, c]) => {
      setJobs(j);
      setVehicles(v);
      setCustomers(c);
    });
  }, [user?.garageId]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Workshop</h1>
        <p className="mt-1 text-sm text-foreground-500">
          Jobs currently booked or in progress. Full drag-and-drop scheduling lands in Phase 4.
        </p>
      </div>

      {jobs !== null && jobs.length === 0 ? (
        <EmptyState
          icon="ri-calendar-2-line"
          title="No jobs booked yet"
          description="Job booking and workshop scheduling is the next build milestone (Phase 4). Add customers and vehicles now so they're ready when it lands."
        />
      ) : (
        <Table
          loading={jobs === null}
          columns={[
            { key: 'title', header: 'Job' },
            { key: 'vehicle', header: 'Vehicle' },
            { key: 'customer', header: 'Customer' },
            { key: 'status', header: 'Status' },
          ]}
          data={(jobs ?? []).map((j) => ({
            title: j.title,
            vehicle: vehicles.find((v) => v.id === j.vehicleId)?.registration ?? '—',
            customer: customers.find((c) => c.id === j.customerId)?.name ?? '—',
            status: <StatusBadge label={STATUS_LABEL[j.status]} />,
          }))}
          emptyTitle="No jobs yet"
        />
      )}
    </div>
  );
}
