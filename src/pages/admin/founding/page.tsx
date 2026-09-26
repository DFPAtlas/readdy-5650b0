import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/layouts/DashboardLayout';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import type { FoundingApplication, FoundingDashboardData, ApplicationStatus } from '@/types/founding';
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from '@/types/founding';
import { supabase } from '@/lib/supabase';

const SUPABASE_FN = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-founding-applications`;

function useFoundingData() {
  const [data, setData] = useState<FoundingDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { session } } = await (await import('@/lib/supabase')).supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ action: 'list_applications' }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message || 'Failed');
      setData(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

type ViewMode = 'table' | 'kanban';

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...Object.entries(APPLICATION_STATUS_LABELS).map(([value, label]) => ({ value, label })),
];

const STATUS_COLUMNS: ApplicationStatus[] = [
  'submitted', 'reviewing', 'needs_information', 'waitlisted', 'approved',
  'invited', 'activated', 'onboarding', 'active',
];

export default function FoundingApplicationsBoard() {
  const { data, loading, error, refetch } = useFoundingData();
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortKey, setSortKey] = useState<'submitted_at' | 'garage_trading_name' | 'priority'>('submitted_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [onboardingStats, setOnboardingStats] = useState<{ total: number; inProgress: number; blocked: number; completed: number; notStarted: number } | null>(null);

  const fetchOnboardingStats = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-onboarding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ action: 'get_onboarding_state' }),
      });
      // We just need aggregated stats — for admin oversight we query directly via service role in a future version
      // For now, show the CRM-side onboarding summary from application statuses
    } catch { /* not critical */ }
  }, []);

  useEffect(() => { fetchOnboardingStats(); }, [fetchOnboardingStats]);

  const applications = data?.applications ?? [];
  const summary = data?.summary;

  // Derive onboarding stats from application statuses
  const onboardingSummary = {
    notStarted: applications.filter(a => a.status === 'activated').length,
    inProgress: applications.filter(a => a.status === 'onboarding').length,
    completed: applications.filter(a => a.status === 'active').length,
    totalActive: applications.filter(a => ['activated', 'onboarding', 'active'].includes(a.status)).length,
  };

  const filtered = applications
    .filter((a) => {
      if (search) {
        const q = search.toLowerCase();
        const match =
          a.garage_trading_name.toLowerCase().includes(q) ||
          a.reference_number.toLowerCase().includes(q) ||
          a.contact_first_name.toLowerCase().includes(q) ||
          a.contact_last_name.toLowerCase().includes(q) ||
          a.business_email.toLowerCase().includes(q) ||
          (a.town_city || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      if (statusFilter && a.status !== statusFilter) return false;
      if (priorityFilter && a.priority !== priorityFilter) return false;
      return true;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'submitted_at') cmp = new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime();
      else if (sortKey === 'garage_trading_name') cmp = a.garage_trading_name.localeCompare(b.garage_trading_name);
      else if (sortKey === 'priority') {
        const order = { critical: 4, high: 3, medium: 2, low: 1 };
        cmp = (order[a.priority] || 2) - (order[b.priority] || 2);
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });

  const renderStatusBadge = (status: ApplicationStatus) => (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${APPLICATION_STATUS_COLORS[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'active' ? 'bg-primary-500' : status === 'rejected' ? 'bg-accent-500' : status === 'approved' ? 'bg-primary-500' : 'bg-current opacity-40'}`} />
      {APPLICATION_STATUS_LABELS[status]}
    </span>
  );

  const renderPriorityBadge = (priority: string) => (
    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS] || 'bg-gray-100 text-gray-600'}`}>
      {PRIORITY_LABELS[priority as keyof typeof PRIORITY_LABELS] || priority}
    </span>
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 flex items-center justify-center min-h-[400px]">
          <div className="flex items-center gap-3">
            <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
            <span className="text-sm text-foreground-500">Loading applications...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[400px] gap-4">
          <div className="w-12 h-12 flex items-center justify-center rounded-full bg-accent-50">
            <i className="ri-error-warning-line text-accent-500 text-xl" />
          </div>
          <p className="text-sm text-foreground-600">{error}</p>
          <Button variant="outline" size="sm" onClick={refetch}>Retry</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Founding Applications</h1>
            <p className="text-sm text-foreground-500 mt-1">
              Review and manage founding garage applications
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={refetch}>
            <i className="ri-refresh-line mr-1" /> Refresh
          </Button>
        </div>

        {/* Summary Cards */}
        {summary && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
              {[
                { label: 'Total Active', value: summary.totalActive, icon: 'ri-file-list-3-line', color: 'bg-blue-50 text-blue-700' },
                { label: 'Needs Review', value: summary.needsReview, icon: 'ri-eye-line', color: 'bg-secondary-50 text-secondary-700' },
                { label: 'Approved', value: summary.approvedNotInvited, icon: 'ri-check-double-line', color: 'bg-primary-50 text-primary-700' },
                { label: 'Activated', value: summary.activated, icon: 'ri-rocket-line', color: 'bg-teal-50 text-teal-700' },
                { label: 'Places Left', value: `${summary.remainingPlaces}/${summary.foundingCapacity}`, icon: 'ri-user-add-line', color: 'bg-purple-50 text-purple-700' },
              ].map((card) => (
                <div key={card.label} className="bg-background-50 border border-background-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-7 h-7 flex items-center justify-center rounded-full ${card.color}`}>
                      <i className={`${card.icon} text-xs`} />
                    </div>
                    <span className="text-xs text-foreground-500">{card.label}</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground-950">{card.value}</p>
                </div>
              ))}
            </div>

            {/* Onboarding Oversight */}
            {onboardingSummary.totalActive > 0 && (
              <div className="mb-6">
                <h2 className="text-sm font-semibold text-foreground-700 mb-3 flex items-center gap-2">
                  <i className="ri-rocket-2-line text-accent-500" /> Onboarding Progress
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Not Started', value: onboardingSummary.notStarted, icon: 'ri-checkbox-blank-circle-line', color: 'bg-gray-50 text-gray-600', note: 'Activated but not begun' },
                    { label: 'In Progress', value: onboardingSummary.inProgress, icon: 'ri-loader-4-line', color: 'bg-secondary-50 text-secondary-700', note: 'Currently setting up' },
                    { label: 'Completed', value: onboardingSummary.completed, icon: 'ri-check-double-line', color: 'bg-primary-50 text-primary-700', note: 'Active & running' },
                    { label: 'Total Active Garages', value: onboardingSummary.totalActive, icon: 'ri-building-line', color: 'bg-accent-50 text-accent-700', note: 'All activated+' },
                  ].map(card => (
                    <div key={card.label} className="bg-background-50 border border-background-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-7 h-7 flex items-center justify-center rounded-full ${card.color}`}>
                          <i className={`${card.icon} text-xs`} />
                        </div>
                        <span className="text-xs text-foreground-500">{card.label}</span>
                      </div>
                      <p className="text-2xl font-bold text-foreground-950">{card.value}</p>
                      <p className="text-[10px] text-foreground-400 mt-1">{card.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
          <div className="flex-1 w-full sm:max-w-xs">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, reference..."
              className="text-sm"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Select
              options={STATUS_FILTER_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder="All statuses"
              className="text-sm"
            />
            <Select
              options={[
                { value: '', label: 'All priorities' },
                { value: 'critical', label: 'Critical' },
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' },
              ]}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              placeholder="All priorities"
              className="text-sm"
            />
            <Select
              options={[
                { value: 'submitted_at-desc', label: 'Newest first' },
                { value: 'submitted_at-asc', label: 'Oldest first' },
                { value: 'garage_trading_name-asc', label: 'Name A-Z' },
                { value: 'priority-desc', label: 'Highest priority' },
              ]}
              value={`${sortKey}-${sortDir}`}
              onChange={(e) => {
                const [k, d] = e.target.value.split('-');
                setSortKey(k as typeof sortKey);
                setSortDir(d as 'asc' | 'desc');
              }}
              placeholder="Sort by"
              className="text-sm"
            />
            {/* View toggle */}
            <div className="flex items-center bg-background-100 rounded-lg p-0.5">
              <button
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${viewMode === 'table' ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}
              >
                <i className="ri-list-check mr-1" /> Table
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${viewMode === 'kanban' ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}
              >
                <i className="ri-layout-column-line mr-1" /> Kanban
              </button>
            </div>
          </div>
        </div>

        {/* Results count */}
        <p className="text-xs text-foreground-400 mb-4">
          {filtered.length} application{filtered.length !== 1 ? 's' : ''}
          {(search || statusFilter || priorityFilter) && ` matching filters`}
        </p>

        {/* Table View */}
        {viewMode === 'table' && (
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100/50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Reference</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Garage</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Contact</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider hidden md:table-cell">Location</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider hidden lg:table-cell">Submitted</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider hidden sm:table-cell">Priority</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-sm text-foreground-400">
                        <div className="flex flex-col items-center gap-2">
                          <i className="ri-inbox-line text-2xl" />
                          <span>No applications found</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((app) => (
                      <tr key={app.id} className="hover:bg-background-100/50 transition-colors">
                        <td className="px-4 py-3">
                          <span className="text-xs font-mono text-foreground-600 whitespace-nowrap">{app.reference_number}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-sm font-semibold text-foreground-900">{app.garage_trading_name}</p>
                            <p className="text-xs text-foreground-400">{app.business_type}{app.business_type_other ? ` — ${app.business_type_other}` : ''}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm text-foreground-800">{app.contact_first_name} {app.contact_last_name}</p>
                          <p className="text-xs text-foreground-400">{app.business_email}</p>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <span className="text-xs text-foreground-500">{app.town_city}, {app.postcode}</span>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className="text-xs text-foreground-500 whitespace-nowrap">
                            {new Date(app.submitted_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </td>
                        <td className="px-4 py-3">{renderStatusBadge(app.status)}</td>
                        <td className="px-4 py-3 hidden sm:table-cell">{renderPriorityBadge(app.priority)}</td>
                        <td className="px-4 py-3 text-right">
                          <Link to={`/admin/founding/${app.id}`}>
                            <Button variant="outline" size="sm">
                              View
                              <i className="ri-arrow-right-line ml-1" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Kanban View */}
        {viewMode === 'kanban' && (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4" style={{ minWidth: '1400px' }}>
              {STATUS_COLUMNS.map((status) => {
                const columnApps = filtered.filter((a) => a.status === status);
                return (
                  <div key={status} className="flex-1 min-w-[180px] bg-background-50 border border-background-200 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${APPLICATION_STATUS_COLORS[status]}`}>
                        {APPLICATION_STATUS_LABELS[status]}
                      </span>
                      <span className="text-xs text-foreground-400">{columnApps.length}</span>
                    </div>
                    <div className="space-y-2">
                      {columnApps.map((app) => (
                        <Link
                          key={app.id}
                          to={`/admin/founding/${app.id}`}
                          className="block bg-background-50 border border-background-200 rounded-lg p-3 hover:border-primary-200 transition-colors cursor-pointer"
                        >
                          <p className="text-sm font-semibold text-foreground-900 truncate">{app.garage_trading_name}</p>
                          <p className="text-xs text-foreground-500 mt-0.5">{app.reference_number}</p>
                          <div className="flex items-center gap-2 mt-2">
                            {renderPriorityBadge(app.priority)}
                            <span className="text-[10px] text-foreground-400">
                              {app.num_technicians || 0} tech{app.num_technicians !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </Link>
                      ))}
                      {columnApps.length === 0 && (
                        <p className="text-xs text-foreground-300 text-center py-4">No applications</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}