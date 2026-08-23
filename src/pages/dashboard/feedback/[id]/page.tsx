import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { FEEDBACK_TYPE_LABELS, FEEDBACK_TYPE_ICONS, FEEDBACK_STATUS_LABELS, FEEDBACK_STATUS_COLORS, FEEDBACK_IMPACT_LABELS } from '@/types/help';
import type { FeedbackType, FeedbackStatus } from '@/types/help';

interface FeedbackDetail {
  id: string;
  feedback_type: FeedbackType;
  title: string;
  summary: string;
  description: string;
  status: FeedbackStatus;
  priority: string;
  impact: string;
  reference_number: string | null;
  module: string | null;
  route_context: string | null;
  bug_steps: string | null;
  bug_expected: string | null;
  bug_actual: string | null;
  bug_work_blocked: boolean;
  public_response: string | null;
  resolution_summary: string | null;
  created_at: string;
  resolved_at: string | null;
}

interface CommentRow {
  id: string;
  feedback_id: string;
  author_user_id: string | null;
  comment: string;
  is_internal: boolean;
  created_at: string;
}

export default function FeedbackDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [feedback, setFeedback] = useState<FeedbackDetail | null>(null);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [garageId, setGarageId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    async function load() {
      setLoading(true);
      try {
        const session = await supabase.auth.getSession();
        const uid = session.data.session?.user?.id;
        if (!uid) { setError('Please sign in.'); setLoading(false); return; }
        setUserId(uid);

        const { data: member } = await supabase
          .from('garage_members')
          .select('garage_id')
          .eq('user_id', uid)
          .eq('status', 'active')
          .single();
        if (!member?.garage_id) { setError('No active garage membership.'); setLoading(false); return; }
        setGarageId(member.garage_id);

        const { data: fb, error: fErr } = await supabase
          .from('product_feedback')
          .select('*')
          .eq('id', id)
          .eq('garage_id', member.garage_id)
          .single();

        if (fErr || !fb) { setError('Feedback not found or access denied.'); setLoading(false); return; }
        setFeedback(fb as FeedbackDetail);

        const { data: cmts } = await supabase
          .from('feedback_comments')
          .select('id, feedback_id, author_user_id, comment, is_internal, created_at')
          .eq('feedback_id', id)
          .eq('is_internal', false)
          .order('created_at', { ascending: true });

        setComments(cmts || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleAddComment = useCallback(async () => {
    if (!newComment.trim() || !userId) return;
    setSubmitting(true);
    try {
      const { error: cErr } = await supabase
        .from('feedback_comments')
        .insert({
          feedback_id: id,
          author_user_id: userId,
          comment: newComment.trim(),
          is_internal: false,
        });
      if (cErr) throw cErr;

      // Refresh comments
      const { data: cmts } = await supabase
        .from('feedback_comments')
        .select('id, feedback_id, author_user_id, comment, is_internal, created_at')
        .eq('feedback_id', id)
        .eq('is_internal', false)
        .order('created_at', { ascending: true });

      setComments(cmts || []);
      setNewComment('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  }, [newComment, userId, id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
        <span className="ml-2 text-sm text-foreground-500">Loading...</span>
      </div>
    );
  }

  if (error || !feedback) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-red-50 mb-4">
          <i className="ri-error-warning-line text-red-500 text-3xl" />
        </div>
        <p className="text-sm text-red-600 mb-4">{error || 'Not found'}</p>
        <Link to="/dashboard/feedback" className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer">
          <i className="ri-arrow-left-line mr-1" /> Back to Feedback Centre
        </Link>
      </div>
    );
  }

  const isResolved = feedback.status === 'resolved' || feedback.status === 'closed';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back link */}
      <Link to="/dashboard/feedback" className="text-xs text-foreground-400 hover:text-foreground-600 transition-colors inline-flex items-center gap-1">
        <i className="ri-arrow-left-line" /> Back to Feedback Centre
      </Link>

      {/* Header card */}
      <div className="bg-background-50 border border-background-200 rounded-xl p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              feedback.feedback_type === 'bug_report' ? 'bg-red-100 text-red-600' :
              feedback.feedback_type === 'feature_request' ? 'bg-amber-100 text-amber-600' :
              feedback.feedback_type === 'support_request' ? 'bg-purple-100 text-purple-600' :
              'bg-background-200 text-foreground-500'
            }`}>
              <i className={`${FEEDBACK_TYPE_ICONS[feedback.feedback_type] || 'ri-chat-3-line'} text-lg`} />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-foreground-950">{feedback.title || feedback.summary}</h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${FEEDBACK_STATUS_COLORS[feedback.status]}`}>
                  {FEEDBACK_STATUS_LABELS[feedback.status]}
                </span>
                <span className="text-xs text-foreground-400">{feedback.reference_number}</span>
                <span className="text-xs text-foreground-400">·</span>
                <span className="text-xs text-foreground-400">{FEEDBACK_TYPE_LABELS[feedback.feedback_type]}</span>
                <span className="text-xs text-foreground-400">·</span>
                <span className="text-xs text-foreground-400">Submitted {new Date(feedback.created_at).toLocaleDateString('en-GB')}</span>
                {feedback.resolved_at && (
                  <>
                    <span className="text-xs text-foreground-400">·</span>
                    <span className="text-xs text-emerald-600">Resolved {new Date(feedback.resolved_at).toLocaleDateString('en-GB')}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            feedback.impact === 'blocking' ? 'bg-red-100 text-red-700' :
            feedback.impact === 'high' ? 'bg-amber-100 text-amber-700' :
            'bg-gray-100 text-gray-600'
          }`}>
            {feedback.impact === 'blocking' ? 'Blocking' : feedback.impact === 'high' ? 'High Impact' : feedback.impact === 'medium' ? 'Medium Impact' : 'Low Impact'}
          </span>
        </div>

        {/* Module / route */}
        {feedback.module && (
          <p className="text-xs text-foreground-400 mt-3">Module: {feedback.module}{feedback.route_context ? ` · Page: ${feedback.route_context}` : ''}</p>
        )}

        {/* Description */}
        <div className="mt-4 p-4 bg-background-100 rounded-lg">
          <p className="text-sm text-foreground-700 whitespace-pre-wrap">{feedback.description || feedback.summary}</p>
        </div>

        {/* Bug details */}
        {feedback.feedback_type === 'bug_report' && feedback.bug_steps && (
          <div className="mt-4 space-y-3">
            <div>
              <p className="text-xs font-medium text-foreground-600">Steps to Reproduce</p>
              <p className="text-sm text-foreground-700 mt-0.5 whitespace-pre-wrap">{feedback.bug_steps}</p>
            </div>
            {feedback.bug_expected && (
              <div>
                <p className="text-xs font-medium text-foreground-600">Expected</p>
                <p className="text-sm text-foreground-700 mt-0.5">{feedback.bug_expected}</p>
              </div>
            )}
            {feedback.bug_actual && (
              <div>
                <p className="text-xs font-medium text-foreground-600">Actual</p>
                <p className="text-sm text-red-700 mt-0.5">{feedback.bug_actual}</p>
              </div>
            )}
            {feedback.bug_work_blocked && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                <i className="ri-error-warning-line" /> Work Blocked
              </span>
            )}
          </div>
        )}

        {/* Resolution */}
        {isResolved && feedback.resolution_summary && (
          <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
            <p className="text-xs font-medium text-emerald-800 mb-1"><i className="ri-check-double-line mr-1" />Resolution</p>
            <p className="text-sm text-emerald-700">{feedback.resolution_summary}</p>
          </div>
        )}
      </div>

      {/* Conversation */}
      <div className="bg-background-50 border border-background-200 rounded-xl p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">
          Conversation ({comments.length})
        </h2>

        {comments.length === 0 ? (
          <p className="text-sm text-foreground-400 mb-4">No responses yet. The GarageFlow team will reply here.</p>
        ) : (
          <div className="space-y-3 mb-4">
            {comments.map(cmt => (
              <div key={cmt.id} className={`p-3 rounded-lg ${cmt.author_user_id === userId ? 'bg-accent-50 border border-accent-100' : 'bg-background-100'}`}>
                <p className="text-xs text-foreground-500 mb-1">
                  {cmt.author_user_id === userId ? 'You' : 'GarageFlow'} · {new Date(cmt.created_at).toLocaleDateString('en-GB')} {new Date(cmt.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-sm text-foreground-800 whitespace-pre-wrap">{cmt.comment}</p>
              </div>
            ))}
          </div>
        )}

        {/* Add comment — only if not closed */}
        {!isResolved && (
          <div className="flex items-start gap-2">
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Add a reply..."
              rows={2}
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400 resize-none"
              maxLength={1000}
            />
            <button
              type="button"
              onClick={handleAddComment}
              disabled={!newComment.trim() || submitting}
              className="px-4 py-2 bg-accent-500 text-background-50 rounded-lg text-sm font-medium hover:bg-accent-600 disabled:opacity-40 cursor-pointer transition-colors whitespace-nowrap"
            >
              {submitting ? 'Sending...' : 'Reply'}
            </button>
          </div>
        )}

        {isResolved && (
          <div className="bg-background-100 rounded-lg px-4 py-3 text-sm text-foreground-500">
            <i className="ri-information-line mr-1" /> This feedback has been resolved. If you need further help, please submit a new request.
          </div>
        )}
      </div>
    </div>
  );
}