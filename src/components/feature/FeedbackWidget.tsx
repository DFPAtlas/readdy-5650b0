import { useState, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Modal from '@/components/feature/Modal';
import Button from '@/components/base/Button';
import Textarea from '@/components/base/Textarea';
import { FEATURE_AREAS, FEEDBACK_TYPE_LABELS, FEEDBACK_IMPACT_LABELS } from '@/types/help';
import type { FeedbackType, FeedbackImpact } from '@/types/help';
import { supabase } from '@/lib/supabase';

export default function FeedbackWidget() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<FeedbackType>('general');
  const [featureArea, setFeatureArea] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [impact, setImpact] = useState<FeedbackImpact>('medium');

  // Bug report fields
  const [bugSteps, setBugSteps] = useState('');
  const [bugExpected, setBugExpected] = useState('');
  const [bugActual, setBugActual] = useState('');
  const [bugWorkBlocked, setBugWorkBlocked] = useState(false);

  const [contactPermission, setContactPermission] = useState(false);
  const [needsHelp, setNeedsHelp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const resetForm = useCallback(() => {
    setFeedbackType('general');
    setFeatureArea('');
    setTitle('');
    setDescription('');
    setImpact('medium');
    setBugSteps('');
    setBugExpected('');
    setBugActual('');
    setBugWorkBlocked(false);
    setContactPermission(false);
    setNeedsHelp(false);
    setError('');
    setValidationErrors({});
  }, []);

  const validate = useCallback((): boolean => {
    const errors: Record<string, string> = {};
    if (!title.trim()) errors.title = 'Please provide a short title.';
    if (!description.trim()) errors.description = 'Please describe your feedback.';
    if (feedbackType === 'bug_report') {
      if (!bugSteps.trim()) errors.bugSteps = 'Please describe what you were doing.';
      if (!bugActual.trim()) errors.bugActual = 'Please describe what went wrong.';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [title, description, feedbackType, bugSteps, bugActual]);

  const handleSubmit = useCallback(async () => {
    if (!validate()) return;

    setSubmitting(true);
    setError('');

    try {
      const session = await supabase.auth.getSession();
      const userId = session.data.session?.user?.id;

      let garageId: string | null = null;
      try {
        const { data: member } = await supabase
          .from('garage_members')
          .select('garage_id')
          .eq('user_id', userId)
          .eq('status', 'active')
          .single();
        garageId = member?.garage_id || null;
      } catch { /* no active garage */ }

      // Check if founding garage
      let isFounding = false;
      if (garageId) {
        try {
          const { data: app } = await supabase
            .from('founding_garage_applications')
            .select('status')
            .eq('converted_garage_id', garageId)
            .eq('status', 'accepted')
            .maybeSingle();
          isFounding = !!app;
        } catch { /* */ }
      }

      const ref = `GF-${Date.now().toString(36).toUpperCase()}`;
      const browserInfo = navigator.userAgent.includes('Firefox') ? 'Firefox' :
        navigator.userAgent.includes('Chrome') ? 'Chrome' :
        navigator.userAgent.includes('Safari') ? 'Safari' :
        navigator.userAgent.includes('Edge') ? 'Edge' : 'Unknown';

      const payload: Record<string, unknown> = {
        feedback_type: feedbackType,
        feature: featureArea || location.pathname,
        category: 'garageflow',
        title,
        summary: title,
        description: feedbackType === 'bug_report'
          ? `Steps to reproduce:\n${bugSteps}\n\nExpected:\n${bugExpected}\n\nActual:\n${bugActual}`
          : description,
        priority: impact === 'blocking' ? 'critical' : impact === 'high' ? 'high' : 'medium',
        impact,
        status: 'new',
        submitted_by: userId || 'anonymous',
        garage_id: garageId,
        user_id: userId,
        contact_permission: contactPermission,
        route_context: location.pathname,
        page_route: location.pathname,
        module: featureArea || location.pathname.split('/').filter(Boolean)[1] || 'unknown',
        reference_number: ref,
        needs_help: needsHelp,
        founding_garage: isFounding,
        browser: browserInfo,
        device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
        app_version: '1.0.0',
      };

      if (feedbackType === 'bug_report') {
        payload.bug_steps = bugSteps;
        payload.bug_expected = bugExpected;
        payload.bug_actual = bugActual;
        payload.bug_work_blocked = bugWorkBlocked;
      }

      const { error: insertError } = await supabase
        .from('product_feedback')
        .insert(payload);

      if (insertError) throw insertError;

      setReferenceNumber(ref);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [validate, feedbackType, featureArea, title, description, impact, bugSteps, bugExpected, bugActual, bugWorkBlocked, contactPermission, needsHelp, location.pathname]);

  const handleClose = useCallback(() => {
    setOpen(false);
    if (submitted) {
      resetForm();
      setSubmitted(false);
    }
  }, [submitted, resetForm]);

  const isBug = feedbackType === 'bug_report';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-30 w-12 h-12 flex items-center justify-center rounded-full bg-accent-500 text-background-50 shadow-lg hover:bg-accent-600 transition-all hover:scale-105 cursor-pointer"
        aria-label="Send feedback"
        title="Send feedback"
      >
        <i className="ri-feedback-line text-lg" />
      </button>

      <Modal
        open={open}
        onClose={handleClose}
        title={submitted ? 'Feedback Submitted' : 'Send Feedback'}
        size="lg"
        footer={
          submitted ? (
            <Button variant="primary" size="md" onClick={handleClose}>Close</Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="md" onClick={handleClose} disabled={submitting}>Cancel</Button>
              <Button variant="primary" size="md" onClick={handleSubmit} loading={submitting} disabled={submitting}>
                Submit Feedback
              </Button>
            </div>
          )
        }
      >
        {submitted ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 mx-auto flex items-center justify-center rounded-full bg-primary-100 mb-3">
              <i className="ri-check-line text-primary-600 text-2xl" />
            </div>
            <p className="font-medium text-foreground-900">Thank you for your feedback</p>
            <p className="text-sm text-foreground-500 mt-1">
              {needsHelp ? 'A member of our support team will review your request.' : 'Your feedback helps us improve GarageFlow.'}
            </p>
            <p className="text-xs text-foreground-400 mt-2">Reference: {referenceNumber}</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            {/* Feedback Type */}
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1.5">What kind of feedback is this?</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {(Object.entries(FEEDBACK_TYPE_LABELS) as [FeedbackType, string][])
                  .filter(([k]) => k !== 'check_in_response')
                  .map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFeedbackType(key)}
                      className={`px-2.5 py-1.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap transition-colors text-center ${
                        feedbackType === key ? 'bg-accent-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
                      }`}
                    >
                      {label.length > 16 ? label.slice(0, 14) + '…' : label}
                    </button>
                  ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Short title *</label>
              <input
                type="text"
                value={title}
                onChange={e => { setTitle(e.target.value); setValidationErrors(prev => ({ ...prev, title: '' })); }}
                placeholder="Summarise your feedback in a few words"
                className={`w-full px-3 py-2 text-sm rounded-lg border ${validationErrors.title ? 'border-accent-300' : 'border-background-200'} bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400`}
                maxLength={200}
              />
              {validationErrors.title && <p className="text-xs text-accent-500 mt-1">{validationErrors.title}</p>}
            </div>

            {/* Feature Area */}
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Feature area</label>
              <select
                value={featureArea}
                onChange={e => setFeatureArea(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-background-200 bg-background-50 focus:outline-none focus:ring-2 focus:ring-accent-400"
              >
                <option value="">Select a feature area...</option>
                {FEATURE_AREAS.map(area => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>

            {/* Description */}
            <Textarea
              label={`${isBug ? 'What were you trying to do?' : 'Description'} *`}
              value={description}
              onChange={e => { setDescription(e.target.value); setValidationErrors(prev => ({ ...prev, description: '' })); }}
              placeholder={isBug ? 'Describe what you were trying to accomplish...' : 'Tell us more about your feedback...'}
              rows={3}
              maxLength={2000}
            />
            {validationErrors.description && <p className="text-xs text-accent-500 -mt-3">{validationErrors.description}</p>}

            {/* Bug-specific fields */}
            {isBug && (
              <>
                <Textarea
                  label="Steps to reproduce *"
                  value={bugSteps}
                  onChange={e => { setBugSteps(e.target.value); setValidationErrors(prev => ({ ...prev, bugSteps: '' })); }}
                  placeholder="Step-by-step: what did you click, type, or select?"
                  rows={3}
                  maxLength={2000}
                />
                {validationErrors.bugSteps && <p className="text-xs text-accent-500 -mt-3">{validationErrors.bugSteps}</p>}

                <Textarea
                  label="What did you expect to happen?"
                  value={bugExpected}
                  onChange={e => setBugExpected(e.target.value)}
                  placeholder="What outcome did you expect?"
                  rows={2}
                  maxLength={1000}
                />

                <Textarea
                  label="What actually happened? *"
                  value={bugActual}
                  onChange={e => { setBugActual(e.target.value); setValidationErrors(prev => ({ ...prev, bugActual: '' })); }}
                  placeholder="What went wrong?"
                  rows={2}
                  maxLength={1000}
                />
                {validationErrors.bugActual && <p className="text-xs text-accent-500 -mt-3">{validationErrors.bugActual}</p>}

                <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bugWorkBlocked}
                    onChange={e => setBugWorkBlocked(e.target.checked)}
                    className="mt-0.5 rounded border-background-300"
                  />
                  <span className="text-foreground-600">This bug is blocking my work</span>
                </label>
              </>
            )}

            {/* Impact */}
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1.5">How much does this affect your garage?</label>
              <div className="flex flex-wrap gap-2">
                {(Object.entries(FEEDBACK_IMPACT_LABELS) as [FeedbackImpact, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setImpact(key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                      impact === key ? 'bg-accent-500 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Contact + Support toggles */}
            <div className="space-y-2">
              <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                <input type="checkbox" checked={contactPermission} onChange={e => setContactPermission(e.target.checked)} className="mt-0.5 rounded border-background-300" />
                <span className="text-foreground-600">GarageFlow can contact me about this feedback</span>
              </label>
              <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                <input type="checkbox" checked={needsHelp} onChange={e => setNeedsHelp(e.target.checked)} className="mt-0.5 rounded border-background-300" />
                <span className="text-foreground-600"><strong>I need help</strong> — route this to the support team</span>
              </label>
            </div>

            {/* Privacy warning */}
            <div className="bg-secondary-50 border border-secondary-200 rounded-lg px-3 py-2 text-xs text-secondary-800">
              <i className="ri-information-line mr-1" />
              Never include customer names, vehicle registrations, payment details or passwords.
            </div>

            {error && (
              <div className="bg-accent-50 border border-accent-200 rounded-lg px-3 py-2 text-xs text-accent-700">{error}</div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}