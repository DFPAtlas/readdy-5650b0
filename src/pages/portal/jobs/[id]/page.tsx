import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getPortalJobTimeline, getPortalMessages, sendPortalMessage } from '@/lib/dataClient';
import type { PortalJobData, PortalMessage } from '@/types/portal';
import { CUSTOMER_SAFE_STATUS_LABELS, AWR_SAFETY_LABELS } from '@/types/portal';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

function formatMinorCurrency(minor: number): string { return `£${(minor / 100).toFixed(2)}`; }

export default function PortalJobPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<PortalJobData | null>(null);
  const [messages, setMessages] = useState<PortalMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [garageId, setGarageId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [sending, setSending] = useState(false);
  const msgEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gid = params.get('garageId') || '';
    const cid = params.get('customerId') || '';
    setGarageId(gid);
    setCustomerId(cid);
    if (gid && id) { loadJob(gid, id); loadMsgs(gid, cid, id); }
  }, [id]);

  async function loadJob(gid: string, jid: string) {
    setLoading(true);
    try {
      const result = await getPortalJobTimeline(gid, jid);
      setData(result);
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function loadMsgs(gid: string, cid: string, jid: string) {
    try {
      const result = await getPortalMessages(gid, cid, jid);
      setMessages(result || []);
    } catch { /* fail silently */ }
  }

  async function handleSend() {
    if (!msgBody.trim() || !garageId || !customerId) return;
    setSending(true);
    try {
      await sendPortalMessage({ garageId, customerId, jobId: id, body: msgBody.trim(), senderType: 'customer' });
      setMsgBody('');
      await loadMsgs(garageId, customerId, id!);
    } catch { /* fail silently */ }
    finally { setSending(false); }
  }

  if (loading) return <PortalShell title="Loading..."><div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mt-20" /></PortalShell>;
  if (error || !data) return <PortalShell title="Job not found"><div className="text-center py-20 px-4"><p className="text-red-600 text-sm">{error || 'Job not found'}</p><Button variant="secondary" className="mt-3" onClick={() => navigate('/portal')}>Back to Dashboard</Button></div></PortalShell>;

  const { job, vehicle, timeline, awrs } = data;
  const statusLabel = CUSTOMER_SAFE_STATUS_LABELS[job.status] || job.status;

  return (
    <PortalShell title={job.jobNumber}>
      <div className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
        <Link to="/portal" className="inline-flex items-center gap-1.5 text-sm text-foreground-500 hover:text-foreground-800 mb-4">
          <i className="ri-arrow-left-s-line" aria-hidden="true"></i> Dashboard
        </Link>

        {/* Job Header */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-foreground-400">{job.jobNumber}</span>
                <StatusBadge label={statusLabel} variant={job.status === 'completed' ? 'positive' : job.status === 'cancelled' ? 'negative' : job.status === 'ready' ? 'positive' : 'neutral'} />
              </div>
              <h1 className="text-xl font-bold text-foreground-950 font-heading">{job.title}</h1>
              {vehicle && <p className="text-sm text-foreground-600 mt-1">{vehicle.registration} — {vehicle.make} {vehicle.model}</p>}
            </div>
          </div>
          {job.issue && (
            <div className="mt-4 p-3 bg-background-100 rounded-md">
              <p className="text-xs font-semibold text-foreground-500 mb-1">Reported Issue</p>
              <p className="text-sm text-foreground-700">{job.issue}</p>
            </div>
          )}
        </div>

        {/* Timeline */}
        <section className="mb-8">
          <h2 className="text-base font-bold text-foreground-900 font-heading mb-3">Progress</h2>
          {timeline.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-6 text-center">
              <p className="text-sm text-foreground-500">No updates yet. Check back soon.</p>
            </div>
          ) : (
            <div className="relative pl-6 space-y-0">
              <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-background-200" aria-hidden="true"></div>
              {timeline.map((entry: any) => (
                <div key={entry.id} className="relative pb-5">
                  <div className={`absolute -left-[21px] top-1.5 w-3.5 h-3.5 rounded-full border-2 ${entry.priority === 'action_required' ? 'bg-accent-500 border-accent-500' : entry.priority === 'milestone' ? 'bg-primary-500 border-primary-500' : 'bg-background-50 border-background-300'}`} aria-hidden="true"></div>
                  <p className={`text-sm font-semibold ${entry.priority === 'action_required' ? 'text-accent-700' : 'text-foreground-900'}`}>{entry.title || entry.label}</p>
                  {entry.description && <p className="text-xs text-foreground-500 mt-0.5">{entry.description}</p>}
                  <p className="text-xs text-foreground-400 mt-1">{new Date(entry.timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Additional Work Requests */}
        {awrs.length > 0 && (
          <section className="mb-8">
            <h2 className="text-base font-bold text-foreground-900 font-heading mb-3">Additional Work</h2>
            <div className="space-y-2">
              {awrs.map((awr: any) => (
                <div key={awr.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground-900">{awr.title}</h3>
                      {awr.safetyUrgency && <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mt-1 ${awr.safetyUrgency === 'critical' ? 'bg-red-50 text-red-700' : awr.safetyUrgency === 'high' ? 'bg-accent-50 text-accent-700' : 'bg-background-100 text-foreground-600'}`}>{AWR_SAFETY_LABELS[awr.safetyUrgency] || awr.safetyUrgency}</span>}
                      <p className="text-xs text-foreground-500 mt-1">{awr.description}</p>
                      {awr.reason && <p className="text-xs text-foreground-400 mt-0.5">Reason: {awr.reason}</p>}
                    </div>
                    <div className="text-right whitespace-nowrap">
                      <p className="text-sm font-bold text-foreground-950">{formatMinorCurrency(awr.extraCostMinor)}</p>
                      <StatusBadge label={awr.status} variant={awr.status === 'approved' ? 'positive' : awr.status === 'declined' ? 'negative' : 'neutral'} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Messages */}
        <section>
          <h2 className="text-base font-bold text-foreground-900 font-heading mb-3">Messages</h2>
          {messages.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-6 text-center">
              <p className="text-sm text-foreground-500">No messages yet. Ask the garage a question below.</p>
            </div>
          ) : (
            <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
              {messages.map((m: PortalMessage) => (
                <div key={m.id} className={`flex ${m.senderType === 'customer' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-lg px-4 py-2.5 ${m.senderType === 'customer' ? 'bg-primary-500 text-white' : 'bg-background-100 text-foreground-800'}`}>
                    {m.senderType === 'garage_staff' && m.senderDisplayName && (
                      <p className="text-xs font-semibold text-foreground-500 mb-0.5">{m.senderDisplayName}</p>
                    )}
                    <p className="text-sm">{m.body}</p>
                    <p className="text-xs mt-1 text-foreground-400">{new Date(m.createdAt).toLocaleDateString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))}
              <div ref={msgEndRef} />
            </div>
          )}
          <div className="flex gap-2">
            <input type="text" value={msgBody} onChange={e => setMsgBody(e.target.value)} placeholder="Ask the garage a question..." maxLength={2000}
              className="flex-1 px-3 py-2.5 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} />
            <Button variant="primary" onClick={handleSend} loading={sending} disabled={!msgBody.trim()}>Send</Button>
          </div>
        </section>
      </div>
    </PortalShell>
  );
}

function PortalShell({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="min-h-screen bg-background-50">
      <header className="h-14 flex items-center justify-between px-4 md:px-6 border-b border-background-200 bg-background-50">
        <Link to="/portal" className="text-base font-bold text-foreground-950 font-heading">{title || 'My Garage'}</Link>
      </header>
      <main>{children}</main>
    </div>
  );
}