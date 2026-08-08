import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listCommunicationTemplates, saveCommunicationTemplate } from '@/lib/dataClient';
import { COMM_TEMPLATE_TYPE_LABELS, CHANNEL_LABELS } from '@/types';
import type { CommunicationTemplate, CommunicationTemplateType } from '@/types';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Textarea from '@/components/base/Textarea';
import Select from '@/components/base/Select';
import Modal from '@/components/feature/Modal';
import Toggle from '@/components/base/Toggle';

export default function CommunicationTemplates() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<CommunicationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<CommunicationTemplate | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ templateType: 'mot_reminder' as CommunicationTemplateType, channel: 'email' as 'email' | 'sms', name: '', subject: '', body: '' });
  const [saving, setSaving] = useState(false);

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const data = await listCommunicationTemplates(garageId);
      setTemplates(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function openEdit(t: CommunicationTemplate) {
    setEditing(t);
    setForm({ templateType: t.templateType, channel: t.channel, name: t.name, subject: t.subject || '', body: t.body });
    setShowCreate(false);
  }

  function openCreate() {
    setEditing(null);
    setForm({ templateType: 'mot_reminder', channel: 'email', name: '', subject: '', body: '' });
    setShowCreate(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveCommunicationTemplate(garageId, { templateId: editing?.id, ...form });
      setShowCreate(false);
      setEditing(null);
      await loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Communication Templates</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Email and SMS templates for customer communications</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/communications" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
            <i className="ri-arrow-left-line" aria-hidden="true"></i> Communications
          </Link>
          <Button variant="primary" onClick={openCreate}>
            <i className="ri-add-line mr-1" aria-hidden="true"></i> New Template
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-foreground-500">Loading templates...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <p className="text-sm text-red-700 mb-3">{error}</p>
          <Button variant="secondary" onClick={loadData}>Retry</Button>
        </div>
      ) : templates.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <p className="text-sm text-foreground-500 mb-3">No templates yet.</p>
          <Button variant="primary" onClick={openCreate}>Create First Template</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map(t => (
            <div key={t.id} className="bg-background-50 border border-background-200 rounded-lg p-5 hover:border-background-300 transition-colors cursor-pointer" onClick={() => openEdit(t)}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-foreground-900">{t.name}</p>
                  <p className="text-xs text-foreground-500 mt-0.5">
                    {COMM_TEMPLATE_TYPE_LABELS[t.templateType]} · {CHANNEL_LABELS[t.channel]}
                  </p>
                </div>
                <span className={`w-2 h-2 rounded-full mt-1.5 ${t.enabled ? 'bg-green-500' : 'bg-foreground-300'}`} title={t.enabled ? 'Enabled' : 'Disabled'} />
              </div>
              <p className="text-xs text-foreground-600 line-clamp-2">{t.subject || '(No subject)'}</p>
              {t.isSystemTemplate && (
                <span className="mt-2 inline-block text-[10px] font-semibold uppercase text-foreground-400 bg-background-100 px-2 py-0.5 rounded">System</span>
              )}
            </div>
          ))}
        </div>
      )}

      {(showCreate || editing) && (
        <Modal title={editing ? 'Edit Template' : 'New Template'} onClose={() => { setShowCreate(false); setEditing(null); }}>
          <div className="space-y-4">
            <Select label="Type" value={form.templateType} onChange={e => setForm({ ...form, templateType: e.target.value as CommunicationTemplateType })}>
              {Object.entries(COMM_TEMPLATE_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
            <Select label="Channel" value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value as 'email' | 'sms' })}>
              {Object.entries(CHANNEL_LABELS).map(([k, v]) => (<option key={k} value={k}>{v}</option>))}
            </Select>
            <Input label="Template Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            {form.channel === 'email' && (
              <Input label="Subject" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
            )}
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1">Body</label>
              <Textarea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} rows={8} placeholder="Write your template body. Use {{customerName}}, {{vehicleReg}}, {{dueDate}} placeholders." />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => { setShowCreate(false); setEditing(null); }}>Cancel</Button>
              <Button variant="primary" onClick={handleSave} loading={saving}>Save Template</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}