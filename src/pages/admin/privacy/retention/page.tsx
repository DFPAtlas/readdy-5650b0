import { useState, useEffect, useCallback } from 'react';
import {
  listRetentionRules, upsertRetentionRule, updateRetentionRuleStatus,
  listRetentionHolds, createRetentionHold, releaseRetentionHold,
  previewRetention, approveRetentionRun, listRetentionRuns,
} from '@/lib/dataClientPrivacy';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';
import Textarea from '@/components/base/Textarea';
import { PrivacyBanner, PageHeader, StatusBadge, EmptyRow } from '@/pages/admin/privacy/components/privacyUi';
import { formatPrivacyDate, RETENTION_RULE_STATUS_LABELS } from '@/types/privacy';
import type { RetentionRule, RetentionHold, RetentionRun } from '@/types/privacy';

type Tab = 'rules' | 'holds' | 'runs';

const RETENTION_UNITS = [
  { value: 'days', label: 'Days' }, { value: 'weeks', label: 'Weeks' },
  { value: 'months', label: 'Months' }, { value: 'years', label: 'Years' },
];

const CATEGORY_OPTIONS = [
  { value: 'Customer profiles', label: 'Customer profiles' }, { value: 'Vehicle records', label: 'Vehicle records' },
  { value: 'Completed jobs', label: 'Completed jobs' }, { value: 'Estimates', label: 'Estimates' },
  { value: 'Invoices and payments', label: 'Invoices and payments' }, { value: 'Communications', label: 'Communications' },
  { value: 'Call recordings', label: 'Call recordings' }, { value: 'Inspection media', label: 'Inspection media' },
  { value: 'Portal accounts', label: 'Portal accounts' }, { value: 'Staff accounts', label: 'Staff accounts' },
  { value: 'Identity verification evidence', label: 'Identity verification evidence' },
  { value: 'Data-rights exports', label: 'Data-rights exports' }, { value: 'Security logs', label: 'Security logs' },
];

const TABLE_TARGET_OPTIONS = [
  { value: 'privacy_exports', label: 'Privacy exports' }, { value: 'identity_evidence', label: 'Identity evidence' },
  { value: 'communication_queue', label: 'Communication queue' }, { value: 'call_sessions', label: 'Call sessions' },
  { value: 'customers', label: 'Customer profiles (manual review)' }, { value: 'jobs', label: 'Jobs (manual review)' },
];

export default function PrivacyRetentionPage() {
  const { addToast } = useToast();
  const [tab, setTab] = useState<Tab>('rules');
  const [rules, setRules] = useState<RetentionRule[]>([]);
  const [holds, setHolds] = useState<RetentionHold[]>([]);
  const [runs, setRuns] = useState<RetentionRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [r, h, rn] = await Promise.all([listRetentionRules(), listRetentionHolds(), listRetentionRuns()]);
      setRules(r); setHolds(h); setRuns(rn);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleActivate(rule: RetentionRule) {
    try {
      await updateRetentionRuleStatus(rule.id, 'active');
      addToast('success', `Activated "${rule.category}"`);
      load();
    } catch (e: any) { addToast('error', e.message); }
  }

  async function handlePause(rule: RetentionRule) {
    try { await updateRetentionRuleStatus(rule.id, 'paused'); addToast('success', 'Rule paused'); load(); } catch (e: any) { addToast('error', e.message); }
  }

  async function handlePreview(rule: RetentionRule) {
    try {
      const p = await previewRetention(rule.id);
      setPreview({ ...p, rule });
      addToast('success', `Dry-run complete: ${p.runId ? 'ready for approval' : ''}`);
    } catch (e: any) { addToast('error', e.message); }
  }

  async function handleApprove(runId: string) {
    try {
      const r = await approveRetentionRun(runId);
      addToast('success', `Retention run ${r.status}`);
      setPreview(null);
      load();
    } catch (e: any) { addToast('error', e.message); }
  }

  return (
    <div>
      <PrivacyBanner />
      <PageHeader title="Retention schedule" description="Configurable retention rules, legal holds and safe execution runs" />

      {error && <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>}

      <div className="flex gap-1 mb-6 bg-background-100 rounded-full p-1 w-fit">
        {(['rules', 'holds', 'runs'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap cursor-pointer transition-colors ${tab === t ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}>
            {t === 'rules' ? 'Retention rules' : t === 'holds' ? 'Holds' : 'Runs'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-10 text-center text-foreground-500"><i className="ri-loader-4-line animate-spin mr-2"></i>Loading...</div>
      ) : (
        <>
          {tab === 'rules' && (
            <div>
              <div className="bg-secondary-50 border border-secondary-200/60 rounded-lg px-4 py-3 mb-4">
                <p className="text-xs text-secondary-900">
                  <i className="ri-information-line mr-1"></i>
                  Automated deletion stays <strong>off</strong> until you review and activate a rule. Suggested periods below are placeholders only —
                  the UK GDPR does not define one universal retention period. You must record a purpose and justification.
                </p>
              </div>
              {rules.length === 0 ? (
                <div className="bg-background-50 border border-background-200/70 rounded-xl">
                  <EmptyRow message="No retention rules yet. Add a rule below." />
                  <RuleForm onSaved={load} />
                </div>
              ) : (
                <div className="space-y-3">
                  {rules.map((r) => (
                    <div key={r.id} className="bg-background-50 border border-background-200/70 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-foreground-900">{r.category}</span>
                            <StatusBadge value={r.status} label={RETENTION_RULE_STATUS_LABELS[r.status]} />
                          </div>
                          <p className="text-xs text-foreground-500 mt-1">
                            {r.retentionDays ? `${r.retentionDays} ${r.retentionUnit}` : 'No period set'} · review {formatPrivacyDate(r.reviewDate)}
                          </p>
                          {r.justification && <p className="text-xs text-foreground-600 mt-1">{r.justification}</p>}
                          {r.tablesAffected?.length ? <p className="text-xs text-foreground-500 mt-1">Affects: {(r.tablesAffected ?? []).join(', ')}</p> : null}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {r.status !== 'active' && <Button size="sm" variant="secondary" onClick={() => handleActivate(r)}>Activate</Button>}
                          {r.status === 'active' && <Button size="sm" variant="outline" onClick={() => handlePause(r)}>Pause</Button>}
                          <Button size="sm" variant="outline" onClick={() => handlePreview(r)}>Dry run</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <RuleForm onSaved={load} />
                </div>
              )}
            </div>
          )}

          {tab === 'holds' && (
            <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-background-200/70"><h2 className="text-sm font-semibold text-foreground-900">Legal / operational holds</h2></div>
              {holds.length === 0 ? (
                <EmptyRow message="No active holds" />
              ) : (
                <ul className="divide-y divide-background-100">
                  {holds.map((h) => (
                    <li key={h.id} className="px-4 py-3 flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-foreground-900">{h.recordType} {h.recordReference ? `· ${h.recordReference}` : ''}</div>
                        <div className="text-xs text-foreground-500 mt-0.5">{h.reasonCategory ? `${h.reasonCategory} — ` : ''}{h.reason}</div>
                      </div>
                      {!h.releasedDate && (
                        <button onClick={() => releaseRetentionHold(h.id).then(() => { addToast('success', 'Hold released'); load(); }).catch((e: any) => addToast('error', e.message))} className="text-xs text-foreground-500 hover:text-foreground-700 cursor-pointer whitespace-nowrap">Release</button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'runs' && (
            <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-background-200/70"><h2 className="text-sm font-semibold text-foreground-900">Retention runs</h2></div>
              {runs.length === 0 ? (
                <EmptyRow message="No retention runs yet" />
              ) : (
                <ul className="divide-y divide-background-100">
                  {runs.map((rn) => (
                    <li key={rn.id} className="px-4 py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium text-foreground-900">{rn.category ?? 'Retention run'} · {rn.mode === 'dry_run' ? 'Dry run' : 'Execution'}</div>
                        <div className="text-xs text-foreground-500 mt-0.5">{rn.eligibleCount} eligible · {formatPrivacyDate(rn.createdAt)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge value={rn.status} />
                        {rn.status === 'pending' && rn.mode === 'dry_run' && (
                          <Button size="sm" variant="danger" onClick={() => handleApprove(rn.id)}>Approve execution</Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}

      {preview && (
        <div className="mt-6 bg-background-50 border border-background-200/70 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground-900 mb-2">Dry-run preview — {preview.rule?.category}</h2>
          <p className="text-xs text-foreground-500 mb-3">Cutoff date {formatPrivacyDate(preview.cutoff)} · {preview.holdsCount} active hold(s)</p>
          <div className="space-y-2 mb-4">
            {Object.entries(preview.perTable ?? {}).map(([t, info]: [string, any]) => (
              <div key={t} className="flex items-center justify-between text-sm border-b border-background-100 pb-2">
                <span className="text-foreground-700">{t}</span>
                <span className="text-foreground-500 text-xs">
                  {info.executable ? `${info.eligible} eligible` : info.note}
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="danger" onClick={() => handleApprove(preview.runId)}>Approve destructive execution</Button>
            <Button size="sm" variant="outline" onClick={() => setPreview(null)}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function RuleForm({ onSaved }: { onSaved: () => void }) {
  const { addToast } = useToast();
  const [form, setForm] = useState({ category: 'Customer profiles', retentionDays: '84', retentionUnit: 'months', purpose: '', justification: '', tablesAffected: [] as string[] });
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!form.justification) { addToast('error', 'A purpose and justification is required'); return; }
    setSaving(true);
    try {
      await upsertRetentionRule({
        category: form.category, retentionDays: form.retentionDays ? Number(form.retentionDays) : null,
        retentionUnit: form.retentionUnit, purpose: form.purpose, justification: form.justification,
        tablesAffected: form.tablesAffected.length ? form.tablesAffected : null,
      });
      addToast('success', 'Retention rule saved as draft');
      setForm({ category: 'Customer profiles', retentionDays: '84', retentionUnit: 'months', purpose: '', justification: '', tablesAffected: [] });
      onSaved();
    } catch (e: any) { addToast('error', e.message); } finally { setSaving(false); }
  }

  function toggleTable(v: string) {
    setForm((f) => ({ ...f, tablesAffected: f.tablesAffected.includes(v) ? f.tablesAffected.filter((x) => x !== v) : [...f.tablesAffected, v] }));
  }

  return (
    <div className="bg-background-50 border border-background-200/70 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-foreground-900 mb-3">Add retention rule</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Select label="Category" options={CATEGORY_OPTIONS} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <Input label="Retention period" type="number" value={form.retentionDays} onChange={(e) => setForm({ ...form, retentionDays: e.target.value })} />
        <Select label="Unit" options={RETENTION_UNITS} value={form.retentionUnit} onChange={(e) => setForm({ ...form, retentionUnit: e.target.value })} />
        <div className="md:col-span-3"><Textarea label="Purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} /></div>
        <div className="md:col-span-3"><Textarea label="Justification (required)" value={form.justification} onChange={(e) => setForm({ ...form, justification: e.target.value })} /></div>
        <div className="md:col-span-3">
          <p className="text-xs text-foreground-500 mb-2">Tables affected (auto-executable targets shown; others require manual review):</p>
          <div className="flex flex-wrap gap-2">
            {TABLE_TARGET_OPTIONS.map((o) => (
              <button key={o.value} onClick={() => toggleTable(o.value)} className={`px-3 py-1.5 text-xs rounded-full border cursor-pointer whitespace-nowrap ${form.tablesAffected.includes(o.value) ? 'bg-primary-100 border-primary-300 text-primary-800' : 'bg-background-50 border-background-300 text-foreground-600'}`}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4"><Button size="sm" loading={saving} onClick={save}>Save as draft</Button></div>
    </div>
  );
}