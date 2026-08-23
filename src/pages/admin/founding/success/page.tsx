import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { MILESTONE_DEFINITIONS, FEEDBACK_TYPE_LABELS, FEEDBACK_STATUS_LABELS } from '@/types/help';
import type { MilestoneKey, FeedbackStatus } from '@/types/help';

interface GarageSuccessSummary {
  garage_id: string;
  garage_name: string;
  onboarding_status: string;
  milestones_achieved: number;
  total_milestones: number;
  feedback_count: number;
  blocking_feedback: number;
  last_activity: string | null;
  tours_completed: number;
}

export default function AdminFoundingSuccess() {
  const [garages, setGarages] = useState<GarageSuccessSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterText, setFilterText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        // Get all garages
        const { data: allGarages, error: gErr } = await supabase
          .from('garages')
          .select('id, garage_name');
        if (gErr) throw gErr;

        // Get onboarding status
        const { data: onboarding } = await supabase
          .from('garage_onboarding')
          .select('garage_id, status');

        // Get milestones
        const { data: milestones } = await supabase
          .from('garage_success_milestones')
          .select('garage_id, milestone_key, status');

        // Get feedback
        const { data: feedback } = await supabase
          .from('product_feedback')
          .select('garage_id, impact, status');

        // Build summary
        const summary: GarageSuccessSummary[] = (allGarages || []).map(g => {
          const onb = (onboarding || []).find(o => o.garage_id === g.id);
          const garageMilestones = (milestones || []).filter(m => m.garage_id === g.id);
          const achieved = garageMilestones.filter(m => m.status === 'achieved').length;
          const garageFeedback = (feedback || []).filter(f => f.garage_id === g.id);
          const blocking = garageFeedback.filter(f => f.impact === 'blocking').length;

          return {
            garage_id: g.id,
            garage_name: g.garage_name || 'Unnamed Garage',
            onboarding_status: onb?.status || 'unknown',
            milestones_achieved: achieved,
            total_milestones: MILESTONE_DEFINITIONS.length,
            feedback_count: garageFeedback.length,
            blocking_feedback: blocking,
            last_activity: onb?.status === 'completed' ? 'Active' : 'Onboarding',
            tours_completed: 0,
          };
        });

        setGarages(summary);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return garages.filter(g => {
      const matchesText = !filterText || g.garage_name.toLowerCase().includes(filterText.toLowerCase());
      const matchesStatus = statusFilter === 'all' || g.onboarding_status === statusFilter;
      return matchesText && matchesStatus;
    });
  }, [garages, filterText, statusFilter]);

  // Stats
  const totalGarages = garages.length;
  const completedOnboarding = garages.filter(g => g.onboarding_status === 'completed').length;
  const avgMilestones = garages.length > 0
    ? Math.round(garages.reduce((sum, g) => sum + g.milestones_achieved, 0) / garages.length)
    : 0;
  const totalBlocking = garages.reduce((sum, g) => sum + g.blocking_feedback, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
        <span className="ml-2 text-sm text-foreground-500">Loading garage success data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-accent-50 mb-4">
          <i className="ri-error-warning-line text-accent-500 text-3xl" />
        </div>
        <p className="text-sm text-accent-600 mb-4">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground-950">Founding Garage Success Hub</h1>
          <p className="text-sm text-foreground-500 mt-1">Monitor adoption, milestones, and feedback across all founding garages.</p>
        </div>
        <Link
          to="/admin/founding"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-foreground-600 hover:text-foreground-800 border border-background-200 rounded-lg hover:bg-background-50 cursor-pointer transition-colors"
        >
          <i className="ri-arrow-left-line" /> Founding Applications
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wider">Active Garages</p>
          <p className="text-2xl font-bold text-foreground-950 mt-1">{totalGarages}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wider">Onboarding Done</p>
          <p className="text-2xl font-bold text-foreground-950 mt-1">{completedOnboarding}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wider">Avg. Milestones</p>
          <p className="text-2xl font-bold text-foreground-950 mt-1">{avgMilestones}/{MILESTONE_DEFINITIONS.length}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wider">Blocking Feedback</p>
          <p className={`text-2xl font-bold mt-1 ${totalBlocking > 0 ? 'text-accent-600' : 'text-foreground-950'}`}>{totalBlocking}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400 text-sm" />
          <input
            type="text"
            value={filterText}
            onChange={e => setFilterText(e.target.value)}
            placeholder="Search garages..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
        >
          <option value="all">All Statuses</option>
          <option value="completed">Onboarding Complete</option>
          <option value="in_progress">In Progress</option>
          <option value="not_started">Not Started</option>
        </select>
      </div>

      {/* Garage Table */}
      <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-background-200 bg-background-50">
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Garage</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Onboarding</th>
                <th className="text-center px-4 py-3 font-medium text-foreground-600">Milestones</th>
                <th className="text-center px-4 py-3 font-medium text-foreground-600">Feedback</th>
                <th className="text-center px-4 py-3 font-medium text-foreground-600">Blocking</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600">Last Activity</th>
                <th className="text-right px-4 py-3 font-medium text-foreground-600" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(g => (
                <tr key={g.garage_id} className="border-b border-background-100 hover:bg-background-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <Link
                      to={`/admin/founding/success/${g.garage_id}`}
                      className="font-medium text-foreground-900 hover:text-accent-600 transition-colors cursor-pointer"
                    >
                      {g.garage_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      g.onboarding_status === 'completed' ? 'bg-primary-100 text-primary-700' :
                      g.onboarding_status === 'in_progress' ? 'bg-secondary-100 text-secondary-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {g.onboarding_status === 'completed' ? 'Complete' :
                       g.onboarding_status === 'in_progress' ? 'In Progress' : 'Not Started'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-medium text-foreground-900">{g.milestones_achieved}/{g.total_milestones}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-foreground-600">{g.feedback_count}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {g.blocking_feedback > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-accent-100 text-accent-700">
                        {g.blocking_feedback}
                      </span>
                    ) : (
                      <span className="text-foreground-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-foreground-500">
                    {g.last_activity || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/admin/founding/success/${g.garage_id}`}
                      className="text-xs text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap"
                    >
                      View Details <i className="ri-arrow-right-line" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-foreground-400">
                    No garages match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}