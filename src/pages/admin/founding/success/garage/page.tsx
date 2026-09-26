import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { MILESTONE_DEFINITIONS, FEEDBACK_TYPE_LABELS, FEEDBACK_TYPE_ICONS, FEEDBACK_STATUS_LABELS, FEEDBACK_STATUS_COLORS, HEALTH_BAND_LABELS, HEALTH_BAND_COLORS, SUCCESS_ACTION_TYPE_LABELS } from '@/types/help';
import type { MilestoneKey, HealthBand, FeedbackType, FeedbackStatus, SuccessActionType } from '@/types/help';

interface GarageProfile {
  id: string;
  garage_name: string;
  onboarding_status: string;
  onboarding_completed_at: string | null;
  founding_status: string | null;
}

interface MilestoneRow {
  milestone_key: string;
  status: string;
  first_achieved_at: string | null;
  achieved_by_user_id: string | null;
}

interface FeedbackRow {
  id: string;
  feedback_type: FeedbackType;
  title: string;
  summary: string;
  status: FeedbackStatus;
  priority: string;
  reference_number: string | null;
  created_at: string;
}

interface CheckInRow {
  id: string;
  check_in_period: string;
  overall_satisfaction: number | null;
  ease_of_use_score: number | null;
  recommendation_score: number | null;
  submitted_at: string;
}

interface HealthSnapshot {
  id: string;
  health_score: number;
  health_band: HealthBand;
  snapshot_date: string;
  risk_reasons: string[];
  adoption_component: number | null;
  onboarding_component: number | null;
  support_component: number | null;
  feedback_component: number | null;
  billing_component: number | null;
  calculation_version: string;
}

interface SuccessAction {
  id: string;
  action_type: SuccessActionType;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  owner_user_id: string | null;
  due_date: string | null;
  notes: string | null;
  created_at: string;
}

export default function GarageSuccessWorkspace() {
  const { garageId } = useParams<{ garageId: string }>();
  const [garage, setGarage] = useState<GarageProfile | null>(null);
  const [milestones, setMilestones] = useState<MilestoneRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [checkIns, setCheckIns] = useState<CheckInRow[]>([]);
  const [healthSnapshots, setHealthSnapshots] = useState<HealthSnapshot[]>([]);
  const [actions, setActions] = useState<SuccessAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'feedback' | 'checkins' | 'health' | 'actions'>('overview');

  // New action form
  const [showNewAction, setShowNewAction] = useState(false);
  const [newActionType, setNewActionType] = useState<SuccessActionType>('follow_up');
  const [newActionNotes, setNewActionNotes] = useState('');
  const [newActionDue, setNewActionDue] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!garageId) return;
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

        // Garage profile
        const { data: g } = await supabase.from('garages').select('id, garage_name').eq('id', garageId).single();
        const { data: onb } = await supabase.from('garage_onboarding').select('status, completed_at').eq('garage_id', garageId).maybeSingle();
        const { data: founding } = await supabase.from('founding_garage_applications').select('status').eq('converted_garage_id', garageId).maybeSingle();

        setGarage({
          id: g.id,
          garage_name: g.garage_name || 'Unnamed',
          onboarding_status: onb?.status || 'unknown',
          onboarding_completed_at: onb?.completed_at || null,
          founding_status: founding?.status || null,
        });

        // Milestones
        const { data: ms } = await supabase.from('garage_success_milestones').select('*').eq('garage_id', garageId);
        setMilestones(ms || []);

        // Feedback
        const { data: fb } = await supabase.from('product_feedback').select('id, feedback_type, title, summary, status, priority, reference_number, created_at').eq('garage_id', garageId).order('created_at', { ascending: false }).limit(20);
        setFeedback((fb || []) as FeedbackRow[]);

        // Check-ins
        const { data: ci } = await supabase.from('garage_check_ins').select('id, check_in_period, overall_satisfaction, ease_of_use_score, recommendation_score, submitted_at').eq('garage_id', garageId).order('submitted_at', { ascending: false });
        setCheckIns(ci || []);

        // Health snapshots
        const { data: hs } = await supabase.from('garage_health_snapshots').select('*').eq('garage_id', garageId).order('snapshot_date', { ascending: false }).limit(12);
        setHealthSnapshots(hs || []);

        // Success actions
        const { data: sa } = await supabase.from('customer_success_actions').select('*').eq('garage_id', garageId).order('created_at', { ascending: false });
        setActions(sa || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [garageId]);

  const createAction = useCallback(async () => {
    if (!garageId) return;
    setSaving(true);
    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user?.id;
      await supabase.from('customer_success_actions').insert({
        garage_id: garageId,
        action_type: newActionType,
        notes: newActionNotes || null,
        due_date: newActionDue || null,
        owner_user_id: userId,
        status: 'open',
      });
      const { data: sa } = await supabase.from('customer_success_actions').select('*').eq('garage_id', garageId).order('created_at', { ascending: false });
      setActions(sa || []);
      setShowNewAction(false);
      setNewActionNotes('');
      setNewActionDue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create action');
    } finally {
      setSaving(false);
    }
  }, [garageId, newActionType, newActionNotes, newActionDue]);

  const milestoneMap = useMemo(() => {
    const map = new Map(milestones.map(m => [m.milestone_key, m]));
    return map;
  }, [milestones]);

  const achievedCount = milestones.filter(m => m.status === 'achieved').length;
  const latestHealth = healthSnapshots[0] || null;
  const openActions = actions.filter(a => a.status === 'open' || a.status === 'in_progress');
  const openBugs = feedback.filter(f => f.feedback_type === 'bug_report' && (f.status === 'new' || f.status === 'under_review'));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" /><span className="ml-2 text-sm text-foreground-500">Loading garage workspace...</span>
      </div>
    );
  }

  if (error || !garage) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-accent-600 mb-4">{error || 'Not found'}</p>
        <Link to="/admin/founding/success" className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer"><i className="ri-arrow-left-line mr-1" /> Back</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link to="/admin/founding/success" className="text-xs text-foreground-400 hover:text-foreground-600 transition-colors inline-flex items-center gap-1">
          <i className="ri-arrow-left-line" /> Founding Garage Success Hub
        </Link>
        <div className="flex items-center justify-between flex-wrap gap-4 mt-1">
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground-950">{garage.garage_name}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                garage.onboarding_status === 'completed' ? 'bg-primary-100 text-primary-700' : 'bg-secondary-100 text-secondary-700'
              }`}>{garage.onboarding_status === 'completed' ? 'Onboarded' : 'Onboarding'}</span>
              {garage.founding_status === 'accepted' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-secondary-100 text-secondary-700">★ Founding Garage</span>
              )}
              {latestHealth && (
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${HEALTH_BAND_COLORS[latestHealth.health_band]}`}>
                  <i className={latestHealth.health_band === 'healthy' ? 'ri-heart-line' : latestHealth.health_band === 'needs_attention' ? 'ri-heart-pulse-line' : 'ri-emotion-unhappy-line'} />
                  {HEALTH_BAND_LABELS[latestHealth.health_band]} · {latestHealth.health_score}/100
                </span>
              )}
            </div>
          </div>
          <button type="button" onClick={() => setShowNewAction(true)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-accent-500 text-background-50 rounded-lg text-sm font-medium hover:bg-accent-600 cursor-pointer transition-colors whitespace-nowrap">
            <i className="ri-add-line" /> Create Action
          </button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Milestones</p>
          <p className="text-xl font-bold text-foreground-950">{achievedCount}/{MILESTONE_DEFINITIONS.length}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Feedback</p>
          <p className="text-xl font-bold text-foreground-950">{feedback.length}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Open Bugs</p>
          <p className={`text-xl font-bold ${openBugs.length > 0 ? 'text-accent-600' : 'text-foreground-950'}`}>{openBugs.length}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Check-ins</p>
          <p className="text-xl font-bold text-foreground-950">{checkIns.length}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500">Open Actions</p>
          <p className={`text-xl font-bold ${openActions.length > 0 ? 'text-secondary-600' : 'text-foreground-950'}`}>{openActions.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-background-100 rounded-full px-1 py-1">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'feedback', label: `Feedback (${feedback.length})` },
          { key: 'checkins', label: `Check-ins (${checkIns.length})` },
          { key: 'health', label: 'Health' },
          { key: 'actions', label: `Actions (${openActions.length})` },
        ].map(tab => (
          <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${activeTab === tab.key ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Milestones */}
          <div className="bg-background-50 border border-background-200 rounded-xl p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Success Milestones ({achievedCount}/{MILESTONE_DEFINITIONS.length})</h2>
            <div className="w-full h-2 bg-background-200 rounded-full overflow-hidden mb-4">
              <div className="h-full bg-accent-500 rounded-full transition-all" style={{ width: `${MILESTONE_DEFINITIONS.length > 0 ? Math.round((achievedCount / MILESTONE_DEFINITIONS.length) * 100) : 0}%` }} />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
              {MILESTONE_DEFINITIONS.map(def => {
                const ms = milestoneMap.get(def.key);
                const isAchieved = ms?.status === 'achieved';
                return (
                  <div key={def.key} className={`flex items-center gap-2 p-2 rounded-lg border ${isAchieved ? 'border-primary-200 bg-primary-50' : 'border-background-200 bg-background-50'}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${isAchieved ? 'bg-primary-100 text-primary-600' : 'bg-background-200 text-foreground-400'}`}>
                      <i className={`${def.icon} text-xs`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground-900 truncate">{def.label}</p>
                      <p className="text-[10px] text-foreground-500">{isAchieved ? 'Achieved' : 'Pending'}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent feedback + health summary side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-background-50 border border-background-200 rounded-xl p-6">
              <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Recent Feedback</h2>
              {feedback.slice(0, 5).length === 0 ? <p className="text-sm text-foreground-400">No feedback yet.</p> : (
                <div className="space-y-2">
                  {feedback.slice(0, 5).map(fb => (
                    <Link key={fb.id} to={`/admin/feedback/${fb.id}`} className="block p-3 rounded-lg border border-background-200 hover:border-background-300 cursor-pointer transition-colors">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${FEEDBACK_STATUS_COLORS[fb.status]}`}>{FEEDBACK_STATUS_LABELS[fb.status]}</span>
                        <span className="text-sm text-foreground-900 truncate">{fb.title || fb.summary}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-background-50 border border-background-200 rounded-xl p-6">
              <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Health Score</h2>
              {latestHealth ? (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`text-3xl font-bold ${latestHealth.health_band === 'healthy' ? 'text-primary-600' : latestHealth.health_band === 'needs_attention' ? 'text-secondary-600' : 'text-accent-600'}`}>{latestHealth.health_score}</div>
                    <div>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${HEALTH_BAND_COLORS[latestHealth.health_band]}`}>{HEALTH_BAND_LABELS[latestHealth.health_band]}</span>
                      <p className="text-xs text-foreground-400 mt-0.5">v{latestHealth.calculation_version} · {new Date(latestHealth.snapshot_date).toLocaleDateString('en-GB')}</p>
                    </div>
                  </div>
                  {latestHealth.risk_reasons && latestHealth.risk_reasons.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-foreground-600">Risk Factors</p>
                      {latestHealth.risk_reasons.map((r, i) => (
                        <p key={i} className="text-xs text-accent-600 flex items-start gap-1"><i className="ri-error-warning-line mt-0.5 flex-shrink-0" />{r}</p>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 space-y-2">
                    {['adoption', 'onboarding', 'support', 'feedback', 'billing'].map(comp => {
                      const val = (latestHealth as unknown as Record<string, number | null>)[`${comp}_component`];
                      return val !== null && val !== undefined ? (
                        <div key={comp} className="flex items-center gap-2">
                          <span className="text-xs text-foreground-500 w-20 capitalize">{comp}</span>
                          <div className="flex-1 h-1.5 bg-background-200 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${val >= 80 ? 'bg-primary-500' : val >= 60 ? 'bg-secondary-500' : 'bg-accent-500'}`} style={{ width: `${val}%` }} />
                          </div>
                          <span className="text-xs text-foreground-500 w-8 text-right">{val}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-foreground-400">No health data available yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
          {feedback.length === 0 ? (
            <div className="p-12 text-center"><p className="text-sm text-foreground-400">No feedback submitted.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-background-200 bg-background-50">
                    <th className="text-left px-4 py-3 font-medium text-foreground-600">Type</th>
                    <th className="text-left px-4 py-3 font-medium text-foreground-600">Title</th>
                    <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-foreground-600">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {feedback.map(fb => (
                    <tr key={fb.id} className="border-b border-background-100 hover:bg-background-50/50">
                      <td className="px-4 py-3 text-xs text-foreground-500">{FEEDBACK_TYPE_LABELS[fb.feedback_type]?.slice(0, 14)}</td>
                      <td className="px-4 py-3"><Link to={`/admin/feedback/${fb.id}`} className="text-sm text-foreground-900 hover:text-accent-600 cursor-pointer">{fb.title || fb.summary}</Link></td>
                      <td className="px-4 py-3 text-center"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${FEEDBACK_STATUS_COLORS[fb.status]}`}>{FEEDBACK_STATUS_LABELS[fb.status]}</span></td>
                      <td className="px-4 py-3 text-xs text-foreground-400">{new Date(fb.created_at).toLocaleDateString('en-GB')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'checkins' && (
        <div className="space-y-3">
          {checkIns.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-xl p-12 text-center"><p className="text-sm text-foreground-400">No check-ins completed yet.</p></div>
          ) : (
            checkIns.map(ci => (
              <div key={ci.id} className="bg-background-50 border border-background-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm text-foreground-900">{ci.check_in_period}</p>
                  <span className="text-xs text-foreground-400">{new Date(ci.submitted_at).toLocaleDateString('en-GB')}</span>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-3">
                  <div><p className="text-xs text-foreground-500">Satisfaction</p><p className="font-medium text-foreground-900">{ci.overall_satisfaction ?? '—'}/5</p></div>
                  <div><p className="text-xs text-foreground-500">Ease of Use</p><p className="font-medium text-foreground-900">{ci.ease_of_use_score ?? '—'}/5</p></div>
                  <div><p className="text-xs text-foreground-500">Recommend</p><p className="font-medium text-foreground-900">{ci.recommendation_score ?? '—'}/10</p></div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'health' && (
        <div className="space-y-4">
          {healthSnapshots.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-xl p-12 text-center"><p className="text-sm text-foreground-400">No health snapshots available.</p></div>
          ) : (
            healthSnapshots.map(hs => (
              <div key={hs.id} className="bg-background-50 border border-background-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`text-lg font-bold ${hs.health_band === 'healthy' ? 'text-primary-600' : hs.health_band === 'needs_attention' ? 'text-secondary-600' : 'text-accent-600'}`}>{hs.health_score}</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${HEALTH_BAND_COLORS[hs.health_band]}`}>{HEALTH_BAND_LABELS[hs.health_band]}</span>
                  </div>
                  <span className="text-xs text-foreground-400">{new Date(hs.snapshot_date).toLocaleDateString('en-GB')} · v{hs.calculation_version}</span>
                </div>
                {hs.risk_reasons && hs.risk_reasons.length > 0 && (
                  <div className="mt-2">
                    {hs.risk_reasons.map((r, i) => (
                      <p key={i} className="text-xs text-accent-600 flex items-start gap-1"><i className="ri-error-warning-line mt-0.5" />{r}</p>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'actions' && (
        <div className="space-y-3">
          {actions.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-xl p-12 text-center"><p className="text-sm text-foreground-400">No success actions yet.</p></div>
          ) : (
            actions.map(a => (
              <div key={a.id} className={`bg-background-50 border rounded-xl p-4 ${a.status === 'open' ? 'border-secondary-200' : a.status === 'in_progress' ? 'border-primary-200' : 'border-background-200'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-foreground-900">{SUCCESS_ACTION_TYPE_LABELS[a.action_type] || a.action_type}</span>
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                      a.status === 'completed' ? 'bg-primary-100 text-primary-700' :
                      a.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      a.status === 'cancelled' ? 'bg-foreground-100 text-foreground-500' : 'bg-secondary-100 text-secondary-700'
                    }`}>{a.status}</span>
                  </div>
                  <span className="text-xs text-foreground-400">{new Date(a.created_at).toLocaleDateString('en-GB')}</span>
                </div>
                {a.notes && <p className="text-sm text-foreground-600 mt-2">{a.notes}</p>}
                {a.due_date && <p className="text-xs text-foreground-400 mt-1">Due: {new Date(a.due_date).toLocaleDateString('en-GB')}</p>}
              </div>
            ))
          )}
        </div>
      )}

      {/* New Action Modal inline */}
      {showNewAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-2xl shadow-xl p-6 w-full max-w-md mx-4">
            <h3 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Create Success Action</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground-700 mb-1">Action Type</label>
                <select value={newActionType} onChange={e => setNewActionType(e.target.value as SuccessActionType)} className="w-full px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400">
                  {Object.entries(SUCCESS_ACTION_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground-700 mb-1">Notes</label>
                <textarea value={newActionNotes} onChange={e => setNewActionNotes(e.target.value)} rows={3} className="w-full px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400 resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground-700 mb-1">Due Date</label>
                <input type="date" value={newActionDue} onChange={e => setNewActionDue(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400" />
              </div>
              <div className="flex items-center gap-2 justify-end">
                <button type="button" onClick={() => setShowNewAction(false)} className="px-4 py-2 text-sm text-foreground-600 border border-background-200 rounded-lg hover:bg-background-50 cursor-pointer">Cancel</button>
                <button type="button" onClick={createAction} disabled={saving} className="px-4 py-2 bg-accent-500 text-background-50 rounded-lg text-sm font-medium hover:bg-accent-600 disabled:opacity-40 cursor-pointer transition-colors">Create</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}