import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listReminderTemplates, createReminderTemplate, updateReminderTemplate } from '@/lib/dataClientReminders';
import { listCommunicationTemplates } from '@/lib/dataClient';
import type { CommunicationChannel, CommunicationTemplate, CommunicationTemplateType } from '@/types';
import { COMM_TEMPLATE_TYPE_LABELS, COMM_TEMPLATE_TYPES, CHANNEL_LABELS } from '@/types';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import Toggle from '@/components/base/Toggle';
import Modal from '@/components/feature/Modal';

export default function ReminderTemplates() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<CommunicationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<CommunicationTemplate | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterType, setFilterType] = useState<string>('');

  const [form, setForm] = useState({ templateType: 'mot_reminder' as CommunicationTemplateType, channel: 'email' as CommunicationChannel, name: '', subject: '', body: '', enabled: true });

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() { setLoading(true); setError(null); try { setTemplates(await listCommunicationTemplates(garageId)); } catch (err: any) { setError(err.message); } finally { setLoading(false); } }

  function openEdit(t: CommunicationTemplate) { setEditing(t); setForm({ templateType: t.templateType, channel: t.channel, name: t.name, subject: t.subject || '', body: t.body, enabled: t.enabled }); setShowCreate(false); }
  function openCreate() { setEditing(null); setForm({ templateType: 'mot_reminder', channel: 'email', name: '', subject: '', body: '', enabled: true }); setShowCreate(true); }

  async function handleSave() {
    setSaving(true);
    try {
      if (editing) { await updateReminderTemplate(garageId, editing.id, form); }
      else { await createReminderTemplate(garageId, form); }
      setShowCreate(false); setEditing(null); await loadData();
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  async function handleToggle(t: CommunicationTemplate) {
    try { await updateReminderTemplate(garageId, t.id, { enabled: !t.enabled }); await loadData(); } catch (err: any) { setError(err.message); }
  }

  const filtered = filterType ? templates.filter(t => t.templateType === filterType) : templates;

  // Group by template type
  const reminderTypes = COMM_TEMPLATE_TYPES.filter(t => t.includes('remind') || t.includes('service') || t.includes('booking') || t.includes('mot') || t.includes('quote') || t.includes('invoice') || t.includes('post') || t.includes('vehicle') || t.includes('portal'));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Message Templates</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Email and SMS templates for reminders, bookings, and customer communications</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/reminders" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap"><i className="ri-arrow-left-line" aria-hidden="true"></i> Reminders</Link>
          <Button variant="primary" onClick={openCreate}><i className="ri-add-line mr-1" aria-hidden="true"></i> Add Template</Button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center"><div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" /><p className="text-sm text-foreground-500">Loading templates...</p></div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center"><p className="text-sm text-red-700 mb-3">{error}</p><Button variant="secondary" onClick={loadData}>Retry</Button></div>
      ) : (
        <>
          {/* Filter */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <button onClick={() => setFilterType('')} className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${!filterType?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>All</button>
            {reminderTypes.map(t => (
              <button key={t} onClick={() => setFilterType(t)} className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${filterType===t?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>{COMM_TEMPLATE_TYPE_LABELS[t]}</button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center"><p className="text-sm text-foreground-500">No templates found.</p></div>
          ) : (
            <div className="space-y-2">
              {filtered.map(t => (
                <div key={t.id} className="bg-background-50 border border-background-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-foreground-900">{t.name}</p>
                      <span className="text-xs bg-secondary-100 text-secondary-700 px-2 py-0.5 rounded-full font-semibold">{COMM_TEMPLATE_TYPE_LABELS[t.templateType]}</span>
                      <span className="text-xs bg-background-200 text-foreground-600 px-2 py-0.5 rounded-full font-semibold">{CHANNEL_LABELS[t.channel]}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${t.enabled?'bg-green-50 text-green-700':'bg-background-200 text-foreground-500'}`}>{t.enabled ? 'Active' : 'Disabled'}</span>
                    </div>
                    {t.subject && <p className="text-xs text-foreground-500 truncate">Subject: {t.subject}</p>}
                    <p className="text-xs text-foreground-400 mt-0.5"><span dangerouslySetInnerHTML={{__html: t.body.substring(0, 100)}} />{t.body.length > 100 ? '...' : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Toggle checked={t.enabled} onChange={() => handleToggle(t)} />
                    <button onClick={() => openEdit(t)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-background-100 transition-colors"><i className="ri-pencil-line text-sm text-foreground-500"></i></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {(showCreate || editing) && (
        <Modal title={editing ? 'Edit Template' : 'New Message Template'} onClose={() => { setShowCreate(false); setEditing(null); }}>
          <div className="space-y-4">
            <Input label="Template Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            <Select label="Type" value={form.templateType} onChange={e => setForm({...form, templateType: e.target.value as CommunicationTemplateType})}>
              {reminderTypes.map(t => <option key={t} value={t}>{COMM_TEMPLATE_TYPE_LABELS[t]}</option>)}
            </Select>
            <Select label="Channel" value={form.channel} onChange={e => setForm({...form, channel: e.target.value as 'email'|'sms'})}>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
            </Select>
            {form.channel === 'email' && <Input label="Subject" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} />}
            <Textarea label="Body (HTML for email, plain text for SMS)" value={form.body} onChange={e => setForm({...form, body: e.target.value})} rows={8} />
            <p className="text-xs text-foreground-500">Variables: &#123;&#123;customer_first_name&#125;&#125;, &#123;&#123;vehicle_registration&#125;&#125;, &#123;&#123;vehicle_make&#125;&#125;, &#123;&#123;vehicle_model&#125;&#125;, &#123;&#123;due_type&#125;&#125;, &#123;&#123;due_date&#125;&#125;, &#123;&#123;garage_name&#125;&#125;, &#123;&#123;branch_name&#125;&#125;, &#123;&#123;garage_phone&#125;&#125;, &#123;&#123;booking_link&#125;&#125;, &#123;&#123;preferences_link&#125;&#125;</p>
            <Toggle label="Enabled" checked={form.enabled} onChange={v => setForm({...form, enabled: v})} />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => { setShowCreate(false); setEditing(null); }}>Cancel</Button>
              <Button variant="primary" onClick={handleSave} loading={saving}>{editing ? 'Update' : 'Create'}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}