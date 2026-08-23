import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { FEEDBACK_TYPE_LABELS, FEEDBACK_TYPE_ICONS, FEEDBACK_STATUS_LABELS, FEEDBACK_STATUS_COLORS, FEEDBACK_IMPACT_LABELS } from '@/types/help';
import type { FeedbackType, FeedbackStatus, FeedbackImpact } from '@/types/help';

interface FeedbackItem {
  id: string;
  feedback_type: FeedbackType;
  title: string;
  summary: string;
  status: FeedbackStatus;
  impact: FeedbackImpact;
  reference_number: string | null;
  created_at: string;
  comment_count: number;
}

export default function FeedbackCentre() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<string>(searchParams.get('tab') || 'all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [garageId, setGarageId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const session = await supabase.auth.getSession();
        const userId = session.data.session?.user?.id;
        if (!userId) { setError('Please sign in to view feedback.'); setLoading(false); return; }

        const { data: member } = await supabase
          .from('garage_members')
          .select('garage_id')
          .eq('user_id', userId)
          .eq('status', 'active')
          .single();
        if (!member?.garage_id) { setError('No active garage membership found.'); setLoading(false); return; }
        setGarageId(member.garage_id);

        const { data: feedback, error: fErr } = await supabase
          .from('product_feedback')
          .select('id, feedback_type, title, summary, status, impact, reference_number, created_at')
          .eq('garage_id', member.garage_id)
          .order('created_at', { ascending: false });

        if (fErr) throw fErr;

        // Get comment counts
        const feedbackIds = (feedback || []).map(f => f.id);
        let commentCounts: Record<string, number> = {};
        if (feedbackIds.length > 0) {
          const { data: comments } = await supabase
            .from('feedback_comments')
            .select('feedback_id')
            .in('feedback_id', feedbackIds)
            .eq('is_internal', false);
          commentCounts = {};
          (comments || []).forEach(c => {
            commentCounts[c.feedback_id] = (commentCounts[c.feedback_id] || 0) + 1;
          });
        }

        setItems((feedback || []).map(f => ({
          ...f,
          comment_count: commentCounts[f.id] || 0,
        })));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return items.filter(item => {
      const matchStatus = activeTab === 'all' || item.status === activeTab;
      const matchType = typeFilter === 'all' || item.feedback_type === typeFilter;
      return matchStatus && matchType;
    });
  }, [items, activeTab, typeFilter]);

  const openCount = items.filter(i => i.status === 'new' || i.status === 'under_review').length;
  const resolvedCount = items.filter(i => i.status === 'resolved' || i.status === 'closed').length;
  const featureRequests = items.filter(i => i.feedback_type === 'feature_request').length;

  const statusTabs: { key: string; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: items.length },
    { key: 'new', label: 'Open', count: openCount },
    { key: 'in_progress', label: 'In Progress', count: items.filter(i => i.status === 'in_progress' || i.status === 'planned').length },
    { key: 'resolved', label: 'Resolved', count: resolvedCount },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
        <span className="ml-2 text-sm text-foreground-500">Loading feedback...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-red-50 mb-4">
          <i className="ri-error-warning-line text-red-500 text-3xl" />
        </div>
        <p className="text-sm text-red-600 mb-4">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer">Try Again</button>
      </div>
    );
  }

  const getStatusIcon = (status: FeedbackStatus) => {
    if (status === 'resolved' || status === 'closed') return 'ri-check-double-line';
    if (status === 'in_progress') return 'ri-loader-4-line';
    if (status === 'needs_information') return 'ri-question-line';
    return 'ri-time-line';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground-950">Feedback Centre</h1>
          <p className="text-sm text-foreground-500 mt-1">Track your feedback, feature requests and bug reports.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard/feedback/features"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-accent-600 hover:text-accent-700 border border-background-200 rounded-lg hover:bg-background-50 cursor-pointer transition-colors"
          >
            <i className="ri-lightbulb-line" /> Feature Requests
          </Link>
          <button
            type="button"
            onClick={() => setShowNewForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-accent-500 text-background-50 rounded-lg text-sm font-medium hover:bg-accent-600 cursor-pointer transition-colors whitespace-nowrap"
          >
            <i className="ri-add-line" /> Send Feedback
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wider">Total</p>
          <p className="text-2xl font-bold text-foreground-950 mt-1">{items.length}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wider">Open</p>
          <p className={`text-2xl font-bold mt-1 ${openCount > 0 ? 'text-amber-600' : 'text-foreground-950'}`}>{openCount}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wider">Resolved</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{resolvedCount}</p>
        </div>
        <div className="bg-background-50 border border-background-200 rounded-xl p-4">
          <p className="text-xs text-foreground-500 uppercase tracking-wider">Feature Requests</p>
          <p className="text-2xl font-bold text-foreground-950 mt-1">{featureRequests}</p>
        </div>
      </div>

      {/* Stats + type filter bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1 bg-background-100 rounded-full px-1 py-1">
          {statusTabs.map(tab => (
            <button
              key={tab.key}
              type="button"
              onClick={() => { setActiveTab(tab.key); setSearchParams(tab.key === 'all' ? {} : { tab: tab.key }); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                activeTab === tab.key ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
        >
          <option value="all">All Types</option>
          {Object.entries(FEEDBACK_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {/* Feedback list */}
      {filtered.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-xl p-12 text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
            <i className="ri-chat-3-line text-foreground-400 text-3xl" />
          </div>
          <p className="text-sm text-foreground-500 mb-2">No feedback yet</p>
          <p className="text-xs text-foreground-400 mb-4">Send your first piece of feedback to help improve GarageFlow.</p>
          <button
            type="button"
            onClick={() => setShowNewForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-accent-500 text-background-50 rounded-lg text-sm font-medium hover:bg-accent-600 cursor-pointer transition-colors"
          >
            <i className="ri-add-line" /> Send Feedback
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(item => (
            <Link
              key={item.id}
              to={`/dashboard/feedback/${item.id}`}
              className="block bg-background-50 border border-background-200 rounded-xl p-4 hover:border-background-300 transition-colors cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  item.feedback_type === 'bug_report' ? 'bg-red-100 text-red-600' :
                  item.feedback_type === 'feature_request' ? 'bg-amber-100 text-amber-600' :
                  item.feedback_type === 'support_request' ? 'bg-purple-100 text-purple-600' :
                  'bg-background-200 text-foreground-500'
                }`}>
                  <i className={`${FEEDBACK_TYPE_ICONS[item.feedback_type] || 'ri-chat-3-line'} text-sm`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground-900 text-sm">{item.title || item.summary}</p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${FEEDBACK_STATUS_COLORS[item.status]}`}>
                      <i className={`${getStatusIcon(item.status)} text-[10px]`} />
                      {FEEDBACK_STATUS_LABELS[item.status]}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-foreground-400">
                    <span className="inline-flex items-center gap-1">
                      <i className="ri-price-tag-3-line" /> {FEEDBACK_TYPE_LABELS[item.feedback_type]}
                    </span>
                    <span>{item.reference_number}</span>
                    {item.comment_count > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <i className="ri-chat-1-line" /> {item.comment_count} response{item.comment_count !== 1 ? 's' : ''}
                      </span>
                    )}
                    <span className="ml-auto">{new Date(item.created_at).toLocaleDateString('en-GB')}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}