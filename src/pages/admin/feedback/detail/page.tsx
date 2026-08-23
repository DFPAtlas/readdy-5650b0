import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { FEEDBACK_TYPE_LABELS, FEEDBACK_TYPE_ICONS, FEEDBACK_STATUS_LABELS, FEEDBACK_STATUS_COLORS } from '@/types/help';
import type { FeedbackType, FeedbackStatus } from '@/types/help';

interface AdminFeedbackDetail {
  id: string;
  garage_id: string;
  garage_name: string;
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
  browser: string | null;
  device: string | null;
  founding_garage: boolean;
  needs_help: boolean;
  contact_permission: boolean;
  public_response: string | null;
  resolution_summary: string | null;
  assigned_to: string | null;
  duplicate_of_id: string | null;
  converted_to_feature_id: string | null;
  created_at: string;
  updated_at: string | null;
  resolved_at: string | null;
}

interface CommentRow {
  id: string;
  author_user_id: string | null;
  comment: string;
  is_internal: boolean;
  created_at: string;
}

export default function AdminFeedbackDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [feedback, setFeedback] = useState<AdminFeedbackDetail | null>(null);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [internalComment, setInternalComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmAction, setConfirmAction] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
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

        const { data: fb, error: fErr } = await supabase
          .from('product_feedback')
          .select('*')
          .eq('id', id)
          .single();
        if (fErr || !fb) { setError('Not found.'); setLoading(false); return; }

        const { data: garage } = await supabase
          .from('garages')
          .select('garage_name')
          .eq('id', fb.garage_id)
          .single();

        const { data: cmts } = await supabase
          .from('feedback_comments')
          .select('*')
          .eq('feedback_id', id)
          .order('created_at', { ascending: true });

        setFeedback({ ...fb, garage_name: garage?.garage_name || 'Unknown' } as AdminFeedbackDetail);
        setComments(cmts || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const updateStatus = useCallback(async (newStatus: FeedbackStatus) => {
    if (!id) return;
    setSaving(true);
    const updates: Record<string, unknown> = { status: newStatus };
    if (newStatus === 'resolved' || newStatus === 'closed') {
      updates.resolved_at = new Date().toISOString();
    }
    await supabase.from('product_feedback').update(updates).eq('id', id);
    setFeedback(prev => prev ? { ...prev, status: newStatus, resolved_at: newStatus === 'resolved' || newStatus === 'closed' ? new Date().toISOString() : prev.resolved_at } : null);
    setSaving(false);
    setConfirmAction(null);
  }, [id]);

  const handleAddComment = useCallback(async () => {
    if (!newComment.trim()) return;
    setSubmitting(true);
    const session = await supabase.auth.getSession();
    const userId = session.data.session?.user?.id;
    await supabase.from('feedback_comments').insert({
      feedback_id: id, author_user_id: userId,
      comment: newComment.trim(), is_internal: false,
    });
    const { data: cmts } = await supabase.from('feedback_comments').select('*').eq('feedback_id', id).order('created_at', { ascending: true });
    setComments(cmts || []);
    setNewComment('');
    setSubmitting(false);
  }, [newComment, id]);

  const handleAddInternal = useCallback(async () => {
    if (!internalComment.trim()) return;
    setSubmitting(true);
    const session = await supabase.auth.getSession();
    const userId = session.data.session?.user?.id;
    await supabase.from('feedback_comments').insert({
      feedback_id: id, author_user_id: userId,
      comment: internalComment.trim(), is_internal: true,
    });
    const { data: cmts } = await supabase.from('feedback_comments').select('*').eq('feedback_id', id).order('created_at', { ascending: true });
    setComments(cmts || []);
    setInternalComment('');
    setSubmitting(false);
  }, [internalComment, id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" /><span className="ml-2 text-sm text-foreground-500">Loading...</span>
      </div>
    );
  }

  if (error || !feedback) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-accent-600 mb-4">{error || 'Not found'}</p>
        <Link to="/admin/feedback" className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer"><i className="ri-arrow-left-line mr-1" /> Back</Link>
      </div>
    );
  }

  const publicComments = comments.filter(c => !c.is_internal);
  const internalComments = comments.filter(c => c.is_internal);
  const isResolved = feedback.status === 'resolved' || feedback.status === 'closed';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/admin/feedback" className="text-xs text-foreground-400 hover:text-foreground-600 transition-colors inline-flex items-center gap-1">
        <i className="ri-arrow-left-line" /> Feedback Command Centre
      </Link>

      <div className="bg-background-50 border border-background-200 rounded-xl p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              feedback.feedback_type === 'bug_report' ? 'bg-accent-100 text-accent-600' :
              feedback.feedback_type === 'feature_request' ? 'bg-secondary-100 text-secondary-600' :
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
                <Link to={`/admin/founding/success/${feedback.garage_id}`} className="text-xs text-accent-600 hover:text-accent-700 font-medium cursor-pointer">
                  {feedback.garage_name}{feedback.founding_garage && <span className="ml-1 text-secondary-500">★</span>}
                </Link>
                <span className="text-xs text-foreground-400">{feedback.reference_number}</span>
                <span className="text-xs text-foreground-400">{new Date(feedback.created_at).toLocaleDateString('en-GB')}</span>
              </div>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            feedback.impact === 'blocking' ? 'bg-accent-100 text-accent-700' : 'bg-secondary-100 text-secondary-700'
          }`}>{feedback.impact === 'blocking' ? 'BLOCKING' : feedback.impact === 'high' ? 'High Impact' : 'Medium'}</span>
        </div>

        {(feedback.browser || feedback.device) && (
          <div className="flex items-center gap-3 mt-3 text-xs text-foreground-400">
            {feedback.browser && <span><i className="ri-global-line mr-0.5" />{feedback.browser}</span>}
            {feedback.device && <span><i className={`${feedback.device === 'mobile' ? 'ri-smartphone-line' : 'ri-computer-line'} mr-0.5`} />{feedback.device}</span>}
          </div>
        )}

        {feedback.needs_help && (
          <div className="mt-3 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-secondary-100 text-secondary-700">
            <i className="ri-question-line" /> Garage requested support
          </div>
        )}

        <div className="mt-4 p-4 bg-background-100 rounded-lg">
          <p className="text-sm text-foreground-700 whitespace-pre-wrap">{feedback.description || feedback.summary}</p>
        </div>

        {feedback.feedback_type === 'bug_report' && feedback.bug_steps && (
          <div className="mt-4 space-y-3 p-4 bg-accent-50 border border-accent-100 rounded-lg">
            <p className="text-xs font-medium text-accent-800">Bug Report Details</p>
            <div><p className="text-xs font-medium text-foreground-600">Steps to Reproduce</p><p className="text-sm text-foreground-700 mt-0.5 whitespace-pre-wrap">{feedback.bug_steps}</p></div>
            {feedback.bug_expected && <div><p className="text-xs font-medium text-foreground-600">Expected</p><p className="text-sm text-foreground-700 mt-0.5">{feedback.bug_expected}</p></div>}
            {feedback.bug_actual && <div><p className="text-xs font-medium text-foreground-600">Actual</p><p className="text-sm text-accent-700 mt-0.5">{feedback.bug_actual}</p></div>}
          </div>
        )}
      </div>

      {/* Admin actions */}
      <div className="bg-background-50 border border-background-200 rounded-xl p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Admin Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
          {(['under_review', 'in_progress', 'resolved', 'closed', 'not_planned', 'duplicate'] as FeedbackStatus[]).map(s => (
            <button key={s} type="button" onClick={() => s === 'closed' || s === 'not_planned' || s === 'duplicate' ? setConfirmAction(s) : updateStatus(s)} disabled={saving || feedback.status === s}
              className={`px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${feedback.status === s ? 'bg-accent-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'} disabled:opacity-60`}>
              {s === 'under_review' ? 'Under Review' : s === 'in_progress' ? 'In Progress' : s === 'resolved' ? 'Mark Resolved' : s === 'closed' ? 'Close' : s === 'not_planned' ? 'Not Planned' : 'Duplicate'}
            </button>
          ))}
        </div>
        {confirmAction && (
          <div className="bg-secondary-50 border border-secondary-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-secondary-800 mb-2">Confirm marking as <strong>{confirmAction}</strong>?</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => updateStatus(confirmAction as FeedbackStatus)} className="px-3 py-1.5 bg-accent-500 text-background-50 rounded text-xs font-medium cursor-pointer">Confirm</button>
              <button type="button" onClick={() => setConfirmAction(null)} className="px-3 py-1.5 bg-background-200 text-foreground-600 rounded text-xs cursor-pointer">Cancel</button>
            </div>
          </div>
        )}
      </div>

      {/* Public Thread */}
      <div className="bg-background-50 border border-background-200 rounded-xl p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-4">Public Conversation ({publicComments.length})</h2>
        {publicComments.length === 0 ? <p className="text-sm text-foreground-400 mb-4">No public messages.</p> : (
          <div className="space-y-3 mb-4">
            {publicComments.map(c => (
              <div key={c.id} className="p-3 rounded-lg bg-background-100">
                <p className="text-xs text-foreground-500 mb-1">{new Date(c.created_at).toLocaleDateString('en-GB')}</p>
                <p className="text-sm text-foreground-800 whitespace-pre-wrap">{c.comment}</p>
              </div>
            ))}
          </div>
        )}
        {!isResolved && (
          <div className="flex items-start gap-2">
            <textarea value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Public reply..." rows={2} className="flex-1 px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400 resize-none" maxLength={1000} />
            <button type="button" onClick={handleAddComment} disabled={!newComment.trim() || submitting} className="px-4 py-2 bg-accent-500 text-background-50 rounded-lg text-sm font-medium hover:bg-accent-600 disabled:opacity-40 cursor-pointer transition-colors whitespace-nowrap">Reply</button>
          </div>
        )}
      </div>

      {/* Internal notes */}
      <div className="bg-background-50 border border-secondary-200 rounded-xl p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground-950 mb-1">Internal Notes</h2>
        <p className="text-xs text-foreground-400 mb-4">Not visible to garage users.</p>
        {internalComments.length > 0 && (
          <div className="space-y-2 mb-4">
            {internalComments.map(c => (
              <div key={c.id} className="p-3 rounded-lg bg-secondary-50 border border-secondary-100">
                <p className="text-xs text-foreground-500 mb-1">{new Date(c.created_at).toLocaleDateString('en-GB')}</p>
                <p className="text-sm text-foreground-800 whitespace-pre-wrap">{c.comment}</p>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-start gap-2">
          <textarea value={internalComment} onChange={e => setInternalComment(e.target.value)} placeholder="Add internal note..." rows={2} className="flex-1 px-3 py-2 text-sm rounded-lg border border-secondary-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400 resize-none" maxLength={1000} />
          <button type="button" onClick={handleAddInternal} disabled={!internalComment.trim() || submitting} className="px-4 py-2 bg-secondary-500 text-background-50 rounded-lg text-sm font-medium hover:bg-secondary-600 disabled:opacity-40 cursor-pointer transition-colors whitespace-nowrap">Add Note</button>
        </div>
      </div>
    </div>
  );
}