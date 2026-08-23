import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listReminderRulesExtended, createReminderRuleExtended, updateReminderRuleExtended, deleteReminderRule, listRuleSteps, createRuleStep, updateRuleStep, deleteRuleStep } from '@/lib/dataClientReminders';
import type { ReminderRuleExtended, ReminderRuleStep, DueItemType } from '@/types/reminders';
import { DUE_ITEM_TYPE_LABELS } from '@/types/reminders';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Toggle from '@/components/base/Toggle';
import Modal from '@/components/feature/Modal';

export default function ReminderRules() {
  const { user } = useAuth();
  const [rules, setRules] = useState<ReminderRuleExtended[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingRule, setEditingRule] = useState<ReminderRuleExtended | null>(null);
  const [showCreateRule, setShowCreateRule] = useState(false);
  const [showSteps, setShowSteps] = useState<ReminderRuleExtended | null>(null);
  const [editingStep, setEditingStep] = useState<ReminderRuleStep | null>(null);
  const [showAddStep, setShowAddStep] = useState(false);
  const [saving, setSaving] = useState(false);

  const [ruleForm, setRuleForm] = useState({ reminderType: 'mot' as DueItemType, name: '', enabled: true });
  const [stepForm, setStepForm] = useState({ stepName: '', daysOffset: -28, emailEnabled: true, smsEnabled: false, portalNotificationEnabled: false, stopOnResponse: false, maxAttempts: 1, active: true });

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() { setLoading(true); setError(null); try { setRules(await listReminderRulesExtended(garageId)); } catch (err: any) { setError(err.message); } finally { setLoading(false); } }

  async function handleSaveRule() {
    setSaving(true);
    try {
      if (editingRule) { await updateReminderRuleExtended(garageId, editingRule.id, ruleForm); }
      else { await createReminderRuleExtended(garageId, ruleForm); }
      setShowCreateRule(false); setEditingRule(null); await loadData();
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  async function handleToggleRule(rule: ReminderRuleExtended) {
    try { await updateReminderRuleExtended(garageId, rule.id, { enabled: !rule.enabled }); await loadData(); } catch (err: any) { setError(err.message); }
  }

  async function handleDeleteRule(ruleId: string) {
    if (!confirm('Delete this rule and all its steps?')) return;
    try { await deleteReminderRule(garageId, ruleId); await loadData(); } catch (err: any) { setError(err.message); }
  }

  function openEditRule(r: ReminderRuleExtended) { setEditingRule(r); setRuleForm({ reminderType: r.reminderType, name: r.name, enabled: r.enabled }); setShowCreateRule(false); }
  function openCreateRule() { setEditingRule(null); setRuleForm({ reminderType: 'mot', name: '', enabled: true }); setShowCreateRule(true); }

  async function handleSaveStep() {
    setSaving(true);
    try {
      const parentRuleId = editingStep ? editingStep.ruleId : showSteps!.id;
      if (editingStep) { await updateRuleStep(garageId, editingStep.id, stepForm); }
      else { await createRuleStep(garageId, { ruleId: parentRuleId, stepOrder: (showSteps?.steps?.length || 0), ...stepForm }); }
      setEditingStep(null); setShowAddStep(false);
      const refreshed = await listReminderRulesExtended(garageId);
      setShowSteps(refreshed.find(r => r.id === parentRuleId) || null);
      setRules(refreshed);
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  async function handleDeleteStep(stepId: string) {
    if (!confirm('Delete this step?')) return;
    try { await deleteRuleStep(garageId, stepId); const refreshed = await listReminderRulesExtended(garageId); setShowSteps(refreshed.find(r => r.id === showSteps?.id) || null); setRules(refreshed); } catch (err: any) { setError(err.message); }
  }

  function openEditStep(s: ReminderRuleStep) { setEditingStep(s); setStepForm({ stepName: s.stepName, daysOffset: s.daysOffset, emailEnabled: s.emailEnabled, smsEnabled: s.smsEnabled, portalNotificationEnabled: s.portalNotificationEnabled, stopOnResponse: s.stopOnResponse, maxAttempts: s.maxAttempts, active: s.active }); setShowAddStep(false); }

  if (loading) return (
    <div><h1 className="text-xl font-bold mb-6">Reminder Rules</h1><div className="p-12 text-center"><div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" /><p className="text-sm text-foreground-500">Loading...</p></div></div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Reminder Rules</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Configure multi-step reminder sequences for MOT, service, and other due items</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/reminders" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap"><i className="ri-arrow-left-line" aria-hidden="true"></i> Reminders</Link>
          <Button variant="primary" onClick={openCreateRule}><i className="ri-add-line mr-1" aria-hidden="true"></i> Add Rule</Button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"><p className="text-sm text-red-700 mb-2">{error}</p><Button variant="secondary" size="sm" onClick={loadData}>Retry</Button></div>}

      {rules.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <p className="text-sm text-foreground-500 mb-3">No reminder rules configured yet.</p>
          <Button variant="primary" onClick={openCreateRule}>Create First Rule</Button>
        </div>
      ) : (
        <div className="space-y-4">
          {rules.map(r => (
            <div key={r.id} className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
              <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-foreground-900">{r.name || DUE_ITEM_TYPE_LABELS[r.reminderType]}</p>
                    <span className="text-xs bg-secondary-100 text-secondary-700 px-2 py-0.5 rounded-full font-semibold">{DUE_ITEM_TYPE_LABELS[r.reminderType]}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${r.enabled ? 'bg-green-50 text-green-700' : 'bg-background-200 text-foreground-500'}`}>{r.enabled ? 'Active' : 'Disabled'}</span>
                  </div>
                  <p className="text-xs text-foreground-500">{(r.steps || []).length} step{(r.steps||[]).length !== 1 ? 's' : ''} configured</p>
                </div>
                <div className="flex items-center gap-2">
                  <Toggle checked={r.enabled} onChange={() => handleToggleRule(r)} />
                  <button onClick={() => setShowSteps(r)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-background-100 transition-colors" title="View steps"><i className="ri-list-check text-sm text-foreground-500"></i></button>
                  <button onClick={() => openEditRule(r)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-background-100 transition-colors" title="Edit"><i className="ri-pencil-line text-sm text-foreground-500"></i></button>
                  <button onClick={() => handleDeleteRule(r.id)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-red-50 transition-colors" title="Delete"><i className="ri-delete-bin-line text-sm text-red-500"></i></button>
                </div>
              </div>

              {/* Steps list (expandable) */}
              {showSteps?.id === r.id && (
                <div className="border-t border-background-200 bg-background-100/50 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-foreground-700 uppercase">Reminder Sequence</p>
                    <Button variant="secondary" size="sm" onClick={() => { setEditingStep(null); setStepForm({ stepName: '', daysOffset: -28, emailEnabled: true, smsEnabled: false, portalNotificationEnabled: false, stopOnResponse: false, maxAttempts: 1, active: true }); setShowAddStep(true); }}><i className="ri-add-line mr-1" aria-hidden="true"></i> Add Step</Button>
                  </div>
                  {(r.steps || []).length === 0 ? (
                    <p className="text-xs text-foreground-400 text-center py-4">No steps configured. Add at least one step to activate this rule.</p>
                  ) : (
                    <div className="space-y-2">
                      {r.steps!.map((s, i) => (
                        <div key={s.id} className="flex items-center gap-3 bg-background-50 border border-background-200 rounded-md px-4 py-3">
                          <span className="text-xs font-bold text-foreground-400 w-6">{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground-900">{s.stepName || `Step ${i + 1}`}</p>
                            <p className="text-xs text-foreground-500">
                              {s.daysOffset < 0 ? `${Math.abs(s.daysOffset)} days before` : s.daysOffset > 0 ? `${s.daysOffset} days after` : 'Due date'} ·
                              {s.emailEnabled ? ' Email' : ''}{s.smsEnabled ? ' SMS' : ''}{s.portalNotificationEnabled ? ' Portal' : ''}
                              {!s.emailEnabled && !s.smsEnabled && !s.portalNotificationEnabled ? ' No active channels' : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${s.active ? 'bg-green-50 text-green-700' : 'bg-background-200 text-foreground-500'}`}>{s.active ? 'Active' : 'Inactive'}</span>
                            <button onClick={() => openEditStep(s)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-background-100 transition-colors" title="Edit"><i className="ri-pencil-line text-sm text-foreground-500"></i></button>
                            <button onClick={() => handleDeleteStep(s.id)} className="w-8 h-8 flex items-center justify-center rounded hover:bg-red-50 transition-colors" title="Delete"><i className="ri-delete-bin-line text-sm text-red-500"></i></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Rule Modal */}
      {(showCreateRule || editingRule) && (
        <Modal title={editingRule ? 'Edit Rule' : 'New Reminder Rule'} onClose={() => { setShowCreateRule(false); setEditingRule(null); }}>
          <div className="space-y-4">
            <Select label="Reminder Type" value={ruleForm.reminderType} onChange={e => setRuleForm({...ruleForm, reminderType: e.target.value as DueItemType})}>
              {Object.entries(DUE_ITEM_TYPE_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Input label="Rule Name" value={ruleForm.name} onChange={e => setRuleForm({...ruleForm, name: e.target.value})} placeholder="e.g. MOT Reminder Sequence" required />
            <Toggle label="Enabled" checked={ruleForm.enabled} onChange={v => setRuleForm({...ruleForm, enabled: v})} />
            <p className="text-xs text-foreground-500">Steps can be added after creating the rule.</p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => { setShowCreateRule(false); setEditingRule(null); }}>Cancel</Button>
              <Button variant="primary" onClick={handleSaveRule} loading={saving}>{editingRule ? 'Update' : 'Create'}</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add/Edit Step Modal */}
      {(showAddStep || editingStep) && (
        <Modal title={editingStep ? 'Edit Step' : 'Add Reminder Step'} onClose={() => { setShowAddStep(false); setEditingStep(null); }}>
          <div className="space-y-4">
            <Input label="Step Name" value={stepForm.stepName} onChange={e => setStepForm({...stepForm, stepName: e.target.value})} placeholder="e.g. First Reminder" required />
            <Input label="Days Offset" type="number" value={String(stepForm.daysOffset)} onChange={e => setStepForm({...stepForm, daysOffset: parseInt(e.target.value) || 0})} />
            <p className="text-xs text-foreground-500">Negative = before due date. 0 = on due date. Positive = after due date.</p>
            <div className="space-y-2">
              <Toggle label="Email" checked={stepForm.emailEnabled} onChange={v => setStepForm({...stepForm, emailEnabled: v})} />
              <Toggle label="SMS" checked={stepForm.smsEnabled} onChange={v => setStepForm({...stepForm, smsEnabled: v})} />
              <Toggle label="Portal Notification" checked={stepForm.portalNotificationEnabled} onChange={v => setStepForm({...stepForm, portalNotificationEnabled: v})} />
            </div>
            <Toggle label="Stop on Customer Response" checked={stepForm.stopOnResponse} onChange={v => setStepForm({...stepForm, stopOnResponse: v})} />
            <Input label="Max Attempts" type="number" value={String(stepForm.maxAttempts)} onChange={e => setStepForm({...stepForm, maxAttempts: parseInt(e.target.value) || 1})} />
            <Toggle label="Active" checked={stepForm.active} onChange={v => setStepForm({...stepForm, active: v})} />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => { setShowAddStep(false); setEditingStep(null); }}>Cancel</Button>
              <Button variant="primary" onClick={handleSaveStep} loading={saving}>{editingStep ? 'Update' : 'Add Step'}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}