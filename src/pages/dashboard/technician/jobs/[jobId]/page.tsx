import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  getJobDetailed, listJobTasks, listJobLabour, listJobNotes, createJobNote,
  listJobAttachments, listJobInspections, listInspectionResponses,
  listJobFindings, manageJobTimer, manageJobTasks, manageJobInspections, manageJobFindings,
} from '@/lib/dataClient';
import type { Job, JobTask, JobLabourEntry, JobNote, JobAttachment, JobInspection, JobInspectionResponse, JobFinding } from '@/types';
import { JOB_CARD_STATUS_LABELS, TASK_STATUS_LABELS, CONDITION_LABELS, NOTE_TYPE_LABELS } from '@/types';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';
import { useToast } from '@/components/feature/Toast';

export default function TechnicianJobPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [tasks, setTasks] = useState<JobTask[]>([]);
  const [labour, setLabour] = useState<JobLabourEntry[]>([]);
  const [notes, setNotes] = useState<JobNote[]>([]);
  const [attachments, setAttachments] = useState<JobAttachment[]>([]);
  const [inspections, setInspections] = useState<JobInspection[]>([]);
  const [findings, setFindings] = useState<JobFinding[]>([]);
  const [techNote, setTechNote] = useState('');
  const [findingTitle, setFindingTitle] = useState('');
  const [findingDesc, setFindingDesc] = useState('');
  const [findingSeverity, setFindingSeverity] = useState('advisory');
  const [recording, setRecording] = useState(false);
  const [showReportFinding, setShowReportFinding] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);

  const refresh = useCallback(async () => {
    if (!user?.garageId || !jobId) return;
    try {
      const [j, t, l, n, a, insp, f] = await Promise.all([
        getJobDetailed(user.garageId, jobId), listJobTasks(user.garageId, jobId),
        listJobLabour(user.garageId, jobId), listJobNotes(user.garageId, jobId),
        listJobAttachments(user.garageId, jobId), listJobInspections(user.garageId, jobId),
        listJobFindings(user.garageId, jobId),
      ]);
      setJob(j); setTasks(t); setLabour(l); setNotes(n); setAttachments(a ?? []); setInspections(insp ?? []); setFindings(f ?? []);
    } catch { /* ignore fetch errors */ }
  }, [user?.garageId, jobId]);

  useEffect(() => { refresh(); }, [refresh]);

  async function handleTimerAction(action: 'start' | 'stop' | 'pause') {
    try { await manageJobTimer({ action, jobId: jobId! }); refresh(); addToast('info', `Timer ${action === 'start' ? 'started' : action === 'stop' ? 'stopped' : 'paused'}`); }
    catch (err: any) { addToast('error', err.message); }
  }

  async function handleTaskClick(task: JobTask) {
    const newStatus = task.status === 'pending' ? 'in_progress' : task.status === 'in_progress' ? 'completed' : 'pending';
    try { await manageJobTasks({ action: 'change_status', jobId: jobId!, taskId: task.id, status: newStatus }); refresh(); }
    catch (err: any) { addToast('error', err.message); }
  }

  async function handleTaskBlock(task: JobTask) {
    const reason = prompt('Block reason:');
    if (!reason) return;
    try { await manageJobTasks({ action: 'change_status', jobId: jobId!, taskId: task.id, status: 'blocked', reason }); refresh(); }
    catch (err: any) { addToast('error', err.message); }
  }

  async function handleAddTechnicianNote() {
    if (!techNote.trim() || !user?.garageId || !jobId) return;
    try { await createJobNote({ garageId: user.garageId, jobId, noteType: 'technician', body: techNote, authorUserId: user.id }); setTechNote(''); refresh(); addToast('info', 'Note added'); }
    catch (err: any) { addToast('error', err.message); }
  }

  async function handleReportFinding() {
    if (!findingTitle.trim() || !findingDesc.trim() || !jobId) return;
    try { await manageJobFindings({ action: 'report', jobId, title: findingTitle, description: findingDesc, severity: findingSeverity }); setFindingTitle(''); setFindingDesc(''); setFindingSeverity('advisory'); setShowReportFinding(false); refresh(); addToast('info', 'Finding reported'); }
    catch (err: any) { addToast('error', err.message); }
  }

  function startVoiceNote() {
    if (!navigator.mediaDevices) { addToast('error', 'Voice recording not supported in this browser'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = () => {};
      mr.start();
      setMediaRecorder(mr);
      setRecording(true);
    }).catch(() => addToast('error', 'Microphone access denied'));
  }

  function stopVoiceNote() {
    if (mediaRecorder) { mediaRecorder.stop(); mediaRecorder.stream.getTracks().forEach((t) => t.stop()); }
    setRecording(false);
    setMediaRecorder(null);
    addToast('info', 'Voice note recorded (upload not yet configured — storage bucket required)');
  }

  const activeTimer = labour.find((l) => !l.endedAt);
  const formattedTimer = activeTimer ? Math.round((Date.now() - new Date(activeTimer.startedAt).getTime()) / 60000) : 0;

  if (!job) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (!job.id) return <EmptyState icon="ri-file-search-line" title="Job not found" description="This job doesn't exist or you don't have access." primaryAction={{ label: 'Back to My Jobs', onClick: () => navigate('/dashboard/technician') }} />;

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => navigate('/dashboard/technician')} className="text-sm text-foreground-500 hover:text-foreground-700 mb-3 flex items-center gap-1 cursor-pointer">
        <i className="ri-arrow-left-line" aria-hidden="true"></i> My Jobs
      </button>

      <div className="flex items-center justify-between mb-1">
        <h1 className="text-xl font-bold text-foreground-950 font-heading">{job.title}</h1>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
          job.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-foreground-100 text-foreground-600'
        }`}>{JOB_CARD_STATUS_LABELS[(job.status || 'draft') as keyof typeof JOB_CARD_STATUS_LABELS] ?? job.status}</span>
      </div>
      <div className="text-sm text-foreground-500 mb-5">
        <span className="font-mono">{job.jobNumber}</span> · {job.vehicleRegistration} {job.vehicleMake} {job.vehicleModel} · {job.customerName}
        {job.currentMileage && <span> · {job.currentMileage.toLocaleString()} mi</span>}
      </div>

      {/* Customer issue */}
      {job.customerReportedIssue && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl mb-5">
          <div className="text-xs text-amber-700 font-medium mb-0.5">Customer Reported</div>
          <div className="text-sm text-amber-800">{job.customerReportedIssue}</div>
        </div>
      )}

      {/* Timer */}
      <div className={`p-4 rounded-xl mb-5 ${activeTimer ? 'bg-green-50 border border-green-200' : 'bg-background-50 border border-background-200'}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-foreground-500 font-medium">Work Timer</div>
            <div className="text-3xl font-mono font-bold text-foreground-900">
              {activeTimer ? formattedTimer : labour.reduce((s, l) => s + (l.durationMinutes ?? 0), 0)} <span className="text-sm font-normal text-foreground-500">min</span>
            </div>
            {!activeTimer && labour.length > 0 && <div className="text-xs text-foreground-400">Total across {labour.length} entries</div>}
          </div>
          <div className="flex flex-col gap-2">
            {!activeTimer ? (
              <Button variant="primary" size="sm" onClick={() => handleTimerAction('start')} leadingIcon="ri-play-fill" disabled={job.status === 'completed' || job.status === 'cancelled'}>Start</Button>
            ) : (
              <>
                <Button variant="secondary" size="sm" onClick={() => handleTimerAction('pause')}>Pause</Button>
                <Button variant="primary" size="sm" onClick={() => handleTimerAction('stop')}>Stop</Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tasks */}
      <div className="mb-5">
        <h2 className="text-sm font-semibold text-foreground-800 mb-2">Tasks ({tasks.filter(t => t.status === 'completed').length}/{tasks.length})</h2>
        {tasks.length === 0 ? <p className="text-sm text-foreground-500 py-2">No tasks assigned.</p> : (
          <div className="space-y-1.5">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3 p-3 bg-background-50 border border-background-200 rounded-xl">
                <button onClick={() => handleTaskClick(task)}
                  className={`shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center cursor-pointer ${
                    task.status === 'completed' ? 'bg-green-500 border-green-500' :
                    task.status === 'in_progress' ? 'border-blue-400' :
                    task.status === 'blocked' ? 'border-red-400 bg-red-100' : 'border-foreground-300'
                  }`}>
                  {task.status === 'completed' && <i className="ri-check-line text-white text-xs" aria-hidden="true"></i>}
                  {task.status === 'in_progress' && <div className="w-2 h-2 bg-blue-400 rounded-full" />}
                  {task.status === 'blocked' && <i className="ri-close-line text-red-500 text-xs" aria-hidden="true"></i>}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm ${task.status === 'completed' ? 'line-through text-foreground-400' : 'text-foreground-800'}`}>{task.title}</div>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-xs ${task.status === 'completed' ? 'text-green-600' : task.status === 'in_progress' ? 'text-blue-600' : task.status === 'blocked' ? 'text-red-600' : 'text-foreground-400'}`}>{TASK_STATUS_LABELS[task.status]}</span>
                  {task.status === 'in_progress' && (
                    <button onClick={(e) => { e.stopPropagation(); handleTaskBlock(task); }} className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-50 cursor-pointer" title="Block">
                      <i className="ri-error-warning-line text-red-500 text-xs" aria-hidden="true"></i>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Evidence & Actions */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <button onClick={() => document.getElementById('photo-upload')?.click()} className="p-4 bg-background-50 border border-background-200 rounded-xl text-center hover:border-background-300 transition-colors cursor-pointer">
          <i className="ri-camera-line text-2xl text-foreground-500 mb-1" aria-hidden="true"></i>
          <div className="text-xs text-foreground-600 font-medium">Add Photo</div>
        </button>
        <input id="photo-upload" type="file" accept="image/*" className="hidden" onChange={() => addToast('info', 'Photo upload requires storage bucket to be configured')} />
        <button onClick={recording ? stopVoiceNote : startVoiceNote}
          className={`p-4 rounded-xl text-center transition-colors cursor-pointer ${recording ? 'bg-red-50 border border-red-300' : 'bg-background-50 border border-background-200 hover:border-background-300'}`}>
          <i className={`${recording ? 'ri-mic-fill text-red-500' : 'ri-mic-line text-foreground-500'} text-2xl mb-1`} aria-hidden="true"></i>
          <div className={`text-xs font-medium ${recording ? 'text-red-600 animate-pulse' : 'text-foreground-600'}`}>{recording ? 'Recording...' : 'Voice Note'}</div>
        </button>
        <button onClick={() => setShowReportFinding(!showReportFinding)}
          className="p-4 bg-background-50 border border-background-200 rounded-xl text-center hover:border-background-300 transition-colors cursor-pointer">
          <i className="ri-alert-line text-2xl text-amber-500 mb-1" aria-hidden="true"></i>
          <div className="text-xs text-foreground-600 font-medium">Report Finding</div>
        </button>
        <button onClick={() => navigate(`/dashboard/jobs/${jobId}`)}
          className="p-4 bg-background-50 border border-background-200 rounded-xl text-center hover:border-background-300 transition-colors cursor-pointer">
          <i className="ri-file-text-line text-2xl text-foreground-500 mb-1" aria-hidden="true"></i>
          <div className="text-xs text-foreground-600 font-medium">Full View</div>
        </button>
      </div>

      {/* Report Finding Form */}
      {showReportFinding && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl mb-5">
          <h3 className="text-sm font-semibold text-foreground-800 mb-3">Report Finding</h3>
          <div className="space-y-3">
            <input type="text" value={findingTitle} onChange={(e) => setFindingTitle(e.target.value)} placeholder="Title" className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400" />
            <textarea value={findingDesc} onChange={(e) => setFindingDesc(e.target.value)} rows={2} placeholder="Description" className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 resize-none" />
            <select value={findingSeverity} onChange={(e) => setFindingSeverity(e.target.value)} className="w-full px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400">
              <option value="advisory">Advisory</option>
              <option value="attention">Attention</option>
              <option value="urgent">Urgent</option>
              <option value="safety_critical">Safety Critical</option>
            </select>
            <Button variant="primary" size="sm" onClick={handleReportFinding}>Report Finding</Button>
          </div>
        </div>
      )}

      {/* Technician Notes */}
      <div className="mb-5">
        <h2 className="text-sm font-semibold text-foreground-800 mb-2">Technician Notes</h2>
        <div className="flex gap-2 mb-3">
          <textarea value={techNote} onChange={(e) => setTechNote(e.target.value)} rows={2} placeholder="Add a technician note..."
            className="flex-1 px-3 py-2 bg-background-50 border border-background-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 resize-none" />
          <Button variant="primary" size="sm" onClick={handleAddTechnicianNote}>Add</Button>
        </div>
        {notes.filter(n => n.noteType === 'technician').length === 0 ? (
          <p className="text-sm text-foreground-500">No technician notes yet.</p>
        ) : (
          <div className="space-y-2">
            {notes.filter(n => n.noteType === 'technician').map((n) => (
              <div key={n.id} className="p-3 bg-background-50 border border-background-200 rounded-lg">
                <div className="text-xs text-foreground-400 mb-1">{new Date(n.createdAt).toLocaleString('en-GB')}</div>
                <div className="text-sm text-foreground-700 whitespace-pre-wrap">{n.body}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Findings list */}
      {findings.length > 0 && (
        <div className="mb-5">
          <h2 className="text-sm font-semibold text-foreground-800 mb-2">Reported Findings ({findings.length})</h2>
          <div className="space-y-2">
            {findings.map((f) => (
              <div key={f.id} className="p-3 bg-background-50 border border-background-200 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                    f.severity === 'safety_critical' ? 'bg-red-100 text-red-700' : f.severity === 'urgent' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'
                  }`}>{f.severity}</span>
                  <span className="text-xs text-foreground-400">{f.status}</span>
                </div>
                <div className="text-sm font-medium text-foreground-800">{f.title}</div>
                <div className="text-sm text-foreground-600 mt-0.5">{f.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}