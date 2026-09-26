import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listJobs, listVehicles, listCustomers } from '@/lib/dataClient';
import { Skeleton } from '@/components/feature/LoadingState';
import { supabase } from '@/lib/supabase';
import { DEFAULT_CHECKLIST_ITEMS } from '@/types/onboarding';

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

function OnboardingChecklist({ onDismiss }: { onDismiss: () => void }) {
  const navigate = useNavigate();
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [dismissed, setDismissed] = useState(false);

  const toggleItem = (id: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const completedCount = checkedItems.size;
  const totalItems = DEFAULT_CHECKLIST_ITEMS.length;
  const allDone = completedCount >= 4; // Allow dismiss after 4 essential items

  if (dismissed) return null;

  return (
    <div className="mb-8 bg-accent-50 border border-accent-200 rounded-xl p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground-950 flex items-center gap-2">
            <i className="ri-check-double-line text-emerald-600" /> Your workshop is ready
          </h2>
          <p className="text-sm text-foreground-600 mt-1">Here are some recommended next steps to get started:</p>
        </div>
        {allDone && (
          <button
            type="button"
            onClick={() => { setDismissed(true); onDismiss(); }}
            className="text-xs text-foreground-400 hover:text-foreground-600 cursor-pointer whitespace-nowrap"
          >
            <i className="ri-close-line" /> Dismiss
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-foreground-500 mb-1.5">
          <span>{completedCount} of {totalItems} completed</span>
          <span>{Math.round((completedCount / totalItems) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-background-200 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${(completedCount / totalItems) * 100}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {DEFAULT_CHECKLIST_ITEMS.map(item => {
          const checked = checkedItems.has(item.id);
          return (
            <div key={item.id} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors ${
                  checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-background-300 hover:border-emerald-400'
                }`}
              >
                {checked && <i className="ri-check-line text-xs" />}
              </button>
              <button
                type="button"
                onClick={() => navigate(item.action)}
                className={`text-sm text-left cursor-pointer transition-colors whitespace-nowrap ${
                  checked ? 'text-foreground-400 line-through' : 'text-foreground-700 hover:text-accent-600'
                }`}
              >
                {item.label}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [counts, setCounts] = useState<{ jobs: number; vehicles: number; customers: number } | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [checklistDismissed, setChecklistDismissed] = useState(false);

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

  // Check if onboarding was just completed
  useEffect(() => {
    if (!user?.garageId) return;

    const checkOnboarding = async () => {
      try {
        const token = (await supabase.auth.getSession()).data.session?.access_token;
        if (!token) return;

        const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-onboarding`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ action: 'get_onboarding_state' }),
        });

        const json = await res.json();
        if (json.code === 'OK' && json.data?.onboarding?.status === 'completed') {
          // Check local storage — only show checklist once
          const dismissed = localStorage.getItem(`gf_checklist_dismissed_${user.garageId}`);
          if (!dismissed) {
            setShowChecklist(true);
          }
        }
      } catch { /* quiet */ }
    };

    checkOnboarding();
  }, [user?.garageId]);

  const handleChecklistDismiss = () => {
    setShowChecklist(false);
    setChecklistDismissed(true);
    if (user?.garageId) {
      localStorage.setItem(`gf_checklist_dismissed_${user.garageId}`, 'true');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading">
        Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''}
      </h1>
      <p className="mt-1 text-sm text-foreground-500">Here&apos;s what&apos;s happening at your garage today.</p>

      {/* Onboarding Success Checklist */}
      {showChecklist && <div className="mt-6"><OnboardingChecklist onDismiss={handleChecklistDismiss} /></div>}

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