import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listJobs, listVehicles, listCustomers } from '@/lib/dataClient';
import { Skeleton } from '@/components/feature/LoadingState';

function StatCard({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <div className="bg-background-50 border border-background-200 rounded-xl p-5 flex items-center gap-4">
      <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 shrink-0">
        <i className={`${icon} text-xl`} aria-hidden="true"></i>
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground-950 font-heading">{value}</p>
        <p className="text-sm text-foreground-500">{label}</p>
      </div>
    </div>
  );
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [counts, setCounts] = useState<{ jobs: number; vehicles: number; customers: number } | null>(null);

  useEffect(() => {
    if (!user?.garageId) return;
    Promise.all([
      listJobs(user.garageId),
      listVehicles(user.garageId),
      listCustomers(user.garageId),
    ]).then(([jobs, vehicles, customers]) => {
      setCounts({ jobs: jobs.length, vehicles: vehicles.length, customers: customers.length });
    });
  }, [user?.garageId]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading">
        Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''}
      </h1>
      <p className="mt-1 text-sm text-foreground-500">Here&apos;s what&apos;s happening at your garage today.</p>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {counts ? (
          <>
            <StatCard icon="ri-calendar-2-line" label="Active jobs" value={counts.jobs} />
            <StatCard icon="ri-car-line" label="Vehicles on file" value={counts.vehicles} />
            <StatCard icon="ri-team-line" label="Customers" value={counts.customers} />
          </>
        ) : (
          <Skeleton type="card" rows={3} className="col-span-3 grid grid-cols-3 gap-4" />
        )}
      </div>

      <div className="mt-10 bg-background-50 border border-background-200 rounded-xl p-8 text-center">
        <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mx-auto mb-4">
          <i className="ri-roadster-line text-2xl" aria-hidden="true"></i>
        </div>
        <h2 className="text-lg font-semibold text-foreground-800 font-heading">
          No jobs booked yet
        </h2>
        <p className="mt-1.5 text-sm text-foreground-500 max-w-sm mx-auto">
          Add your first customer and vehicle to get started, then book a job into the workshop diary.
        </p>
        <button
          onClick={() => navigate('/dashboard/customers')}
          className="mt-5 px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-md transition-colors"
        >
          Add your first customer
        </button>
      </div>
    </div>
  );
}
