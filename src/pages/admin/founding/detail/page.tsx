import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/layouts/DashboardLayout';
import Button from '@/components/base/Button';
import Modal from '@/components/feature/Modal';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import type { ApplicationDetailData, ApplicationStatus, RejectionCategory } from '@/types/founding';
import {
  APPLICATION_STATUS_LABELS, APPLICATION_STATUS_COLORS,
  PRIORITY_LABELS, PRIORITY_COLORS,
  SCORECARD_LABELS, SCORECARD_COLORS,
  REJECTION_CATEGORY_LABELS,
  TASK_TYPE_LABELS,
  VALID_TRANSITIONS,
} from '@/types/founding';

const SUPABASE_FN = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-founding-applications`;

function useAppDetail(applicationId: string) {
  const [data, setData] = useState<ApplicationDetailData | null>(null);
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
        body: JSON.stringify({ action: 'get_application', applicationId }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message || 'Failed');
      setData(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load application');
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

async function callFn(action: string, body: Record<string, unknown>) {
  const { data: { session } } = await (await import('@/lib/supabase')).supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');
  const res = await fetch(SUPABASE_FN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ action, ...body }),
  });
  const json = await res.json();
  if (json.code !== 'OK') throw new Error(json.message || 'Failed');
  return json.data;
}

export default function FoundingApplicationDetail() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useAppDetail(applicationId!);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Status change modal
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [targetStatus, setTargetStatus] = useState<ApplicationStatus | ''>('');
  const [statusReason, setStatusReason] = useState('');
  const [rejectionCategory, setRejectionCategory] = useState<RejectionCategory>('not_product_fit');
  const [rejectionReason, setRejectionReason] = useState('');
  const [publicMessage, setPublicMessage] = useState('');

  // Note modal
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newNoteBody, setNewNoteBody] = useState('');

  // Task modal
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTaskType, setNewTaskType] = useState('other');
  const [newTaskNotes, setNewTaskNotes] = useState('');

  // Invitation modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteResult, setInviteResult] = useState<{ token: string; acceptanceUrl: string } | null>(null);

  // Scorecard modal
  const [showScorecardModal, setShowScorecardModal] = useState(false);

  // Priority modal
  const [showPriorityModal, setShowPriorityModal] = useState(false);
  const [newPriority, setNewPriority] = useState('medium');

  if (!applicationId) return null;

  const app = data?.application;
  const events = data?.events ?? [];
  const notes = data?.notes ?? [];
  const tasks = data?.tasks ?? [];
  const invitations = data?.invitations ?? [];

  const handleStatusChange = async () => {
    if (!targetStatus) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await callFn('update_status', {
        applicationId,
        newStatus: targetStatus,
        reason: statusReason,
        rejectionCategory: targetStatus === 'rejected' ? rejectionCategory : undefined,
        rejectionReason: targetStatus === 'rejected' ? rejectionReason : undefined,
        publicMessage,
      });
      setShowStatusModal(false);
      resetStatusForm();
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const resetStatusForm = () => {
    setTargetStatus('');
    setStatusReason('');
    setRejectionCategory('not_product_fit');
    setRejectionReason('');
    setPublicMessage('');
  };

  const handleAddNote = async () => {
    if (!newNoteBody.trim()) return;
    setActionLoading(true);
    try {
      await callFn('add_note', { applicationId, body: newNoteBody });
      setNewNoteBody('');
      setShowNoteModal(false);
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to add note');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateTask = async () => {
    setActionLoading(true);
    try {
      await callFn('create_task', { applicationId, taskType: newTaskType, notes: newTaskNotes });
      setNewTaskType('other');
      setNewTaskNotes('');
      setShowTaskModal(false);
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      await callFn('complete_task', { taskId });
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to complete task');
    }
  };

  const handleCreateInvitation = async () => {
    setActionLoading(true);
    try {
      const result = await callFn('create_invitation', { applicationId });
      setInviteResult(result);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create invitation');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeInvitation = async (invitationId: string) => {
    try {
      await callFn('revoke_invitation', { invitationId });
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to revoke invitation');
    }
  };

  const handleUpdatePriority = async () => {
    setActionLoading(true);
    try {
      await callFn('update_priority', { applicationId, priority: newPriority });
      setShowPriorityModal(false);
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update priority');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 flex items-center justify-center min-h-[400px]">
          <div className="flex items-center gap-3">
            <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
            <span className="text-sm text-foreground-500">Loading application...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !app) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[400px] gap-4">
          <div className="w-12 h-12 flex items-center justify-center rounded-full bg-accent-50">
            <i className="ri-error-warning-line text-accent-500 text-xl" />
          </div>
          <p className="text-sm text-foreground-600">{error || 'Application not found'}</p>
          <Link to="/admin/founding"><Button variant="outline" size="sm">Back to Applications</Button></Link>
        </div>
      </DashboardLayout>
    );
  }

  const validNextStatuses = VALID_TRANSITIONS[app.status] || [];

  const formatDate = (d: string | null | undefined) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 lg:p-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm mb-4">
          <Link to="/admin/founding" className="text-foreground-500 hover:text-foreground-700">Applications</Link>
          <i className="ri-arrow-right-s-line text-foreground-400" />
          <span className="text-foreground-900 font-medium">{app.reference_number}</span>
        </div>

        {/* Action error */}
        {actionError && (
          <div className="mb-4 bg-accent-50 border border-accent-200 rounded-lg px-4 py-3 flex items-center gap-2">
            <i className="ri-error-warning-line text-accent-500" />
            <p className="text-sm text-accent-700">{actionError}</p>
            <button onClick={() => setActionError(null)} className="ml-auto text-accent-400 hover:text-accent-600 cursor-pointer">
              <i className="ri-close-line" />
            </button>
          </div>
        )}

        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">{app.garage_trading_name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-mono text-foreground-500">{app.reference_number}</span>
              <span className={APPLICATION_STATUS_COLORS[app.status] + ' inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold'}>
                {APPLICATION_STATUS_LABELS[app.status]}
              </span>
              <span className={PRIORITY_COLORS[app.priority] + ' inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold'}>
                {PRIORITY_LABELS[app.priority]}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {validNextStatuses.length > 0 && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => { setShowStatusModal(true); resetStatusForm(); }}
              >
                <i className="ri-arrow-right-circle-line mr-1" /> Change Status
              </Button>
            )}
            {app.status === 'approved' && (
              <Button
                variant="primary"
                size="sm"
                loading={actionLoading}
                onClick={() => setShowInviteModal(true)}
              >
                <i className="ri-mail-send-line mr-1" /> Create Invitation
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setShowNoteModal(true)}>
              <i className="ri-sticky-note-line mr-1" /> Add Note
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowTaskModal(true)}>
              <i className="ri-task-line mr-1" /> Add Task
            </Button>
            {app.converted_garage_id && (
              <Link to={`/dashboard`}>
                <Button variant="outline" size="sm">
                  <i className="ri-building-line mr-1" /> Open Garage
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column — Application details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Applicant info */}
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-4">Applicant Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><span className="text-xs text-foreground-500">Contact</span><p className="text-sm text-foreground-800">{app.contact_first_name} {app.contact_last_name}</p></div>
                <div><span className="text-xs text-foreground-500">Job Title</span><p className="text-sm text-foreground-800">{app.job_title}</p></div>
                <div><span className="text-xs text-foreground-500">Email</span><p className="text-sm text-foreground-800">{app.business_email}</p></div>
                <div><span className="text-xs text-foreground-500">Phone</span><p className="text-sm text-foreground-800">{app.telephone_number}</p></div>
                <div><span className="text-xs text-foreground-500">Website</span><p className="text-sm text-foreground-800">{app.garage_website || '—'}</p></div>
                <div><span className="text-xs text-foreground-500">How Heard</span><p className="text-sm text-foreground-800">{app.how_heard || '—'}</p></div>
              </div>
            </div>

            {/* Garage info */}
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-4">Garage Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><span className="text-xs text-foreground-500">Business Type</span><p className="text-sm text-foreground-800">{app.business_type}{app.business_type_other ? ` — ${app.business_type_other}` : ''}</p></div>
                <div><span className="text-xs text-foreground-500">Location</span><p className="text-sm text-foreground-800">{app.town_city}, {app.postcode}</p></div>
                <div><span className="text-xs text-foreground-500">Nation</span><p className="text-sm text-foreground-800">{app.uk_nation}</p></div>
                <div><span className="text-xs text-foreground-500">Address</span><p className="text-sm text-foreground-800">{app.address_line_1}{app.address_line_2 ? `, ${app.address_line_2}` : ''}</p></div>
                <div><span className="text-xs text-foreground-500">Bays</span><p className="text-sm text-foreground-800">{app.num_bays} ({app.num_mot_bays} MOT)</p></div>
                <div><span className="text-xs text-foreground-500">Team</span><p className="text-sm text-foreground-800">{app.num_technicians} techs, {app.num_service_advisors} advisors, {app.num_owners_managers} owners/managers</p></div>
                <div><span className="text-xs text-foreground-500">Jobs/Week</span><p className="text-sm text-foreground-800">{app.jobs_per_week}</p></div>
                <div><span className="text-xs text-foreground-500">Calls/Weekday</span><p className="text-sm text-foreground-800">{app.calls_per_weekday}</p></div>
                <div><span className="text-xs text-foreground-500">Services</span><p className="text-sm text-foreground-800">{(app.services_offered || []).join(', ') || '—'}</p></div>
                <div><span className="text-xs text-foreground-500">Software Comfort</span><p className="text-sm text-foreground-800">{app.team_software_comfort}</p></div>
              </div>
            </div>

            {/* Workflow & needs */}
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-4">Workflow &amp; Needs</h2>
              <div className="space-y-4">
                <div>
                  <span className="text-xs text-foreground-500">Current Tools</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(app.current_tools || []).map((t: string) => (
                      <span key={t} className="text-xs bg-background-100 text-foreground-600 px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                </div>
                {app.current_system_name && (
                  <div>
                    <span className="text-xs text-foreground-500">Current System</span>
                    <p className="text-sm text-foreground-800">{app.current_system_name} ({app.current_system_duration || 'unknown duration'}) — Considering replacing: {app.considering_replacing || 'N/A'}</p>
                  </div>
                )}
                <div>
                  <span className="text-xs text-foreground-500">Biggest Problems</span>
                  <p className="text-sm text-foreground-800 mt-0.5 whitespace-pre-wrap">{app.workflow_problems}</p>
                </div>
                <div>
                  <span className="text-xs text-foreground-500">What Works Well</span>
                  <p className="text-sm text-foreground-800 mt-0.5 whitespace-pre-wrap">{app.workflow_what_works}</p>
                </div>
                <div>
                  <span className="text-xs text-foreground-500">Important Features</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(app.important_areas || []).map((a: string) => (
                      <span key={a} className="text-xs bg-accent-50 text-accent-700 px-2 py-0.5 rounded-full">{a}</span>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><span className="text-xs text-foreground-500">Plan</span><p className="text-sm text-foreground-800">{app.selected_plan}</p></div>
                  <div><span className="text-xs text-foreground-500">AI Interest</span><p className="text-sm text-foreground-800">{app.ai_interest}</p></div>
                  <div><span className="text-xs text-foreground-500">Readiness</span><p className="text-sm text-foreground-800">{app.readiness}</p></div>
                  <div><span className="text-xs text-foreground-500">Feedback</span><p className="text-sm text-foreground-800">{app.willing_to_provide_feedback}</p></div>
                  <div><span className="text-xs text-foreground-500">Can Import</span><p className="text-sm text-foreground-800">{app.can_import_data}</p></div>
                </div>
              </div>
            </div>

            {/* Events timeline */}
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-4">Activity Timeline</h2>
              <div className="space-y-3">
                {events.length === 0 ? (
                  <p className="text-sm text-foreground-400">No events recorded yet.</p>
                ) : (
                  events.map((evt) => (
                    <div key={evt.id} className="flex gap-3 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-1.5 flex-shrink-0" />
                      <div>
                        <p className="text-foreground-800">
                          <span className="font-medium">{evt.event_type.replace(/_/g, ' ')}</span>
                          {evt.from_status && evt.to_status && (
                            <span className="text-foreground-400"> — {APPLICATION_STATUS_LABELS[evt.from_status as ApplicationStatus] || evt.from_status} → {APPLICATION_STATUS_LABELS[evt.to_status as ApplicationStatus] || evt.to_status}</span>
                          )}
                        </p>
                        <p className="text-xs text-foreground-400">{formatDate(evt.created_at)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right column — Sidebar */}
          <div className="space-y-6">
            {/* Priority & Assignee */}
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-3">Management</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-foreground-500">Priority</span>
                  <button onClick={() => { setNewPriority(app.priority); setShowPriorityModal(true); }} className="cursor-pointer">
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold ${PRIORITY_COLORS[app.priority]}`}>
                      {PRIORITY_LABELS[app.priority]} <i className="ri-pencil-line ml-1" />
                    </span>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-foreground-500">Assigned To</span>
                  <span className="text-xs text-foreground-800">{app.assigned_admin_name || 'Unassigned'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-foreground-500">Submitted</span>
                  <span className="text-xs text-foreground-800">{formatDate(app.submitted_at)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-foreground-500">Source</span>
                  <span className="text-xs text-foreground-800">{app.source || 'Direct'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-foreground-500">Marketing Consent</span>
                  <span className={`text-xs font-medium ${app.marketing_consent ? 'text-primary-600' : 'text-foreground-400'}`}>
                    {app.marketing_consent ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-3">Internal Notes ({notes.length})</h2>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {notes.length === 0 ? (
                  <p className="text-xs text-foreground-400">No notes yet.</p>
                ) : (
                  notes.map((note) => (
                    <div key={note.id} className={`p-3 rounded-lg ${note.pinned ? 'bg-secondary-50 border border-secondary-200' : 'bg-background-100'}`}>
                      {note.pinned && <p className="text-[10px] text-secondary-600 font-semibold mb-1">PINNED</p>}
                      <p className="text-xs text-foreground-700 whitespace-pre-wrap">{note.body}</p>
                      <p className="text-[10px] text-foreground-400 mt-1">{formatDate(note.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Tasks */}
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-3">Follow-Up Tasks ({tasks.length})</h2>
              <div className="space-y-2 max-h-[250px] overflow-y-auto">
                {tasks.length === 0 ? (
                  <p className="text-xs text-foreground-400">No tasks.</p>
                ) : (
                  tasks.map((task) => (
                    <div key={task.id} className="flex items-start justify-between gap-2 p-2 rounded-lg bg-background-100">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${task.status === 'completed' ? 'bg-primary-500' : task.status === 'in_progress' ? 'bg-secondary-500' : 'bg-foreground-400'}`} />
                          <span className="text-xs font-medium text-foreground-800">{TASK_TYPE_LABELS[task.task_type] || task.task_type}</span>
                        </div>
                        {task.notes && <p className="text-[11px] text-foreground-500 mt-0.5 truncate">{task.notes}</p>}
                      </div>
                      {task.status !== 'completed' && (
                        <button
                          onClick={() => handleCompleteTask(task.id)}
                          className="text-xs text-primary-600 hover:text-primary-700 cursor-pointer whitespace-nowrap flex-shrink-0"
                        >
                          <i className="ri-check-line" /> Done
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Invitations */}
            {invitations.length > 0 && (
              <div className="bg-background-50 border border-background-200 rounded-xl p-5">
                <h2 className="text-sm font-semibold text-foreground-900 mb-3">Invitations</h2>
                <div className="space-y-2">
                  {invitations.map((inv) => (
                    <div key={inv.id} className="p-2 rounded-lg bg-background-100">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                          inv.status === 'accepted' ? 'bg-primary-100 text-primary-700' :
                          inv.status === 'expired' || inv.status === 'revoked' ? 'bg-accent-100 text-accent-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>{inv.status}</span>
                        {inv.status === 'pending' || inv.status === 'sent' ? (
                          <button onClick={() => handleRevokeInvitation(inv.id)} className="text-xs text-accent-500 hover:text-accent-600 cursor-pointer">
                            Revoke
                          </button>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-foreground-500 mt-1">Expires: {formatDate(inv.expires_at)}</p>
                      {inv.accepted_at && <p className="text-[11px] text-primary-600">Accepted: {formatDate(inv.accepted_at)}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status Change Modal */}
        <Modal open={showStatusModal} onClose={() => setShowStatusModal(false)} title="Change Application Status">
          <div className="space-y-4">
            <Select
              label="New Status"
              options={validNextStatuses.map((s) => ({ value: s, label: APPLICATION_STATUS_LABELS[s] }))}
              value={targetStatus}
              onChange={(e) => setTargetStatus(e.target.value as ApplicationStatus)}
              placeholder="Select status"
            />
            {targetStatus === 'rejected' && (
              <>
                <Select
                  label="Rejection Category"
                  options={Object.entries(REJECTION_CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l }))}
                  value={rejectionCategory}
                  onChange={(e) => setRejectionCategory(e.target.value as RejectionCategory)}
                />
                <Textarea
                  label="Internal Reason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  maxLength={1000}
                />
                <Textarea
                  label="Public-Safe Message (shown to applicant)"
                  value={publicMessage}
                  onChange={(e) => setPublicMessage(e.target.value)}
                  maxLength={1000}
                />
              </>
            )}
            <Textarea
              label="Internal Note"
              value={statusReason}
              onChange={(e) => setStatusReason(e.target.value)}
              maxLength={500}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowStatusModal(false)}>Cancel</Button>
              <Button variant="primary" size="sm" loading={actionLoading} onClick={handleStatusChange} disabled={!targetStatus}>
                Confirm {targetStatus && APPLICATION_STATUS_LABELS[targetStatus]}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Add Note Modal */}
        <Modal open={showNoteModal} onClose={() => setShowNoteModal(false)} title="Add Internal Note">
          <div className="space-y-4">
            <Textarea
              label="Note"
              value={newNoteBody}
              onChange={(e) => setNewNoteBody(e.target.value)}
              maxLength={2000}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowNoteModal(false)}>Cancel</Button>
              <Button variant="primary" size="sm" loading={actionLoading} onClick={handleAddNote} disabled={!newNoteBody.trim()}>
                Add Note
              </Button>
            </div>
          </div>
        </Modal>

        {/* Add Task Modal */}
        <Modal open={showTaskModal} onClose={() => setShowTaskModal(false)} title="Add Follow-Up Task">
          <div className="space-y-4">
            <Select
              label="Task Type"
              options={Object.entries(TASK_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))}
              value={newTaskType}
              onChange={(e) => setNewTaskType(e.target.value)}
            />
            <Textarea
              label="Notes"
              value={newTaskNotes}
              onChange={(e) => setNewTaskNotes(e.target.value)}
              maxLength={500}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowTaskModal(false)}>Cancel</Button>
              <Button variant="primary" size="sm" loading={actionLoading} onClick={handleCreateTask}>
                Add Task
              </Button>
            </div>
          </div>
        </Modal>

        {/* Create Invitation Modal */}
        <Modal open={showInviteModal} onClose={() => { setShowInviteModal(false); setInviteResult(null); }} title="Create Invitation">
          <div className="space-y-4">
            {inviteResult ? (
              <div className="space-y-3">
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-3">
                  <p className="text-sm font-semibold text-primary-800">Invitation Created</p>
                  <p className="text-xs text-primary-600 mt-1">The invitation link has been generated. Send it to the applicant via email.</p>
                </div>
                <div className="bg-background-100 rounded-lg p-3">
                  <p className="text-xs font-semibold text-foreground-700 mb-1">Acceptance URL:</p>
                  <p className="text-xs font-mono text-foreground-600 break-all">{window.location.origin}{inviteResult.acceptanceUrl}</p>
                </div>
                <p className="text-xs text-secondary-600">
                  <i className="ri-alert-line mr-1" /> Copy this link now — the raw token will not be shown again.
                </p>
                <div className="flex justify-end gap-2">
                  <Button variant="primary" size="sm" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}${inviteResult.acceptanceUrl}`); }}>
                    <i className="ri-file-copy-line mr-1" /> Copy Link
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => { setShowInviteModal(false); setInviteResult(null); refetch(); }}>
                    Done
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-foreground-600">
                  Create a single-use invitation for <strong>{app.garage_trading_name}</strong> at <strong>{app.business_email}</strong>.
                  The invitation link will expire in 7 days.
                </p>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowInviteModal(false)}>Cancel</Button>
                  <Button variant="primary" size="sm" loading={actionLoading} onClick={handleCreateInvitation}>
                    Create Invitation
                  </Button>
                </div>
              </>
            )}
          </div>
        </Modal>

        {/* Priority Modal */}
        <Modal open={showPriorityModal} onClose={() => setShowPriorityModal(false)} title="Update Priority">
          <div className="space-y-4">
            <Select
              label="Priority"
              options={Object.entries(PRIORITY_LABELS).map(([v, l]) => ({ value: v, label: l }))}
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowPriorityModal(false)}>Cancel</Button>
              <Button variant="primary" size="sm" loading={actionLoading} onClick={handleUpdatePriority}>Save</Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}