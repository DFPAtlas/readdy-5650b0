import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Button from '@/components/base/Button';
import Modal from '@/components/feature/Modal';
import type { ImportBatch, ImportRow, ImportEvent, ImportType, ProposedAction } from '@/types/imports';
import {
  IMPORT_TYPE_LABELS,
  IMPORT_TYPE_ICONS,
  BATCH_STATUS_LABELS,
  BATCH_STATUS_COLORS,
  VALIDATION_STATUS_LABELS,
  VALIDATION_STATUS_COLORS,
  PROPOSED_ACTION_LABELS,
  TARGET_FIELDS,
} from '@/types/imports';

const SUPABASE_FN = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-data-imports`;

export default function DataImportBatchDetail() {
  const { batchId } = useParams<{ batchId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [batch, setBatch] = useState<ImportBatch | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [events, setEvents] = useState<ImportEvent[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [savingMapping, setSavingMapping] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [commitError, setCommitError] = useState('');
  const [rollingBack, setRollingBack] = useState(false);
  const [showCommitModal, setShowCommitModal] = useState(false);
  const [showRollbackModal, setShowRollbackModal] = useState(false);
  const [rollbackReason, setRollbackReason] = useState('');
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<'mapping' | 'validation' | 'events'>('validation');
  const [rowFilter, setRowFilter] = useState<string>('all');
  const [editingRow, setEditingRow] = useState<ImportRow | null>(null);

  const loadBatch = useCallback(async () => {
    if (!batchId) return;
    setLoading(true);
    setError('');
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'get_batch', batch_id: batchId }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);

      setBatch(json.data.batch);
      setRows(json.data.rows || []);
      setEvents(json.data.events || []);
      setSummary(json.data.summary);

      if (json.data.batch.mapping_config) {
        setMapping(json.data.batch.mapping_config);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => { loadBatch(); }, [loadBatch]);

  // Auto-refresh for in-progress batches
  useEffect(() => {
    if (!batch || ['completed', 'failed', 'cancelled', 'rolled_back', 'rollback_partial'].includes(batch.status)) return;
    const interval = setInterval(loadBatch, 5000);
    return () => clearInterval(interval);
  }, [batch, loadBatch]);

  const handleSaveMapping = async () => {
    setSavingMapping(true);
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'save_mapping', batch_id: batchId, mapping_config: mapping }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);

      await loadBatch();
      setActiveTab('validation');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save mapping');
    } finally {
      setSavingMapping(false);
    }
  };

  const handleRowAction = async (rowId: string, action: ProposedAction) => {
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) return;
      await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'update_row', batch_id: batchId, row_id: rowId, updates: { proposed_action: action } }),
      });
      loadBatch();
    } catch { /* quiet */ }
  };

  const handleCommit = async () => {
    setCommitting(true);
    setCommitError('');
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'commit_import', batch_id: batchId }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);

      setShowCommitModal(false);
      loadBatch();
    } catch (err) {
      setCommitError(err instanceof Error ? err.message : 'Commit failed');
    } finally {
      setCommitting(false);
    }
  };

  const handleRollback = async () => {
    setRollingBack(true);
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'rollback_batch', batch_id: batchId, reason: rollbackReason }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);

      setShowRollbackModal(false);
      setRollbackReason('');
      loadBatch();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Rollback failed');
    } finally {
      setRollingBack(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3">
          <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
          <span className="text-sm text-foreground-500">Loading batch...</span>
        </div>
      </div>
    );
  }

  if (error || !batch) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-red-50 mb-3">
            <i className="ri-error-warning-line text-red-500 text-xl" />
          </div>
          <p className="text-sm text-foreground-600 mb-3">{error || 'Batch not found'}</p>
          <Button variant="outline" size="sm" onClick={() => navigate('/dashboard/settings/data-import')}>Back to Import Centre</Button>
        </div>
      </div>
    );
  }

  const hasErrors = summary && summary.error > 0;
  const isReady = batch.status === 'ready';
  const isCompleted = batch.status === 'completed';
  const canCommit = isReady && !hasErrors;
  const canRollback = isCompleted;
  const needsMapping = batch.status === 'mapping_required' || batch.status === 'uploaded' || batch.status === 'parsing';

  const filteredRows = rowFilter === 'all' ? rows : rows.filter(r => r.validation_status === rowFilter);

  const targetFields = TARGET_FIELDS[batch.import_type] || [];
  const importType = batch.import_type;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate('/dashboard/settings/data-import')} className="text-foreground-400 hover:text-foreground-600 cursor-pointer">
            <i className="ri-arrow-left-line" />
          </button>
          <div>
            <h1 className="font-heading text-xl font-bold text-foreground-950 flex items-center gap-2">
              <i className={`${IMPORT_TYPE_ICONS[batch.import_type]} text-foreground-500`} />
              {IMPORT_TYPE_LABELS[batch.import_type]} Import
            </h1>
            <p className="text-xs text-foreground-500 mt-0.5">{batch.original_filename} · Batch {batch.id.slice(0, 8)}</p>
          </div>
        </div>
        <span className={`text-xs px-3 py-1 rounded-full font-medium ${BATCH_STATUS_COLORS[batch.status]}`}>
          {BATCH_STATUS_LABELS[batch.status]}
        </span>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          <div className="bg-background-50 border border-background-200 rounded-lg p-3">
            <p className="text-2xl font-bold text-foreground-950">{summary.total}</p>
            <p className="text-xs text-foreground-500">Total Rows</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
            <p className="text-2xl font-bold text-emerald-700">{summary.valid}</p>
            <p className="text-xs text-emerald-600">Valid</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-2xl font-bold text-amber-700">{summary.warning}</p>
            <p className="text-xs text-amber-600">Warnings</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-2xl font-bold text-red-700">{summary.error}</p>
            <p className="text-xs text-red-600">Errors</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <p className="text-2xl font-bold text-purple-700">{summary.duplicate}</p>
            <p className="text-xs text-purple-600">Duplicates</p>
          </div>
        </div>
      )}

      {/* Import Results (completed) */}
      {isCompleted && batch && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
            <p className="text-xl font-bold text-emerald-700">{batch.created_records || 0}</p>
            <p className="text-xs text-emerald-600">Created</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xl font-bold text-blue-700">{batch.linked_records || 0}</p>
            <p className="text-xs text-blue-600">Linked</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-xl font-bold text-amber-700">{batch.updated_records || 0}</p>
            <p className="text-xs text-amber-600">Updated</p>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <p className="text-xl font-bold text-gray-600">{batch.skipped_rows || 0}</p>
            <p className="text-xs text-gray-500">Skipped</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-4 bg-background-100 rounded-full p-1 w-fit">
        {(['validation', 'mapping', 'events'] as const).map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab ? 'bg-white text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'
            }`}
          >
            {tab === 'validation' ? 'Validation' : tab === 'mapping' ? 'Mapping' : 'Events'}
          </button>
        ))}
      </div>

      {/* ACTION BAR */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        {needsMapping && (
          <Button variant="primary" size="md" onClick={handleSaveMapping} loading={savingMapping}>
            <i className="ri-link-m mr-1" /> Save Mapping & Validate
          </Button>
        )}
        {canCommit && (
          <Button variant="primary" size="md" onClick={() => { setShowCommitModal(true); setCommitError(''); setConfirmChecked(false); }}>
            <i className="ri-check-double-line mr-1" /> Commit Import
          </Button>
        )}
        {(summary?.error > 0 || summary?.warning > 0) && (
          <Button variant="outline" size="md" onClick={async () => {
            try {
              const token = (await supabase.auth.getSession()).data.session?.access_token;
              if (!token) return;
              const res = await fetch(SUPABASE_FN, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ action: 'download_error_report', batch_id: batchId }),
              });
              if (!res.ok) throw new Error('Download failed');
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `garageflow_error_report_${batchId?.slice(0, 8)}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            } catch { /* quiet */ }
          }}>
            <i className="ri-file-download-line mr-1" /> Download Error Report
          </Button>
        )}
        {canRollback && (
          <Button variant="outline" size="md" onClick={() => { setShowRollbackModal(true); setRollbackReason(''); }}>
            <i className="ri-arrow-go-back-line mr-1" /> Rollback
          </Button>
        )}
        {hasErrors && (
          <span className="text-sm text-red-600 flex items-center gap-1">
            <i className="ri-error-warning-line" /> Fix {summary?.error} errors before committing
          </span>
        )}
      </div>

      {/* MAPPING TAB */}
      {activeTab === 'mapping' && (
        <div className="bg-background-50 border border-background-200 rounded-xl p-5">
          <h3 className="font-heading text-sm font-semibold text-foreground-900 mb-3">Column Mapping</h3>
          <p className="text-xs text-foreground-500 mb-4">Map each column from your CSV to a GarageFlow field. Unmapped columns will be ignored.</p>

          {rows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-background-200">
                    <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase">Source Column</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase">Sample Value</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase">Target Field</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase">Required</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-100">
                  {Object.keys(rows[0]?.raw_data || {}).map((sourceCol, i) => {
                    const sampleVal = String(rows[0].raw_data[sourceCol] || '').slice(0, 50);
                    const currentTarget = mapping[sourceCol] || '';

                    return (
                      <tr key={i}>
                        <td className="px-3 py-2">
                          <span className="text-sm font-medium text-foreground-800">{sourceCol}</span>
                        </td>
                        <td className="px-3 py-2">
                          <span className="text-xs text-foreground-500 font-mono bg-background-100 px-2 py-0.5 rounded">{sampleVal || '(empty)'}</span>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            className="w-full px-2 py-1.5 text-sm rounded-md border border-background-300 bg-white focus:outline-none focus:ring-2 focus:ring-accent-400"
                            value={currentTarget}
                            onChange={e => setMapping(prev => ({ ...prev, [sourceCol]: e.target.value }))}
                          >
                            <option value="">— Ignore —</option>
                            {targetFields.map(tf => (
                              <option key={tf.field} value={tf.field}>{tf.label}{tf.required ? ' *' : ''}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          {currentTarget && targetFields.find(t => t.field === currentTarget)?.required && (
                            <span className="text-xs text-red-500 font-medium">Required</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* VALIDATION TAB */}
      {activeTab === 'validation' && (
        <div>
          {/* Filters */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="text-xs text-foreground-500 mr-1">Filter:</span>
            {['all', 'valid', 'warning', 'error', 'duplicate'].map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setRowFilter(f)}
                className={`px-3 py-1 text-xs rounded-full cursor-pointer whitespace-nowrap transition-colors ${
                  rowFilter === f ? 'bg-accent-500 text-white' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
                }`}
              >
                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                {f !== 'all' && summary && ` (${summary[f] || 0})`}
              </button>
            ))}
          </div>

          {filteredRows.length === 0 ? (
            <div className="text-center py-12 bg-background-50 rounded-xl border border-dashed border-background-300">
              <p className="text-sm text-foreground-500">No rows match the selected filter.</p>
            </div>
          ) : (
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-background-100 border-b border-background-200 sticky top-0 z-10">
                    <tr>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase">#</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase w-full">Preview</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Status</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Action</th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Change To</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-background-100">
                    {filteredRows.map(row => {
                      const raw = row.raw_data as Record<string, string> || {};
                      const preview = Object.values(raw).filter(Boolean).slice(0, 3).join(' · ').slice(0, 80);
                      const norm = row.normalised_data as Record<string, any> || {};

                      return (
                        <tr key={row.id} className={`hover:bg-background-50 ${row.validation_status === 'error' ? 'bg-red-50/30' : ''}`}>
                          <td className="px-3 py-2">
                            <span className="text-xs text-foreground-400 font-mono">{row.source_row_number}</span>
                          </td>
                          <td className="px-3 py-2">
                            <div>
                              <span className="text-sm text-foreground-700 truncate block max-w-[400px]">{preview || '(empty row)'}</span>
                              {row.warning_codes.length > 0 && (
                                <div className="flex items-center gap-1 mt-1 flex-wrap">
                                  {row.warning_codes.map((code: string) => (
                                    <span key={code} className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">{code}</span>
                                  ))}
                                </div>
                              )}
                              {row.error_codes.length > 0 && (
                                <div className="flex items-center gap-1 mt-1 flex-wrap">
                                  {row.error_codes.map((code: string) => (
                                    <span key={code} className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">{code}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${VALIDATION_STATUS_COLORS[row.validation_status]}`}>
                              {VALIDATION_STATUS_LABELS[row.validation_status]}
                            </span>
                          </td>
                          <td className="px-3 py-2">
                            <span className="text-xs font-medium text-foreground-700">{PROPOSED_ACTION_LABELS[row.proposed_action]}</span>
                          </td>
                          <td className="px-3 py-2">
                            {['ready', 'validating'].includes(batch.status) && (
                              <div className="flex items-center gap-1">
                                {(['create', 'link', 'update', 'skip'] as ProposedAction[]).map(a => (
                                  <button
                                    key={a}
                                    type="button"
                                    onClick={() => handleRowAction(row.id, a)}
                                    className={`text-xs px-2 py-0.5 rounded cursor-pointer whitespace-nowrap transition-colors ${
                                      row.proposed_action === a ? 'bg-accent-500 text-white' : 'bg-background-100 text-foreground-500 hover:bg-background-200'
                                    }`}
                                  >
                                    {a === 'create' ? 'New' : a === 'link' ? 'Link' : a === 'update' ? 'Update' : 'Skip'}
                                  </button>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* EVENTS TAB */}
      {activeTab === 'events' && (
        <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
          {events.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-foreground-500">No events recorded yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-background-100">
              {events.map(evt => (
                <div key={evt.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="w-8 h-8 rounded-full bg-background-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className={`${
                      evt.event_type === 'uploaded' ? 'ri-upload-2-line text-blue-500' :
                      evt.event_type === 'mapping_saved' ? 'ri-link-m text-purple-500' :
                      evt.event_type === 'validated' ? 'ri-check-line text-amber-500' :
                      evt.event_type === 'import_started' ? 'ri-play-circle-line text-sky-500' :
                      evt.event_type === 'import_completed' ? 'ri-check-double-line text-emerald-500' :
                      evt.event_type === 'import_failed' ? 'ri-error-warning-line text-red-500' :
                      'ri-information-line text-foreground-400'
                    }`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground-800 capitalize">{evt.event_type.replace(/_/g, ' ')}</p>
                    {evt.safe_metadata && Object.keys(evt.safe_metadata).length > 0 && (
                      <p className="text-xs text-foreground-500 mt-0.5">
                        {Object.entries(evt.safe_metadata).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(', ')}
                      </p>
                    )}
                    <p className="text-xs text-foreground-400 mt-0.5">
                      {new Date(evt.created_at).toLocaleString('en-GB')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COMMIT MODAL */}
      <Modal open={showCommitModal} onClose={() => { if (!committing) setShowCommitModal(false); }} title="Confirm Import Commit" size="md"
        footer={
          <div className="flex items-center gap-3">
            <Button variant="outline" size="md" onClick={() => setShowCommitModal(false)} disabled={committing}>Cancel</Button>
            <Button variant="primary" size="md" onClick={handleCommit} loading={committing} disabled={committing || !confirmChecked}>
              <i className="ri-check-line mr-1" /> Commit Import
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
            <strong>This action cannot be undone automatically.</strong> While a rollback option exists, it requires manual review and may not recover all records.
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-foreground-700"><strong>Import type:</strong> {IMPORT_TYPE_LABELS[batch.import_type]}</p>
            <p className="text-foreground-700"><strong>File:</strong> {batch.original_filename}</p>
            <p className="text-foreground-700"><strong>Rows to create:</strong> {summary?.toCreate || 0}</p>
            <p className="text-foreground-700"><strong>Rows to link:</strong> {summary?.toLink || 0}</p>
            <p className="text-foreground-700"><strong>Rows to skip:</strong> {summary?.toSkip || 0}</p>
            <p className="text-foreground-700"><strong>Errors:</strong> {summary?.error || 0}</p>
          </div>

          {commitError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-700">{commitError}</p>
            </div>
          )}

          <label className="flex items-start gap-2 cursor-pointer">
            <input type="checkbox" checked={confirmChecked} onChange={e => setConfirmChecked(e.target.checked)} className="mt-0.5 rounded border-background-300" />
            <span className="text-sm text-foreground-600">I have reviewed the validation results and understand this import will update this garage&apos;s live data.</span>
          </label>
        </div>
      </Modal>

      {/* ROLLBACK MODAL */}
      <Modal open={showRollbackModal} onClose={() => setShowRollbackModal(false)} title="Rollback Import" size="md"
        footer={
          <div className="flex items-center gap-3">
            <Button variant="outline" size="md" onClick={() => setShowRollbackModal(false)} disabled={rollingBack}>Cancel</Button>
            <Button variant="danger" size="md" onClick={handleRollback} loading={rollingBack} disabled={rollingBack || !rollbackReason.trim()}>
              <i className="ri-arrow-go-back-line mr-1" /> Confirm Rollback
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
            <strong>Warning:</strong> This will attempt to delete records created by this import batch. Records that have been subsequently edited or linked to jobs/invoices will not be removed.
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-1">Reason for rollback <span className="text-red-500">*</span></label>
            <textarea
              className="w-full px-3 py-2 text-sm rounded-md border border-background-300 bg-white focus:outline-none focus:ring-2 focus:ring-accent-400 resize-none"
              rows={3}
              value={rollbackReason}
              onChange={e => setRollbackReason(e.target.value)}
              placeholder="Explain why this import needs to be rolled back..."
              maxLength={500}
            />
            <p className="text-xs text-foreground-400 mt-1">{rollbackReason.length}/500</p>
          </div>

          <p className="text-sm text-foreground-600">
            <strong>Records imported:</strong> {batch.created_records || 0} created, {batch.linked_records || 0} linked, {batch.updated_records || 0} updated
          </p>
        </div>
      </Modal>
    </div>
  );
}