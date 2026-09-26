import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import Button from '@/components/base/Button';
import Modal from '@/components/feature/Modal';
import type { ImportBatch, ImportType } from '@/types/imports';
import {
  IMPORT_TYPE_LABELS,
  IMPORT_TYPE_ICONS,
  BATCH_STATUS_LABELS,
  BATCH_STATUS_COLORS,
  CSV_TEMPLATES,
  TARGET_FIELDS,
  generateCsvContent,
  generateCsvFilename,
} from '@/types/imports';

const SUPABASE_FN = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-data-imports`;

export default function DataImportCentre() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [batches, setBatches] = useState<ImportBatch[]>([]);
  const [showNewModal, setShowNewModal] = useState(false);
  const [importType, setImportType] = useState<ImportType>('customers');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'get_dashboard' }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);
      setBatches(json.data.batches || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBatches(); }, [loadBatches]);

  const handleDownloadTemplate = (type: ImportType) => {
    const template = CSV_TEMPLATES[type];
    const content = generateCsvContent(template);
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generateCsvFilename(type);
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    setUploadSuccess(false);

    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const formData = new FormData();
      formData.append('action', 'upload_file');
      formData.append('file', file);
      formData.append('import_type', importType);

      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);

      setUploadSuccess(true);
      if (fileInputRef.current) fileInputRef.current.value = '';

      // Navigate to the batch detail after a brief moment
      const batchId = json.data.batch_id;
      setTimeout(() => {
        setShowNewModal(false);
        navigate(`/dashboard/settings/data-import/${batchId}`);
      }, 1000);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      loadBatches();
    }
  };

  const handleCancelBatch = async (batchId: string) => {
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) return;
      await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'cancel_batch', batch_id: batchId }),
      });
      loadBatches();
    } catch { /* quiet */ }
  };

  const handleOpenNew = () => {
    setShowNewModal(true);
    setImportType('customers');
    setUploadError('');
    setUploadSuccess(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3">
          <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
          <span className="text-sm text-foreground-500">Loading imports...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-red-50 mb-3">
            <i className="ri-error-warning-line text-red-500 text-xl" />
          </div>
          <p className="text-sm text-foreground-600 mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={loadBatches}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground-950">Data Import Centre</h1>
          <p className="text-sm text-foreground-500 mt-1">Import customers, vehicles, suppliers and stock from CSV files.</p>
        </div>
        <Button variant="primary" size="md" onClick={handleOpenNew}>
          <i className="ri-upload-cloud-2-line mr-1" /> New Import
        </Button>
      </div>

      {/* Guidance card */}
      <div className="bg-background-50 border border-background-200 rounded-xl p-5 mb-6">
        <h2 className="font-heading text-sm font-semibold text-foreground-900 mb-3">Before you import</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(['customers', 'vehicles', 'suppliers', 'stock'] as ImportType[]).map(type => (
            <button
              key={type}
              type="button"
              onClick={() => handleDownloadTemplate(type)}
              className="flex items-center gap-3 p-3 rounded-lg border border-background-200 hover:border-accent-300 bg-white transition-colors text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-accent-50 flex items-center justify-center flex-shrink-0">
                <i className={`${IMPORT_TYPE_ICONS[type]} text-accent-600`} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground-800">{IMPORT_TYPE_LABELS[type]}</p>
                <p className="text-xs text-foreground-400">Download template</p>
              </div>
              <i className="ri-download-2-line text-foreground-300 ml-auto" />
            </button>
          ))}
        </div>
      </div>

      {/* Batch list */}
      {batches.length === 0 ? (
        <div className="text-center py-16 bg-background-50 rounded-xl border border-dashed border-background-300">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-4">
            <i className="ri-file-excel-2-line text-2xl text-foreground-300" />
          </div>
          <h2 className="font-heading text-lg font-semibold text-foreground-800 mb-2">No imports yet</h2>
          <p className="text-sm text-foreground-500 mb-5 max-w-sm mx-auto">
            Start by downloading a template above, fill it with your data, and upload it here.
          </p>
          <Button variant="primary" size="md" onClick={handleOpenNew}>
            <i className="ri-upload-cloud-2-line mr-1" /> Start Your First Import
          </Button>
        </div>
      ) : (
        <div className="bg-background-50 rounded-xl border border-background-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-background-100 border-b border-background-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">File</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Rows</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Started</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-foreground-500 uppercase whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-background-100">
                {batches.map(batch => (
                  <tr key={batch.id} className="hover:bg-background-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <i className={`${IMPORT_TYPE_ICONS[batch.import_type]} text-foreground-500 text-sm`} />
                        <span className="text-sm font-medium text-foreground-800 whitespace-nowrap">{IMPORT_TYPE_LABELS[batch.import_type]}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-foreground-600 max-w-[200px] truncate block">{batch.original_filename}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${BATCH_STATUS_COLORS[batch.status]}`}>
                        {BATCH_STATUS_LABELS[batch.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-foreground-600">
                        {batch.imported_rows > 0 ? `${batch.imported_rows} imported` : `${batch.total_rows} total`}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-foreground-500 whitespace-nowrap">
                        {new Date(batch.started_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/dashboard/settings/data-import/${batch.id}`)}
                          className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap"
                        >
                          View
                        </button>
                        {!['completed', 'cancelled', 'importing', 'rolled_back', 'rollback_partial'].includes(batch.status) && (
                          <button
                            type="button"
                            onClick={() => handleCancelBatch(batch.id)}
                            className="text-sm text-foreground-400 hover:text-red-500 cursor-pointer whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Import Modal */}
      <Modal open={showNewModal} onClose={() => { if (!uploading) setShowNewModal(false); }} title="New Data Import" size="md"
        footer={
          <div className="flex items-center gap-3">
            <Button variant="outline" size="md" onClick={() => setShowNewModal(false)} disabled={uploading}>Cancel</Button>
            <Button variant="primary" size="md" onClick={handleFileUpload} loading={uploading} disabled={uploading || uploadSuccess}>
              <i className="ri-upload-2-line mr-1" /> Upload & Parse
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          <p className="text-sm text-foreground-600">Upload a CSV file to import data into your garage. Download a template first if you're not sure about the format.</p>

          {/* Import type selector */}
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-2">What are you importing?</label>
            <div className="grid grid-cols-2 gap-2">
              {(['customers', 'vehicles', 'suppliers', 'stock'] as ImportType[]).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => { setImportType(type); setUploadError(''); }}
                  className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    importType === type ? 'border-accent-500 bg-accent-50' : 'border-background-200 hover:border-background-300'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${importType === type ? 'bg-accent-100 text-accent-600' : 'bg-background-100 text-foreground-400'}`}>
                    <i className={IMPORT_TYPE_ICONS[type]} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground-800">{IMPORT_TYPE_LABELS[type]}</p>
                    <p className="text-xs text-foreground-400">{CSV_TEMPLATES[type].fields.length} fields</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Download template */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownloadTemplate(importType)}
              className="text-sm text-accent-600 hover:text-accent-700 font-medium cursor-pointer whitespace-nowrap"
            >
              <i className="ri-download-2-line mr-1" /> Download {IMPORT_TYPE_LABELS[importType]} template
            </button>
          </div>

          {/* File upload */}
          <div>
            <label className="block text-sm font-medium text-foreground-700 mb-2">Upload CSV File</label>
            <div className="border-2 border-dashed border-background-300 rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt"
                onChange={() => { setUploadError(''); setUploadSuccess(false); }}
                className="block w-full text-sm text-foreground-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-accent-50 file:text-accent-700 hover:file:bg-accent-100 file:cursor-pointer"
              />
              <p className="text-xs text-foreground-400 mt-3">Max 10MB · UTF-8 CSV · Remove the example row from templates</p>
            </div>
          </div>

          {uploadError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-700"><i className="ri-error-warning-line mr-1" />{uploadError}</p>
            </div>
          )}

          {uploadSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <p className="text-sm text-emerald-700"><i className="ri-check-line mr-1" />File uploaded successfully! Redirecting to mapping...</p>
            </div>
          )}

          {/* File restrictions info */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800 space-y-1">
            <p><strong>Important:</strong> Files are stored privately and never shared.</p>
            <p>CSV values starting with =, +, -, or @ will be treated as plain text — formulas are never executed.</p>
            <p>Max {CSV_TEMPLATES[importType].fields.length} columns · Max rows vary by type.</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}