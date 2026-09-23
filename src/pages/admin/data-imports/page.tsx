import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/layouts/DashboardLayout';
import Button from '@/components/base/Button';
import { supabase } from '@/lib/supabase';
import {
  IMPORT_TYPE_LABELS,
  IMPORT_TYPE_ICONS,
  BATCH_STATUS_LABELS,
  BATCH_STATUS_COLORS,
} from '@/types/imports';
import type { ImportBatch } from '@/types/imports';

interface AdminBatch extends ImportBatch {
  garage_name: string;
}

const SUPABASE_FN = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-data-imports`;

export default function AdminDataImportsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ action: 'admin_list_batches' }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message || 'Failed');
      setBatches(json.data.batches || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBatches(); }, [loadBatches]);

  const filtered = batches.filter(b => {
    if (typeFilter && b.import_type !== typeFilter) return false;
    if (statusFilter && b.status !== statusFilter) return false;
    return true;
  });

  const summary = {
    total: batches.length,
    inProgress: batches.filter(b => !['completed', 'failed', 'cancelled', 'rolled_back', 'rollback_partial', 'expired'].includes(b.status)).length,
    completed: batches.filter(b => b.status === 'completed').length,
    failed: batches.filter(b => b.status === 'failed').length,
    withErrors: batches.filter(b => b.invalid_rows > 0).length,
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 flex items-center justify-center min-h-[400px]">
          <div className="flex items-center gap-3">
            <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
            <span className="text-sm text-foreground-500">Loading import batches...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[400px] gap-4">
          <div className="w-12 h-12 flex items-center justify-center rounded-full bg-accent-50">
            <i className="ri-error-warning-line text-accent-500 text-xl" />
          </div>
          <p className="text-sm text-foreground-600">{error}</p>
          <Button variant="outline" size="sm" onClick={loadBatches}>Retry</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Import Migration Oversight</h1>
            <p className="text-sm text-foreground-500 mt-1">
              Monitor all CSV data imports across garages
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={loadBatches}>
              <i className="ri-refresh-line mr-1" /> Refresh
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {[
            { label: 'Total Batches', value: summary.total, icon: 'ri-file-list-3-line', color: 'bg-accent-50 text-accent-700' },
            { label: 'In Progress', value: summary.inProgress, icon: 'ri-loader-4-line', color: 'bg-secondary-50 text-secondary-700' },
            { label: 'Completed', value: summary.completed, icon: 'ri-check-double-line', color: 'bg-primary-50 text-primary-700' },
            { label: 'Failed', value: summary.failed, icon: 'ri-error-warning-line', color: 'bg-accent-50 text-accent-700' },
            { label: 'With Errors', value: summary.withErrors, icon: 'ri-alert-line', color: 'bg-secondary-100 text-secondary-800' },
          ].map(card => (
            <div key={card.label} className="bg-background-50 border border-background-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-7 h-7 flex items-center justify-center rounded-full ${card.color}`}>
                  <i className={`${card.icon} text-xs`} />
                </div>
                <span className="text-xs text-foreground-500">{card.label}</span>
              </div>
              <p className="text-2xl font-bold text-foreground-950">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-xs text-foreground-500 mr-1">Filter:</span>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 text-sm rounded-lg border border-background-300 bg-white cursor-pointer"
          >
            <option value="">All types</option>
            <option value="customers">Customers</option>
            <option value="vehicles">Vehicles</option>
            <option value="suppliers">Suppliers</option>
            <option value="stock">Parts & Stock</option>
          </select>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-sm rounded-lg border border-background-300 bg-white cursor-pointer"
          >
            <option value="">All statuses</option>
            {Object.entries(BATCH_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <span className="text-xs text-foreground-400 ml-2">{filtered.length} batch{filtered.length !== 1 ? 'es' : ''}</span>
        </div>

        {/* Batch Table */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-background-50 rounded-xl border border-dashed border-background-300">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
              <i className="ri-inbox-line text-2xl text-foreground-300" />
            </div>
            <p className="text-sm text-foreground-500">No import batches match your filters.</p>
          </div>
        ) : (
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100/50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Garage</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Type</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">File</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Rows</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Errors</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Last Activity</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Rollback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-100">
                  {filtered.map(batch => (
                    <tr key={batch.id} className="hover:bg-background-100/50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-foreground-800 whitespace-nowrap">{batch.garage_name}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <i className={`${IMPORT_TYPE_ICONS[batch.import_type]} text-foreground-400 text-sm`} />
                          <span className="text-sm text-foreground-600 whitespace-nowrap">{IMPORT_TYPE_LABELS[batch.import_type]}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-foreground-600 max-w-[180px] truncate block" title={batch.original_filename}>
                          {batch.original_filename}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex text-xs px-2 py-0.5 rounded-full font-medium ${BATCH_STATUS_COLORS[batch.status]}`}>
                          {BATCH_STATUS_LABELS[batch.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-foreground-600 whitespace-nowrap">
                          {batch.imported_rows > 0 ? (
                            <span className="text-primary-600">{batch.imported_rows} imported</span>
                          ) : (
                            `${batch.total_rows} total`
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {batch.invalid_rows > 0 ? (
                          <span className="text-sm text-accent-600 font-medium whitespace-nowrap">{batch.invalid_rows}</span>
                        ) : batch.status === 'validating' || batch.status === 'ready' ? (
                          <span className="text-sm text-primary-600 whitespace-nowrap">0</span>
                        ) : (
                          <span className="text-sm text-foreground-400 whitespace-nowrap">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-foreground-500 whitespace-nowrap">
                          {batch.committed_at
                            ? new Date(batch.committed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                            : batch.failed_at
                              ? new Date(batch.failed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                              : batch.last_activity_at
                                ? new Date(batch.last_activity_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                                : new Date(batch.started_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {batch.status === 'rollback_partial' ? (
                          <span className="text-xs text-secondary-700 font-medium whitespace-nowrap">Partial</span>
                        ) : batch.status === 'rolled_back' ? (
                          <span className="text-xs text-accent-600 font-medium whitespace-nowrap">Rolled back</span>
                        ) : (
                          <span className="text-xs text-foreground-400 whitespace-nowrap">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Security Notice */}
        <div className="mt-6 bg-secondary-50 border border-secondary-200 rounded-lg p-3 text-xs text-secondary-800">
          <strong>Admin access notice:</strong> This view shows batch metadata only. Customer data within import files is never exposed here. All access is logged.
        </div>
      </div>
    </DashboardLayout>
  );
}