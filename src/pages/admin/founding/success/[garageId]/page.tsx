import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { MILESTONE_DEFINITIONS } from '@/types/help';
import type { MilestoneKey } from '@/types/help';

interface GarageDetail {
  id: string;
  garage_name: string;
  onboarding_status: string;
  onboarding_completed_at: string | null;
}

interface MilestoneRow {
  milestone_key: string;
  status: string;
  first_achieved_at: string | null;
  achieved_by_user_id: string | null;
}

interface FeedbackRow {
  id: string;
  feedback_type: string;
  summary: string;
  priority: string;
  status: string;
  submitted_at: string;
  reference_number: string | null;
}

export default function AdminGarageSuccessDetail() {
  const { garageId } = useParams<{ garageId: string }>();
  const [garage, setGarage] = useState<GarageDetail | null>(null);
  const [milestones, setMilestones] = useState<MilestoneRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!garageId) return;

    async function load() {
      setLoading(true);
      try {
        const { data: g, error: gErr } = await supabase
          .from('garages')
          .select('id, garage_name')
          .eq('id', garageId)
          .single();
        if (gErr) throw gErr;

        const { data: onb } = await supabase
          .from('garage_onboarding')
          .select('status, completed_at')
          .eq('garage_id', garageId)
          .maybeSingle();

        setGarage({
          id: g.id,
          garage_name: g.garage_name || 'Unnamed Garage',
          onboarding_status: onb?.status || 'unknown',
          onboarding_completed_at: onb?.completed_at || null,
        });

        const { data: ms } = await supabase
          .from('garage_success_milestones')
          .select('milestone_key, status, first_achieved_at, achieved_by_user_id')
          .eq('garage_id', garageId);

        setMilestones(ms || []);

        const { data: fb } = await supabase
          .from('product_feedback')
          .select('id, feedback_type, summary, priority, status, created_at, reference_number')
          .eq('garage_id', garageId)
          .order('created_at', { ascending: false })
          .limit(20);

        setFeedback((fb || []).map(f => ({
          id: f.id,
          feedback_type: f.feedback_type,
          summary: f.summary,
          priority: f.priority,
          status: f.status,
          submitted_at: f.created_at,
          reference_number: f.reference_number,
        })));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [garageId]);

  const milestoneMap = useMemo(() => {
    const map = new Map(milestones.map(m => [m.milestone_key, m]));
    return map;
  }, [milestones]);

  const achievedCount = milestones.filter(m => m.status === 'achieved').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
        <span className="ml-2 text-sm text-foreground-500">Loading garage details...</span>
      </div>
    );
  }

  if (error || !garage) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-accent-600 mb-4">{error || 'Garage not found'}</p>
        <Link to="/admin/founding/success" className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer">
          <i className="ri-arrow-left-line mr-1" /> Back to Success Hub
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <Link to="/admin/founding/success" className="text-xs text-foreground-400 hover:text-foreground-600 transition-colors mb-1 block">
            <i className="ri-arrow-left-line mr-1" /> Founding Garage Success Hub
          </Link>
          <h1 className="font-heading text-2xl font-bold text-foreground-950">{garage.garage_name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
              garage.onboarding_status === 'completed' ? 'bg-primary-100 text-primary-700' :
              garage.onboarding_status === 'in_progress' ? 'bg-secondary-100 text-secondary-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {garage.onboarding_status === 'completed' ? 'Onboarding Complete' :
               garage.onboarding_status === 'in_progress' ? 'Onboarding In Progress' : 'Not Started'}
            </span>
            {garage.onboarding_completed_at && (
              <span className="text-xs text-foreground-400">
                Completed: {new Date(garage.onboarding_completed_at).toLocaleDateString('en-GB')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Milestone Progress */}
      <div className="bg-background-50 border border-background-200 rounded-xl p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-1">Success Milestones</h2>
        <p className="text-sm text-foreground-500 mb-4">{achievedCount} of {MILESTONE_DEFINITIONS.length} milestones achieved</p>

        {/* Progress bar */}
        <div className="w-full h-3 bg-background-200 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-accent-500 rounded-full transition-all duration-700"
            style={{ width: `${MILESTONE_DEFINITIONS.length > 0 ? Math.round((achievedCount / MILESTONE_DEFINITIONS.length) * 100) : 0}%` }}
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
          {MILESTONE_DEFINITIONS.map(def => {
            const ms = milestoneMap.get(def.key);
            const isAchieved = ms?.status === 'achieved';

            return (
              <div
                key={def.key}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  isAchieved ? 'border-primary-200 bg-primary-50' : 'border-background-200 bg-background-50'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isAchieved ? 'bg-primary-100 text-primary-600' : 'bg-background-200 text-foreground-400'
                }`}>
                  <i className={`${def.icon} text-sm`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground-900">{def.label}</p>
                  <p className="text-xs text-foreground-500">{isAchieved ? `Since ${new Date(ms!.first_achieved_at!).toLocaleDateString('en-GB')}` : 'Not yet achieved'}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feedback */}
      <div className="bg-background-50 border border-background-200 rounded-xl p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Feedback ({feedback.length})</h2>

        {feedback.length === 0 ? (
          <p className="text-sm text-foreground-400">No feedback submitted yet.</p>
        ) : (
          <div className="space-y-2">
            {feedback.map(fb => (
              <div key={fb.id} className="flex items-start gap-3 p-3 rounded-lg border border-background-200 bg-background-50">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  fb.feedback_type === 'problem' ? 'bg-accent-100 text-accent-600' :
                  fb.feedback_type === 'idea' ? 'bg-blue-100 text-blue-600' :
                  fb.feedback_type === 'praise' ? 'bg-primary-100 text-primary-600' :
                  'bg-background-200 text-foreground-500'
                }`}>
                  <i className={`${
                    fb.feedback_type === 'problem' ? 'ri-error-warning-line' :
                    fb.feedback_type === 'idea' ? 'ri-lightbulb-line' :
                    fb.feedback_type === 'praise' ? 'ri-thumb-up-line' :
                    'ri-chat-3-line'
                  } text-sm`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground-900">{fb.summary}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      fb.priority === 'critical' ? 'bg-accent-100 text-accent-700' :
                      fb.priority === 'high' ? 'bg-secondary-100 text-secondary-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>{fb.priority}</span>
                    <span className="text-xs text-foreground-400">{fb.status}</span>
                    <span className="text-xs text-foreground-400">{fb.reference_number}</span>
                    <span className="text-xs text-foreground-400">{new Date(fb.submitted_at).toLocaleDateString('en-GB')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}