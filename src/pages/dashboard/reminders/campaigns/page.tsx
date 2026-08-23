import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listReminderCampaigns, createReminderCampaign, getCampaignDetail, approveReminderCampaign, queueReminderCampaign, cancelReminderCampaign } from '@/lib/dataClientReminders';
import type { ReminderCampaign, CampaignDetail, DueItemType, CampaignStatus } from '@/types/reminders';
import { DUE_ITEM_TYPE_LABELS, CAMPAIGN_STATUS_LABELS } from '@/types/reminders';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Modal from '@/components/feature/Modal';
import StatusBadge from '@/components/feature/StatusBadge';

export default function ReminderCampaigns() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<ReminderCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<CampaignDetail | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ campaignName: '', reminderType: 'mot' as DueItemType, channel: 'email', dateRangeStart: '', dateRangeEnd: '' });

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() { setLoading(true); setError(null); try { setCampaigns(await listReminderCampaigns(garageId)); } catch (err: any) { setError(err.message); } finally { setLoading(false); } }

  async function handleCreate() {
    setSaving(true);
    try {
      await createReminderCampaign(garageId, form);
      setShowCreate(false); setForm({ campaignName: '', reminderType: 'mot', channel: 'email', dateRangeStart: '', dateRangeEnd: '' });
      await loadData();
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  async function handleViewDetail(campaignId: string) {
    try { setSelected(await getCampaignDetail(garageId, campaignId)); } catch (err: any) { setError(err.message); }
  }

  async function handleApprove(campaignId: string) {
    try { await approveReminderCampaign(garageId, campaignId); await loadData(); } catch (err: any) { setError(err.message); }
  }

  async function handleQueue(campaignId: string) {
    if (!confirm('Queue this campaign for delivery? This will prepare messages for all eligible recipients.')) return;
    try { await queueReminderCampaign(garageId, campaignId); await loadData(); } catch (err: any) { setError(err.message); }
  }

  async function handleCancel(campaignId: string) {
    if (!confirm('Cancel this campaign?')) return;
    try { await cancelReminderCampaign(garageId, campaignId); await loadData(); } catch (err: any) { setError(err.message); }
  }

  const statusVariant = (s: string) => {
    if (['in_progress','queuing'].includes(s)) return 'warning';
    if (['completed'].includes(s)) return 'positive';
    if (['cancelled'].includes(s)) return 'negative';
    return 'neutral';
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Campaigns</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Create and manage bulk reminder campaigns</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/reminders" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap"><i className="ri-arrow-left-line" aria-hidden="true"></i> Reminders</Link>
          <Button variant="primary" onClick={() => setShowCreate(true)}><i className="ri-megaphone-line mr-1" aria-hidden="true"></i> New Campaign</Button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center"><div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" /><p className="text-sm text-foreground-500">Loading campaigns...</p></div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center"><p className="text-sm text-red-700 mb-3">{error}</p><Button variant="secondary" onClick={loadData}>Retry</Button></div>
      ) : (
        <>
          {campaigns.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
              <p className="text-sm text-foreground-500 mb-3">No campaigns created yet.</p>
              <Button variant="primary" onClick={() => setShowCreate(true)}>Create First Campaign</Button>
            </div>
          ) : (
            <div className="space-y-2">
              {campaigns.map(c => (
                <div key={c.id} className="bg-background-50 border border-background-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-foreground-900">{c.campaignName}</p>
                      <span className="text-xs bg-secondary-100 text-secondary-700 px-2 py-0.5 rounded-full font-semibold">{DUE_ITEM_TYPE_LABELS[c.reminderType]}</span>
                      <StatusBadge label={CAMPAIGN_STATUS_LABELS[c.status as CampaignStatus] || c.status} variant={statusVariant(c.status)} />
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      <span className="text-xs text-foreground-500">{c.channel}</span>
                      {c.totalEligible > 0 && <span className="text-xs text-foreground-500">{c.totalEligible} eligible</span>}
                      {c.totalQueued > 0 && <span className="text-xs text-foreground-500">{c.totalQueued} queued</span>}
                      {c.totalSent > 0 && <span className="text-xs text-green-700">{c.totalSent} sent</span>}
                      {c.totalFailed > 0 && <span className="text-xs text-red-600">{c.totalFailed} failed</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {c.status === 'draft' && <Button variant="secondary" size="sm" onClick={() => handleViewDetail(c.id)}>Review</Button>}
                    {c.status === 'review' && <Button variant="primary" size="sm" onClick={() => handleApprove(c.id)}>Approve</Button>}
                    {c.status === 'approved' && <Button variant="primary" size="sm" onClick={() => handleQueue(c.id)}>Queue</Button>}
                    {['draft','review','approved'].includes(c.status) && <Button variant="secondary" size="sm" onClick={() => handleCancel(c.id)}>Cancel</Button>}
                    <button onClick={() => handleViewDetail(c.id)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-background-100 transition-colors" title="View"><i className="ri-eye-line text-sm text-foreground-500"></i></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Campaign Detail */}
          {selected && (
            <Modal title={selected.campaignName} onClose={() => setSelected(null)}>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-xs text-foreground-500">Status</p><p className="text-sm font-semibold">{CAMPAIGN_STATUS_LABELS[selected.status as CampaignStatus]}</p></div>
                  <div><p className="text-xs text-foreground-500">Type</p><p className="text-sm font-semibold">{DUE_ITEM_TYPE_LABELS[selected.reminderType]}</p></div>
                  <div><p className="text-xs text-foreground-500">Channel</p><p className="text-sm font-semibold">{selected.channel}</p></div>
                  <div><p className="text-xs text-foreground-500">Date Range</p><p className="text-sm font-semibold">{selected.dateRangeStart || '—'} to {selected.dateRangeEnd || '—'}</p></div>
                  <div><p className="text-xs text-foreground-500">Eligible</p><p className="text-sm font-semibold">{selected.totalEligible}</p></div>
                  <div><p className="text-xs text-foreground-500">Queued</p><p className="text-sm font-semibold">{selected.totalQueued}</p></div>
                  <div><p className="text-xs text-foreground-500">Sent</p><p className="text-sm font-semibold text-green-700">{selected.totalSent}</p></div>
                  <div><p className="text-xs text-foreground-500">Failed</p><p className="text-sm font-semibold text-red-600">{selected.totalFailed}</p></div>
                </div>

                {selected.recipients && selected.recipients.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-foreground-700 uppercase mb-2">Recipients ({selected.recipients.length})</p>
                    <div className="max-h-48 overflow-y-auto space-y-1">
                      {selected.recipients.map((r, i) => (
                        <div key={r.id || i} className="flex items-center justify-between text-xs bg-background-100 rounded px-3 py-2">
                          <span className="text-foreground-700">{r.recipientEmail || r.recipientPhone || '—'}</span>
                          <span className={`px-1.5 py-0.5 rounded-full font-semibold ${r.status==='pending'?'bg-amber-50 text-amber-700':r.status==='sent'?'bg-green-50 text-green-700':r.status==='failed'?'bg-red-50 text-red-700':'bg-background-200 text-foreground-500'}`}>{r.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Modal>
          )}
        </>
      )}

      {/* Create Campaign Modal */}
      {showCreate && (
        <Modal title="New Campaign" onClose={() => setShowCreate(false)}>
          <div className="space-y-4">
            <Input label="Campaign Name" value={form.campaignName} onChange={e => setForm({...form, campaignName: e.target.value})} required />
            <Select label="Reminder Type" value={form.reminderType} onChange={e => setForm({...form, reminderType: e.target.value as DueItemType})}>
              {Object.entries(DUE_ITEM_TYPE_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Select label="Channel" value={form.channel} onChange={e => setForm({...form, channel: e.target.value})}>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input label="From Date" type="date" value={form.dateRangeStart} onChange={e => setForm({...form, dateRangeStart: e.target.value})} />
              <Input label="To Date" type="date" value={form.dateRangeEnd} onChange={e => setForm({...form, dateRangeEnd: e.target.value})} />
            </div>
            <p className="text-xs text-foreground-500">The campaign will only include pending due items within this date range.</p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleCreate} loading={saving}>Create Campaign</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}