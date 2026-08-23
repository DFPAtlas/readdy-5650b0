import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getPortalData, getPortalMessages, sendPortalMessage } from '@/lib/dataClient';
import type { PortalMessage } from '@/types/portal';
import Button from '@/components/base/Button';

export default function PortalMessagesPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<PortalMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [garageId, setGarageId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [sending, setSending] = useState(false);
  const msgEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { loadData(); }, []);
  useEffect(() => { msgEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function loadData() {
    setLoading(true);
    try {
      const portalData = await getPortalData();
      const gid = portalData.garages?.[0]?.id || '';
      setGarageId(gid);
      const cids = (portalData.vehicles || []).map((v: any) => v.customer_id).filter(Boolean);
      const cid = cids[0] || '';
      setCustomerId(cid);

      if (gid && cid) {
        const msgs = await getPortalMessages(gid, cid);
        setMessages(msgs || []);
      }
    } catch { /* fail silently */ }
    finally { setLoading(false); }
  }

  async function handleSend() {
    if (!msgBody.trim() || !garageId || !customerId) return;
    setSending(true);
    try {
      await sendPortalMessage({ garageId, customerId, body: msgBody.trim(), senderType: 'customer' });
      setMsgBody('');
      await loadData();
    } catch { /* fail silently */ }
    finally { setSending(false); }
  }

  return (
    <div className="min-h-screen bg-background-50">
      <header className="h-14 flex items-center justify-between px-4 md:px-6 border-b border-background-200 bg-background-50">
        <Link to="/portal" className="text-base font-bold text-foreground-950 font-heading">My Garage</Link>
      </header>
      <main className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
        <Link to="/portal" className="inline-flex items-center gap-1.5 text-sm text-foreground-500 hover:text-foreground-800 mb-5">
          <i className="ri-arrow-left-s-line" aria-hidden="true"></i> Dashboard
        </Link>

        <h1 className="text-xl font-bold text-foreground-950 font-heading mb-1">Messages</h1>
        <p className="text-sm text-foreground-500 mb-6">Conversations with your garage about your vehicles and jobs.</p>

        {loading ? (
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mt-20" />
        ) : messages.length === 0 ? (
          <div className="bg-background-50 border border-background-200 rounded-lg p-10 text-center">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mx-auto mb-3">
              <i className="ri-message-2-line text-2xl" aria-hidden="true"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground-800 font-heading">No messages yet</h3>
            <p className="text-sm text-foreground-500 mt-1 max-w-sm mx-auto">Messages from your garage will appear here. Send a message below to get started.</p>
          </div>
        ) : (
          <div className="space-y-3 mb-4">
            {messages.map((m: PortalMessage) => (
              <div key={m.id} className={`flex ${m.senderType === 'customer' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-lg px-4 py-2.5 ${m.senderType === 'customer' ? 'bg-primary-500 text-white' : 'bg-background-100 text-foreground-800'}`}>
                  {m.senderType === 'garage_staff' && m.senderDisplayName && (
                    <p className="text-xs font-semibold text-foreground-500 mb-0.5">{m.senderDisplayName}</p>
                  )}
                  <p className="text-sm">{m.body}</p>
                  <p className="text-xs mt-1 opacity-60">{new Date(m.createdAt).toLocaleDateString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            ))}
            <div ref={msgEndRef} />
          </div>
        )}

        <div className="flex gap-2 mt-4">
          <input type="text" value={msgBody} onChange={e => setMsgBody(e.target.value)} placeholder="Type a message..." maxLength={2000}
            className="flex-1 px-3 py-2.5 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} />
          <Button variant="primary" onClick={handleSend} loading={sending} disabled={!msgBody.trim()}>Send</Button>
        </div>
        <p className="text-xs text-foreground-400 mt-2 text-center">Press Enter to send</p>
      </main>
    </div>
  );
}