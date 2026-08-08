import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listReminderRules, updateReminderRule, createReminderRule } from '@/lib/dataClient';
import { REMINDER_TYPE_LABELS } from '@/types';
import type { ReminderRule, ReminderType } from '@/types';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Toggle from '@/components/base/Toggle';
import Modal from '@/components/feature/Modal';
import StatusBadge from '@/components/feature/StatusBadge';

export default function ReminderSettings() {
  const { user } = useAuth();
  const [rules, setRules] = useState<ReminderRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<ReminderRule | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ reminderType: 'mot' as ReminderType, name: '', triggerOffsetDays: 30, channel: 'email', enabled: true, pauseWhenBooked: true, maxAttempts: 3, sendWindowStart: '08:00', sendWindowEnd: '18:00' });
  const [saving, setSaving] = useState(false);

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const data = await listReminderRules(garageId);
      setRules(data);
    } catch (err: any) {
      setError(err.message);
    } finally { setLoading(false); }
  }

  function openEdit(r: ReminderRule) {
    setEditing(r);
    setForm({ reminderType: r.reminderType, name: r.name, triggerOffsetDays: r.triggerOffsetDays, channel: r.channel, enabled: r.enabled, pauseWhenBooked: r.pauseWhenBooked, maxAttempts: r.maxAttempts, sendWindowStart: r.sendWindowStart || '08:00', sendWindowEnd: r.sendWindowEnd || '18:00' });
    setShowCreate(false);
  }

  function openCreate() {
    setEditing(null);
    setForm({ reminderType: 'mot', name: '', triggerOffsetDays: 30, channel: 'email', enabled: true, pauseWhenBooked: true, maxAttempts: 3, sendWindowStart: '08:00', sendWindowEnd: '18:00' });
    setShowCreate(true);
  }

  async function handleToggle(rule: ReminderRule) {
    try {
      await updateReminderRule(garageId, rule.id, { enabled: !rule.enabled });
      await loadData();
    } catch (err: any) { setError(err.message); }
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (editing) {
        await updateReminderRule(garageId, editing.id, form);
      } else {
        await createReminderRule(garageId, form);
      }
      setShowCreate(false);
      setEditing(null);
      await loadData();
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Reminder Settings</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Configure reminder rules for MOT, service and other customer communications</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/reminders" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
            <i className="ri-arrow-left-line" aria-hidden="true"></i> Reminders
          </Link>
          <Button variant="primary" onClick={openCreate}><i className="ri-add-line mr-1" aria-hidden="true"></i> Add Rule</Button>
        </div>
      </div>

      {loading ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading rules...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <Button variant="secondary" onClick={loadData}>Retry</Button>
        </div>
      ) : rules.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <p className="text-sm text-foreground-500 mb-3">No reminder rules configured yet.</p>
          <Button variant="primary" onClick={openCreate}>Create First Rule</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {rules.map(r => (
            <div key={r.id} className="bg-background-50 border border-background-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-semibold text-foreground-900">{r.name || REMINDER_TYPE_LABELS[r.reminderType]}</p>
                  <span className="text-xs text-foreground-500">{REMINDER_TYPE_LABELS[r.reminderType]}</span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <span className="text-xs text-foreground-500">{r.triggerOffsetDays} days before</span>
                  <span className="text-xs text-foreground-500">{r.channel}</span>
                  <span className="text-xs text-foreground-500">Max {r.maxAttempts} attempts</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Toggle checked={r.enabled} onChange={() => handleToggle(r)} />
                <button onClick={() => openEdit(r)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-background-100 transition-colors">
                  <i className="ri-pencil-line text-sm text-foreground-500"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showCreate || editing) && (
        <Modal title={editing ? 'Edit Rule' : 'New Reminder Rule'} onClose={() => { setShowCreate(false); setEditing(null); }}>
          <div className="space-y-4">
            <Select label="Reminder Type" value={form.reminderType} onChange={e => setForm({ ...form, reminderType: e.target.value as ReminderType })}>
              {Object.entries(REMINDER_TYPE_LABELS).map(([k, v]) => (<option key={k} value={k}>{v}</option>))}
            </Select>
            <Input label="Rule Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <Input label="Days Before Due Date" type="number" value={String(form.triggerOffsetDays)} onChange={e => setForm({ ...form, triggerOffsetDays: parseInt(e.target.value) || 0 })} />
            <Select label="Channel" value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })}>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Send Window Start" type="time" value={form.sendWindowStart} onChange={e => setForm({ ...form, sendWindowStart: e.target.value })} />
              <Input label="Send Window End" type="time" value={form.sendWindowEnd} onChange={e => setForm({ ...form, sendWindowEnd: e.target.value })} />
            </div>
            <Input label="Max Attempts" type="number" value={String(form.maxAttempts)} onChange={e => setForm({ ...form, maxAttempts: parseInt(e.target.value) || 1 })} />
            <Toggle label="Pause When Already Booked" checked={form.pauseWhenBooked} onChange={v => setForm({ ...form, pauseWhenBooked: v })} />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => { setShowCreate(false); setEditing(null); }}>Cancel</Button>
              <Button variant="primary" onClick={handleSave} loading={saving}>Save Rule</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}