import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { FEEDBACK_TYPE_LABELS, FEEDBACK_TYPE_ICONS, FEEDBACK_STATUS_LABELS, FEEDBACK_STATUS_COLORS, HEALTH_BAND_LABELS, HEALTH_BAND_COLORS } from '@/types/help';
import type { FeedbackType, FeedbackStatus, HealthBand } from '@/types/help';

interface AdminFeedbackItem {
  id: string;
  garage_name: string;
  garage_id: string;
  feedback_type: FeedbackType;
  title: string;
  summary: string;
  status: FeedbackStatus;
  priority: string;
  impact: string;
  reference_number: string | null;
  needs_help: boolean;
  founding_garage: boolean;
  created_at: string;
  assigned_to: string | null;
}

interface HealthSummary {
  healthy: number;
  needs_attention: number;
  at_risk: number;
}

export default function AdminFeedbackPage() {
  const [items, setItems] = useState<AdminFeedbackItem[]>([]);
  const [healthSummary, setHealthSummary] = useState<HealthSummary>({ healthy: 0, needs_attention: 0, at_risk: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewTab, setViewTab] = useState<'inbox' | 'bugs' | 'features' | 'health'>('inbox');
  const [statusFilter, setStatusFilter] = useState<string>('new');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [garageFilter, setGarageFilter] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const session = await supabase.auth.getSession();
        const userId = session.data.session?.user?.id;
        if (!userId) { setError('Not authenticated.'); setLoading(false); return; }

        const { data: role } = await supabase
          .from('internal_user_roles')
          .select('role')
          .eq('user_id', userId)
          .maybeSingle();
        if (!role) { setError('Admin access required.'); setLoading(false); return; }
        setIsAdmin(true);

        // Get all feedback with garage names
        const { data: feedback } = await supabase
          .from('product_feedback')
          .select('id, garage_id, feedback_type, title, summary, status, priority, impact, reference_number, needs_help, founding_garage, created_at, assigned_to')
          .order('created_at', { ascending: false });

        // Get garage names
        const garageIds = [...new Set((feedback || []).map(f => f.garage_id).filter(Boolean))];
        let garageNames: Record<string, string> = {};
        if (garageIds.length > 0) {
          const { data: garages } = await supabase
            .from('garages')
            .select('id, garage_name')
            .in('id', garageIds as string[]);
          garageNames = {};
          (garages || []).forEach(g => { garageNames[g.id] = g.garage_name || 'Unnamed'; });
        }

        setItems((feedback || []).map(f => ({
          ...f,
          garage_name: garageNames[f.garage_id] || 'Unknown Garage',
        })));

        // Health snapshots
        const { data: snapshots } = await supabase
          .from('garage_health_snapshots')
          .select('health_band')
          .order('snapshot_date', { ascending: false });

        if (snapshots) {
          const latestByGarage: Record<string, string> = {};
          snapshots.forEach(s => {
            if (!latestByGarage[s.health_band as string]) {
              // Simple count by band using a different approach
            }
          });
          const countByBand: Record<string, number> = {};
          const seen: Set<string> = new Set();
          // Get all garage IDs and their latest band
          const { data: allSnaps } = await supabase
            .from('garage_health_snapshots')
            .select('garage_id, health_band, snapshot_date')
            .order('snapshot_date', { ascending: false });

          (allSnaps || []).forEach(s => {
            if (!seen.has(s.garage_id)) {
              seen.add(s.garage_id);
              countByBand[s.health_band] = (countByBand[s.health_band] || 0) + 1;
            }
          });
          setHealthSummary({
            healthy: countByBand.healthy || 0,
            needs_attention: countByBand.needs_attention || 0,
            at_risk: countByBand.at_risk || 0,
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    let result = items;

    if (viewTab === 'bugs') {
      result = result.filter(i => i.feedback_type === 'bug_report');
    } else if (viewTab === 'features') {
      result = result.filter(i => i.feedback_type === 'feature_request');
    }

    if (statusFilter !== 'all') result = result.filter(i => i.status === statusFilter);
    if (typeFilter !== 'all') result = result.filter(i => i.feedback_type === typeFilter);
    if (garageFilter) result = result.filter(i => i.garage_name.toLowerCase().includes(garageFilter.toLowerCase()));

    return result;
  }, [items, viewTab, statusFilter, typeFilter, garageFilter]);

  const newCount = items.filter(i => i.status === 'new').length;
  const blockingCount = items.filter(i => i.impact === 'blocking' && (i.status === 'new' || i.status === 'under_review')).length;
  const needsHelpCount = items.filter(i => i.needs_help && i.status === 'new').length;
  const openBugs = items.filter(i => i.feedback_type === 'bug_report' && i.status === 'new').length;
  const featurePending = items.filter(i => i.feedback_type === 'feature_request' && i.status === 'new').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
        <span className="ml-2 text-sm text-foreground-500">Loading feedback dashboard...</span>
      </div>
    );
  }

  if (error && !isAdmin) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-accent-600 mb-4">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground-950">Feedback Command Centre</h1>
        <p className="text-sm text-foreground-500 mt-1">Manage feedback, bugs, feature requests and garage health across all founding garages.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Link to="/admin/feedback?tab=inbox&status=new" className="bg-background-50 border border-background-200 rounded-xl p-4 hover:border-background-300 transition-colors cursor-pointer">
          <p className="text-xs text-foreground-500">New Feedback</p>
          <p className="text-2xl font-bold text-primary-600 mt-1">{newCount}</p>
        </Link>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Open Bugs</p>
          <p className={`text-2xl font-bold mt-1 ${openBugs > 0 ? 'text-accent-600' : 'text-foreground-950'}`}>{openBugs}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Blocking</p>
          <p className={`text-2xl font-bold mt-1 ${blockingCount > 0 ? 'text-accent-600' : 'text-foreground-950'}`}>{blockingCount}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Needs Help</p>
          <p className={`text-2xl font-bold mt-1 ${needsHelpCount > 0 ? 'text-secondary-600' : 'text-foreground-950'}`}>{needsHelpCount}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Feature Requests</p>
          <p className="text-2xl font-bold text-foreground-950 mt-1">{featurePending}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">At Risk Garages</p>
          <p className={`text-2xl font-bold mt-1 ${healthSummary.at_risk > 0 ? 'text-accent-600' : 'text-foreground-950'}`}>{healthSummary.at_risk}</p>
        </div>
      </div>

      {/* Health bar */}
      <div className="grid grid-cols-3 gap-3">
        {(['healthy', 'needs_attention', 'at_risk'] as HealthBand[]).map(band => (
          <div key={band} className={`rounded-xl p-4 ${band === 'at_risk' ? 'bg-accent-50 border border-accent-200' : band === 'needs_attention' ? 'bg-secondary-50 border border-secondary-200' : 'bg-primary-50 border border-primary-200'}`}>
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${band === 'at_risk' ? 'text-accent-700' : band === 'needs_attention' ? 'text-secondary-700' : 'text-primary-700'}`}>
                {HEALTH_BAND_LABELS[band]}
              </span>
              <span className={`text-lg font-bold ${band === 'at_risk' ? 'text-accent-700' : band === 'needs_attention' ? 'text-secondary-700' : 'text-primary-700'}`}>
                {healthSummary[band]}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-1 bg-background-100 rounded-full px-1 py-1">
        {[
          { key: 'inbox', label: 'Inbox', icon: 'ri-inbox-line' },
          { key: 'bugs', label: 'Bugs', icon: 'ri-bug-line' },
          { key: 'features', label: 'Features', icon: 'ri-lightbulb-line' },
          { key: 'health', label: 'Health', icon: 'ri-heart-pulse-line' },
        ].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setViewTab(tab.key as typeof viewTab)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium cursor-pointer whitespace-nowrap transition-colors ${
              viewTab === tab.key ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'
            }`}
          >
            <i className={tab.icon} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      {viewTab !== 'health' && (
        <div className="flex items-center gap-3 flex-wrap">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400">
            <option value="all">All Statuses</option>
            {Object.entries(FEEDBACK_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400">
            <option value="all">All Types</option>
            {Object.entries(FEEDBACK_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input type="text" value={garageFilter} onChange={e => setGarageFilter(e.target.value)} placeholder="Filter by garage..." className="px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400 w-48" />
          <span className="text-xs text-foreground-400">{filtered.length} items</span>
        </div>
      )}

      {/* Health view */}
      {viewTab === 'health' ? (
        <div className="bg-background-50 border border-background-200 rounded-xl p-8 text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
            <i className="ri-heart-pulse-line text-foreground-400 text-3xl" />
          </div>
          <p className="text-sm text-foreground-500 mb-1">Garage health monitoring is active</p>
          <p className="text-xs text-foreground-400 mb-4">{healthSummary.healthy + healthSummary.needs_attention + healthSummary.at_risk} garages tracked · Health scores updated on schedule</p>
          <Link to="/admin/founding/success" className="inline-flex items-center gap-1.5 text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer">
            View Garage Success Hub <i className="ri-arrow-right-line" />
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-xl p-12 text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
            <i className="ri-inbox-line text-foreground-400 text-3xl" />
          </div>
          <p className="text-sm text-foreground-500">No items match your filters.</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200 bg-background-50">
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Ref</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Garage</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Title</th>
                  <th className="text-center px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Type</th>
                  <th className="text-center px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Status</th>
                  <th className="text-center px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Impact</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Date</th>
                  <th className="text-right px-4 py-3 font-medium text-foreground-600 whitespace-nowrap" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-background-100 hover:bg-background-50/50 transition-colors">
                    <td className="px-4 py-3 text-xs text-foreground-400 font-mono">{item.reference_number || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm text-foreground-900 truncate max-w-[140px]">{item.garage_name}</span>
                        {item.founding_garage && (
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary-400 flex-shrink-0" title="Founding Garage" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/admin/feedback/${item.id}`} className="text-sm text-foreground-900 hover:text-accent-600 transition-colors cursor-pointer truncate max-w-[200px] block">
                        {item.title || item.summary}
                      </Link>
                      {item.needs_help && (
                        <span className="inline-flex items-center gap-0.5 text-xs text-secondary-600 mt-0.5">
                          <i className="ri-question-line" /> Requested help
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs text-foreground-500">{FEEDBACK_TYPE_LABELS[item.feedback_type]?.slice(0, 10)}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${FEEDBACK_STATUS_COLORS[item.status]}`}>
                        {FEEDBACK_STATUS_LABELS[item.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.impact === 'blocking' ? (
                        <span className="inline-flex items-center gap-0.5 text-xs text-accent-600 font-medium"><i className="ri-error-warning-line" /> Blocking</span>
                      ) : item.priority === 'high' ? (
                        <span className="text-xs text-secondary-600">High</span>
                      ) : (
                        <span className="text-xs text-foreground-400">{item.priority || '—'}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-400 whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/admin/feedback/${item.id}`} className="text-xs text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap">
                        Review <i className="ri-arrow-right-line" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}