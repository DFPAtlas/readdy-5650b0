import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  getJobDetailed, listJobTasks, listJobLabour, listJobNotes, createJobNote,
  listJobEvents, listJobAttachments, listJobInspections, listInspectionResponses,
  listJobFindings, listGarageMembers, listInspectionTemplates,
  manageJobStatus, manageJobTimer, manageJobTasks, manageJobInspections, manageJobFindings,
} from '@/lib/dataClient';
import type { Job, JobTask, JobLabourEntry, JobNote, JobStatusEvent, JobInspection, JobInspectionResponse, JobFinding, InspectionTemplate, GarageMember } from '@/types';
import { JOB_CARD_STATUS_LABELS, JOB_CARD_TRANSITIONS, TASK_STATUS_LABELS, PRIORITY_LABELS, FINDING_SEVERITY_LABELS, FINDING_STATUS_LABELS, CONDITION_LABELS, NOTE_TYPE_LABELS } from '@/types';
import type { JobCardStatus } from '@/types';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';
import { useToast } from '@/components/feature/Toast';

type Tab = 'overview' | 'tasks' | 'labour' | 'notes' | 'evidence' | 'inspection' | 'findings' | 'activity';
const TABS: { key: Tab; label: string }[] = [
  { key: 'overview', label: 'Overview' }, { key: 'tasks', label: 'Tasks' },
  { key: 'labour', label: 'Labour' }, { key: 'notes', label: 'Notes' },
  { key: 'evidence', label: 'Evidence' }, { key: 'inspection', label: 'Inspection' },
  { key: 'findings', label: 'Findings' }, { key: 'activity', label: 'Activity' },
];

export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');
  const [job, setJob] = useState<Job | null>(null);
  const [tasks, setTasks] = useState<JobTask[]>([]);
  const [labour, setLabour] = useState<JobLabourEntry[]>([]);
  const [notes, setNotes] = useState<JobNote[]>([]);
  const [events, setEvents] = useState<JobStatusEvent[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [inspections, setInspections] = useState<JobInspection[]>([]);
  const [findings, setFindings] = useState<JobFinding[]>([]);
  const [members, setMembers] = useState<GarageMember[]>([]);
  const [templates, setTemplates] = useState<InspectionTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);

  // New task form
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTech, setNewTaskTech] = useState('');

  // Note form
  const [noteBody, setNoteBody] = useState('');
  const [noteType, setNoteType] = useState('general');

  // Inspection
  const [startInspTemplateId, setStartInspTemplateId] = useState('');
  const [activeInspectionId, setActiveInspectionId] = useState<string | null>(null);
  const [inspectionResponses, setInspectionResponses] = useState<JobInspectionResponse[]>([]);

  // Finding form
  const [findingTitle, setFindingTitle] = useState('');
  const [findingDesc, setFindingDesc] = useState('');
  const [findingSeverity, setFindingSeverity] = useState('advisory');

  const refresh = useCallback(async () => {
    if (!user?.garageId || !jobId) return;
    setLoading(true);
    try {
      const [j, t, l, n, e, a, insp, f, m, tmpl] = await Promise.all([
        getJobDetailed(user.garageId, jobId), listJobTasks(user.garageId, jobId),
        listJobLabour(user.garageId, jobId), listJobNotes(user.garageId, jobId),
        listJobEvents(user.garageId, jobId), listJobAttachments(user.garageId, jobId),
        listJobInspections(user.garageId, jobId), listJobFindings(user.garageId, jobId),
        listGarageMembers(user.garageId), listInspectionTemplates(user.garageId),
      ]);
      setJob(j); setTasks(t); setLabour(l); setNotes(n); setEvents(e ?? []);
      setAttachments(a ?? []); setInspections(insp ?? []); setFindings(f ?? []); setMembers(m); setTemplates(tmpl ?? []);
    } catch { /* ignore */ } finally { setLoading(false); }
  }, [user?.garageId, jobId]);

  useEffect(() => { refresh(); }, [refresh]);

  async function handleStatusChange(newStatus: string) {
    if (!user?.garageId || !jobId) return;
    setStatusLoading(true);
    try {
      let reason = '';
      if (newStatus === 'cancelled') reason = prompt('Cancellation reason:') || '';
      await manageJobStatus(jobId, 'transition', { newStatus, reason });
      addToast('info', `Job status updated to ${JOB_CARD_STATUS_LABELS[newStatus as JobCardStatus]}`);
      refresh();
    } catch (err: any) { addToast('error', err.message); }
    finally { setStatusLoading(false); }
  }

  async function handleAddTask() {
    if (!newTaskTitle.trim() || !jobId) return;
    try {
      await manageJobTasks({ action: 'create', jobId, title: newTaskTitle, assignedMemberId: newTaskTech || undefined });
      setNewTaskTitle(''); setNewTaskTech('');
      refresh();
      addToast('info', 'Task added');
    } catch (err: any) { addToast('error', err.message); }
  }

  async function handleTaskStatus(taskId: string, status: string) {
    try {
      await manageJobTasks({ action: 'change_status', jobId: jobId!, taskId, status });
      refresh();
    } catch (err: any) { addToast('error', err.message); }
  }

  async function handleAddNote() {
    if (!noteBody.trim() || !user?.garageId || !jobId) return;
    try {
      await createJobNote({ garageId: user.garageId, jobId, noteType, body: noteBody, authorUserId: user.id });
      setNoteBody(''); refresh();
      addToast('info', 'Note added');
    } catch (err: any) { addToast('error', err.message); }
  }

  async function handleStartInspection() {
    if (!startInspTemplateId || !jobId) return;
    try {
      const result = await manageJobInspections({ action: 'start', jobId, templateId: startInspTemplateId });
      setActiveInspectionId(result.inspectionId);
      const resp = await listInspectionResponses(user!.garageId!, result.inspectionId);
      setInspectionResponses(resp);
      refresh();
      addToast('info', 'Inspection started');
    } catch (err: any) { addToast('error', err.message); }
  }

  async function handleReportFinding() {
    if (!findingTitle.trim() || !findingDesc.trim() || !jobId) return;
    try {
      await manageJobFindings({ action: 'report', jobId, title: findingTitle, description: findingDesc, severity: findingSeverity });
      setFindingTitle(''); setFindingDesc(''); setFindingSeverity('advisory');
      refresh();
      addToast('info', 'Finding reported');
    } catch (err: any) { addToast('error', err.message); }
  }

  const activeLabour = labour.filter((l) => !l.endedAt);
  const totalLabourMins = labour.reduce((sum, l) => sum + (l.durationMinutes ?? 0), 0);
  const totalLabourHrs = (totalLabourMins / 60).toFixed(1);

  if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (!job) return <EmptyState icon="ri-file-search-line" title="Job not found" description="This job card does not exist or you don't have access." primaryAction={{ label: 'Back to Jobs', onClick: () => navigate('/dashboard/jobs') }} />;

  const currentStatus = job.status as JobCardStatus;
  const allowedTransitions = JOB_CARD_TRANSITIONS[currentStatus] ?? [];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <button onClick={() => navigate('/dashboard/jobs')} className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 flex items-center gap-1 cursor-pointer">
            <i className="ri-arrow-left-line" aria-hidden="true"></i> All Jobs
          </button>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">{job.title}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="font-mono text-sm text-foreground-600">{job.jobNumber}</span>
            <span className="text-foreground-300">·</span>
            <span className="text-sm text-foreground-600">{job.vehicleRegistration} {job.vehicleMake} {job.vehicleModel}</span>
            <span className="text-foreground-300">·</span>
            <span className="text-sm text-foreground-600">{job.customerName}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            currentStatus === 'in_progress' ? 'bg-blue-100 text-blue-700' :
            currentStatus === 'completed' ? 'bg-green-100 text-green-700' :
            currentStatus === 'cancelled' ? 'bg-red-50 text-red-500' :
            'bg-foreground-100 text-foreground-600'
          }`}>{JOB_CARD_STATUS_LABELS[currentStatus]}</span>
          {allowedTransitions.length > 0 && (
            <div className="relative group">
              <Button variant="secondary" size="sm" disabled={statusLoading}>Change Status <i className="ri-arrow-down-s-line ml-1" aria-hidden="true"></i></Button>
              <div className="absolute right-0 top-full mt-1 w-48 bg-background-50 border border-background-200 rounded-xl shadow-lg z-30 hidden group-hover:block">
                {allowedTransitions.map((s) => (
                  <button key={s} onClick={() => handleStatusChange(s)} className="w-full text-left px-4 py-2.5 text-sm text-foreground-700 hover:bg-background-100 first:rounded-t-xl last:rounded-b-xl whitespace-nowrap cursor-pointer">
                    {JOB_CARD_STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
        <StatBox label="Labour" value={`${totalLabourHrs}h`} />
        <StatBox label="Tasks" value={`${tasks.filter(t => t.status === 'completed').length}/${tasks.length}`} />
        <StatBox label="Findings" value={`${findings.filter(f => f.severity === 'safety_critical').length} critical`} />
        <StatBox label="Inspections" value={`${inspections.filter(i => i.status === 'completed').length} done`} />
        <StatBox label="Priority" value={PRIORITY_LABELS[(job.priority ?? 'normal') as keyof typeof PRIORITY_LABELS] ?? 'Normal'} />
        <StatBox label="Bay" value={`${job.bayId ?? '—'}`} />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-background-200 mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              tab === t.key ? 'border-primary-500 text-primary-700' : 'border-transparent text-foreground-500 hover:text-foreground-700'
            }`}>{t.label}</button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Section title="Customer">
              <div className="text-sm text-foreground-800">{job.customerName}</div>
            </Section>
            <Section title="Vehicle">
              <div className="text-sm text-foreground-800">{job.vehicleRegistration} — {job.vehicleMake} {job.vehicleModel}</div>
              {job.currentMileage && <div className="text-sm text-foreground-500">Mileage: {job.currentMileage.toLocaleString()}</div>}
            </Section>
            <Section title="Customer Reported Issue">
              <p className="text-sm text-foreground-700">{job.customerReportedIssue || 'None recorded'}</p>
            </Section>
          </div>
          <div className="space-y-4">
            <Section title="Schedule">
              {job.leadTechName && <div className="text-sm text-foreground-800">Technician: {job.leadTechName}</div>}
              {job.startedAt && <div className="text-sm text-foreground-500">Started: {new Date(job.startedAt).toLocaleString('en-GB')}</div>}
              {job.pausedAt && <div className="text-sm text-foreground-500">Paused: {new Date(job.pausedAt).toLocaleString('en-GB')}</div>}
              {job.completedAt && <div className="text-sm text-foreground-500">Completed: {new Date(job.completedAt).toLocaleString('en-GB')}</div>}
            </Section>
            {activeLabour.length > 0 && (
              <Section title="Active Labour">
                {activeLabour.map((l) => (
                  <div key={l.id} className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-foreground-800">{l.memberName}</span>
                    <span className="text-foreground-500">started {new Date(l.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </Section>
            )}
          </div>
        </div>
      )}

      {tab === 'tasks' && (
        <div>
          <div className="flex gap-3 mb-4">
            <input type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="New task..."
              className="flex-1 px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
            <select value={newTaskTech} onChange={(e) => setNewTaskTech(e.target.value)}
              className="px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400">
              <option value="">Unassigned</option>
              {members.filter((m) => m.role === 'technician').map((m) => (
                <option key={m.id} value={m.id}>{m.displayName}</option>
              ))}
            </select>
            <Button variant="primary" size="sm" onClick={handleAddTask}>Add</Button>
          </div>
          {tasks.length === 0 ? (
            <p className="text-sm text-foreground-500 py-4">No tasks yet. Add one above.</p>
          ) : (
            <div className="space-y-1">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 p-3 bg-background-50 border border-background-200 rounded-lg">
                  <button onClick={() => handleTaskStatus(task.id, task.status === 'pending' ? 'in_progress' : task.status === 'in_progress' ? 'completed' : 'pending')}
                    className={`shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer ${
                      task.status === 'completed' ? 'bg-green-500 border-green-500' : task.status === 'in_progress' ? 'border-blue-400' : task.status === 'blocked' ? 'border-red-400 bg-red-100' : 'border-foreground-300'
                    }`}>
                    {task.status === 'completed' && <i className="ri-check-line text-white text-xs" aria-hidden="true"></i>}
                    {task.status === 'blocked' && <i className="ri-close-line text-red-500 text-xs" aria-hidden="true"></i>}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm ${task.status === 'completed' ? 'line-through text-foreground-400' : 'text-foreground-800'}`}>{task.title}</div>
                    {task.assignedMemberName && <div className="text-xs text-foreground-500">{task.assignedMemberName}</div>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded ${task.status === 'completed' ? 'bg-green-100 text-green-700' : task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-foreground-100 text-foreground-500'}`}>
                    {TASK_STATUS_LABELS[task.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'labour' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-foreground-700">Total: <strong>{totalLabourHrs}h</strong> across {labour.length} entries</span>
            {['owner','manager'].includes(user?.role ?? '') && (
              <Button variant="secondary" size="sm" onClick={async () => {
                const mins = prompt('Duration in minutes:');
                const n = prompt('Notes (optional):');
                if (mins && jobId) { try { await manageJobTimer({ action: 'add_manual', jobId, durationMinutes: parseInt(mins), notes: n || undefined }); refresh(); addToast('info', 'Labour added'); } catch (err: any) { addToast('error', err.message); } }
              }}>Add Manual</Button>
            )}
          </div>
          {labour.length === 0 ? <p className="text-sm text-foreground-500 py-4">No labour recorded yet.</p> : (
            <div className="space-y-1">
              {labour.map((l) => (
                <div key={l.id} className="flex items-center justify-between p-3 bg-background-50 border border-background-200 rounded-lg">
                  <div>
                    <div className="text-sm font-medium text-foreground-800">{l.memberName || 'Unknown'}</div>
                    <div className="text-xs text-foreground-500">{new Date(l.startedAt).toLocaleString('en-GB')} — {l.endedAt ? new Date(l.endedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Active'}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono text-foreground-700">{l.durationMinutes ?? '—'} min</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${l.entryType === 'corrected' ? 'bg-amber-100 text-amber-700' : l.entryType === 'manual' ? 'bg-secondary-100 text-secondary-700' : 'bg-green-100 text-green-700'}`}>{l.entryType}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'notes' && (
        <div>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <select value={noteType} onChange={(e) => setNoteType(e.target.value)}
              className="px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400">
              {Object.entries(NOTE_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <textarea value={noteBody} onChange={(e) => setNoteBody(e.target.value)} rows={2} placeholder="Add a note..."
              className="flex-1 px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 resize-none" />
            <Button variant="primary" size="sm" onClick={handleAddNote}>Add Note</Button>
          </div>
          {notes.length === 0 ? <p className="text-sm text-foreground-500 py-4">No notes yet.</p> : (
            <div className="space-y-3">
              {notes.map((n) => (
                <div key={n.id} className="p-3 bg-background-50 border border-background-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-secondary-100 text-secondary-700">{NOTE_TYPE_LABELS[n.noteType as keyof typeof NOTE_TYPE_LABELS]}</span>
                    <span className="text-xs text-foreground-400">{new Date(n.createdAt).toLocaleString('en-GB')}</span>
                  </div>
                  <p className="text-sm text-foreground-700 whitespace-pre-wrap">{n.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'evidence' && (
        <div>
          <p className="text-sm text-foreground-500 mb-4">Photo, video and document uploads for this job.</p>
          <div className="p-6 bg-background-50 border border-dashed border-background-300 rounded-xl text-center">
            <i className="ri-upload-cloud-2-line text-3xl text-foreground-300 mb-2" aria-hidden="true"></i>
            <p className="text-sm text-foreground-500">Upload evidence (storage bucket setup required)</p>
            <p className="text-xs text-foreground-400 mt-1">Create the <code className="bg-background-100 px-1 rounded">job-evidence</code> private bucket in Supabase Storage to enable uploads.</p>
          </div>
        </div>
      )}

      {tab === 'inspection' && (
        <div>
          <div className="flex gap-3 mb-4">
            <select value={startInspTemplateId} onChange={(e) => setStartInspTemplateId(e.target.value)}
              className="flex-1 px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400">
              <option value="">Select template...</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <Button variant="primary" size="sm" onClick={handleStartInspection} disabled={!startInspTemplateId}>Start Inspection</Button>
          </div>
          {inspections.length === 0 ? (
            <EmptyState icon="ri-clipboard-line" title="No inspections" description="Start an inspection from a template above." />
          ) : (
            <div className="space-y-3">
              {inspections.map((insp) => (
                <div key={insp.id} className="p-4 bg-background-50 border border-background-200 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-foreground-800">{insp.templateName}</div>
                      <div className="text-xs text-foreground-500">Started {new Date(insp.startedAt).toLocaleString('en-GB')}</div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      insp.status === 'completed' ? 'bg-green-100 text-green-700' :
                      insp.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      insp.status === 'reopened' ? 'bg-amber-100 text-amber-700' :
                      'bg-foreground-100 text-foreground-500'
                    }`}>{insp.status}</span>
                  </div>
                  {insp.status === 'in_progress' && (
                    <div className="mt-3 flex gap-2">
                      <Button variant="secondary" size="sm" onClick={async () => {
                        try { await manageJobInspections({ action: 'complete', jobId: jobId!, inspectionId: insp.id }); refresh(); addToast('info', 'Inspection completed'); } catch (err: any) { addToast('error', err.message); }
                      }}>Complete</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'findings' && (
        <div>
          <div className="p-4 bg-background-50 border border-background-200 rounded-xl mb-4">
            <h3 className="text-sm font-semibold text-foreground-800 mb-3">Report Finding</h3>
            <div className="space-y-3">
              <input type="text" value={findingTitle} onChange={(e) => setFindingTitle(e.target.value)} placeholder="Title" className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
              <textarea value={findingDesc} onChange={(e) => setFindingDesc(e.target.value)} rows={2} placeholder="Description" className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 resize-none" />
              <div className="flex gap-3">
                <select value={findingSeverity} onChange={(e) => setFindingSeverity(e.target.value)} className="flex-1 px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400">
                  {Object.entries(FINDING_SEVERITY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
                <Button variant="primary" size="sm" onClick={handleReportFinding}>Report</Button>
              </div>
            </div>
          </div>
          {findings.length === 0 ? <p className="text-sm text-foreground-500 py-4">No findings reported yet.</p> : (
            <div className="space-y-2">
              {findings.map((f) => (
                <div key={f.id} className="p-3 bg-background-50 border border-background-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                      f.severity === 'safety_critical' ? 'bg-red-100 text-red-700' :
                      f.severity === 'urgent' ? 'bg-orange-100 text-orange-700' :
                      f.severity === 'attention' ? 'bg-amber-100 text-amber-700' :
                      'bg-secondary-100 text-secondary-700'
                    }`}>{FINDING_SEVERITY_LABELS[f.severity]}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${f.status === 'reported' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{FINDING_STATUS_LABELS[f.status]}</span>
                  </div>
                  <div className="text-sm font-medium text-foreground-800">{f.title}</div>
                  <div className="text-sm text-foreground-600 mt-0.5">{f.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'activity' && (
        <div>
          {events.length === 0 ? <p className="text-sm text-foreground-500 py-4">No activity recorded yet.</p> : (
            <div className="space-y-1">
              {events.map((e) => (
                <div key={e.id} className="flex items-start gap-3 p-2.5 text-sm">
                  <div className="w-1.5 h-1.5 mt-1.5 rounded-full bg-foreground-300 shrink-0" />
                  <div>
                    <span className="text-foreground-700">{e.eventType.replace(/_/g, ' ')}</span>
                    {e.fromStatus && e.toStatus && <span className="text-foreground-400"> — {e.fromStatus} → {e.toStatus}</span>}
                    <div className="text-xs text-foreground-400">{new Date(e.createdAt).toLocaleString('en-GB')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-foreground-500 uppercase tracking-wide mb-2">{title}</h3>
      {children}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 bg-background-50 border border-background-200 rounded-lg">
      <div className="text-lg font-bold text-foreground-900">{value}</div>
      <div className="text-xs text-foreground-500">{label}</div>
    </div>
  );
}