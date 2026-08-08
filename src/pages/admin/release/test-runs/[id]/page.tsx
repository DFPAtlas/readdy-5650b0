import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getTestRun, updateTestResult, listEvidenceFiles, getEvidenceDownloadUrl, deleteEvidenceFile } from '@/lib/dataClient';
import { mockTestRun, mockTestResults } from '@/mocks/releaseData';
import type { UATTestRun, UATTestResult } from '@/types/release';
import { TEST_RESULT_STATUS_LABELS, TEST_RESULT_COLORS, TEST_CASE_PRIORITY_LABELS, TEST_CASE_PRIORITY_COLORS } from '@/types/release';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf', 'text/plain'];
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function TestRunDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [run, setRun] = useState<UATTestRun | null>(null);
  const [results, setResults] = useState<UATTestResult[]>([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Evidence panel state
  const [evidenceForResultId, setEvidenceForResultId] = useState<string | null>(null);
  const [evidenceFiles, setEvidenceFiles] = useState<any[]>([]);
  const [evidenceLoading, setEvidenceLoading] = useState(false);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadData(); }, [id]);

  async function loadData() {
    try { setLoading(true); setError(null); const data = await getTestRun(id!); setRun(data.run); setResults(data.results); }
    catch (e: any) { setRun(mockTestRun); setResults(mockTestResults); }
    finally { setLoading(false); }
  }

  async function loadEvidence(resultId: string) {
    setEvidenceForResultId(resultId);
    setEvidenceLoading(true);
    setEvidenceError(null);
    setUploadMsg(null);
    try {
      const files = await listEvidenceFiles(resultId);
      setEvidenceFiles(files);
    } catch (e: any) {
      setEvidenceError(e.message);
      setEvidenceFiles([]);
    }
    setEvidenceLoading(false);
  }

  async function handleStatusChange(resultId: string, newStatus: string) {
    setUpdatingId(resultId);
    try {
      const updated = await updateTestResult(resultId, { status: newStatus });
      setResults(prev => prev.map(r => r.id === resultId ? { ...r, status: updated.status as UATTestResult['status'], actualResult: updated.actualResult || r.actualResult, testedAt: updated.testedAt || r.testedAt } : r));
    } catch (e: any) {
      setError(e.message);
    }
    setUpdatingId(null);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
  }

  async function uploadFile(file: File) {
    if (!evidenceForResultId) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadMsg(`File type ${file.type} not allowed. Accepted: ${ALLOWED_TYPES.join(', ')}`);
      return;
    }
    if (file.size > MAX_SIZE) {
      setUploadMsg(`File too large (${formatBytes(file.size)}). Maximum is 10 MB.`);
      return;
    }

    setUploading(true);
    setUploadMsg(null);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          const comma = result.indexOf(',');
          resolve(comma >= 0 ? result.substring(comma + 1) : result);
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      const { data: { session } } = await import('@/lib/supabase').then(m => m.supabase.auth.getSession());
      if (!session) throw new Error('Not authenticated');

      const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-releases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          action: 'upload_evidence',
          testResultId: evidenceForResultId,
          fileName: file.name,
          fileContent: base64,
          mimeType: file.type,
          linkToResult: true,
        }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message || 'Upload failed');

      setUploadMsg('File uploaded successfully');
      await loadEvidence(evidenceForResultId);
    } catch (e: any) {
      setUploadMsg(`Upload failed: ${e.message}`);
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleDeleteEvidence(fileId: string) {
    try {
      await deleteEvidenceFile(fileId);
      if (evidenceForResultId) await loadEvidence(evidenceForResultId);
    } catch (e: any) {
      setEvidenceError(e.message);
    }
  }

  async function handleDownloadEvidence(fileId: string) {
    try {
      const { url } = await getEvidenceDownloadUrl(fileId);
      window.open(url, '_blank');
    } catch (e: any) {
      setEvidenceError(e.message);
    }
  }

  function handleDragOver(e: React.DragEvent) { e.preventDefault(); setDragOver(true); }
  function handleDragLeave() { setDragOver(false); }
  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  }

  if (loading) return <PageLoading />;
  if (!run) return <ErrorState message="Test run not found" />;

  const statuses = ['All', 'not_started', 'in_progress', 'passed', 'failed', 'blocked', 'not_applicable'];
  const filtered = filterStatus === 'All' ? results : results.filter(r => r.status === filterStatus);
  const passedCount = results.filter(r => r.status === 'passed').length;
  const failCount = results.filter(r => r.status === 'failed').length;
  const blockedCount = results.filter(r => r.status === 'blocked').length;
  const pct = results.length > 0 ? Math.round((passedCount / results.length) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <Link to="/admin/release/test-runs" className="text-xs text-foreground-500 hover:text-foreground-700 mb-2 inline-block">
          <i className="ri-arrow-left-line mr-1"></i>Back to test runs
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">{run.releaseVersionName || 'Test Run'}</h1>
        <div className="flex items-center gap-2 mt-1 text-sm text-foreground-500">
          <span>{run.environment.toUpperCase()}</span>
          <span>·</span>
          <span>{results.length} test cases</span>
          {run.startedAt && <><span>·</span><span>Started {new Date(run.startedAt).toLocaleDateString('en-GB')}</span></>}
        </div>
        {run.notes && <p className="text-sm text-foreground-600 mt-2">{run.notes}</p>}
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="rounded-lg border border-background-200 bg-background-50 p-3 text-center"><p className="text-xs text-foreground-500">Passed</p><p className="text-lg font-bold text-green-700">{passedCount}</p></div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-3 text-center"><p className="text-xs text-foreground-500">Failed</p><p className="text-lg font-bold text-red-700">{failCount}</p></div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-3 text-center"><p className="text-xs text-foreground-500">Blocked</p><p className="text-lg font-bold text-orange-700">{blockedCount}</p></div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-3 text-center"><p className="text-xs text-foreground-500">Completion</p><p className="text-lg font-bold text-foreground-950">{pct}%</p></div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {statuses.map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1 text-xs rounded-full transition-colors cursor-pointer whitespace-nowrap ${filterStatus === s ? 'bg-foreground-900 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
            {s === 'All' ? 'All' : TEST_RESULT_STATUS_LABELS[s as keyof typeof TEST_RESULT_STATUS_LABELS]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(r => (
          <div key={r.id} className="rounded-lg border border-background-200 bg-background-50 p-4">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-mono text-foreground-500">{r.testCaseReference}</span>
                  {r.testCasePriority && <span className={`px-1.5 py-0.5 text-xs rounded-full ${TEST_CASE_PRIORITY_COLORS[r.testCasePriority]}`}>{TEST_CASE_PRIORITY_LABELS[r.testCasePriority]}</span>}
                  <span className={`px-1.5 py-0.5 text-xs rounded-full ${TEST_RESULT_COLORS[r.status]}`}>{TEST_RESULT_STATUS_LABELS[r.status]}</span>
                  {r.evidenceFilePath && <span className="px-1.5 py-0.5 text-xs rounded-full bg-accent-100 text-accent-700"><i className="ri-attachment-2 mr-0.5"></i>Evidence</span>}
                </div>
                <p className="text-sm font-medium text-foreground-900">{r.testCaseTitle}</p>
                <p className="text-xs text-foreground-500">{r.testCaseModule}</p>
              </div>
              <select value={r.status} onChange={e => handleStatusChange(r.id, e.target.value)} disabled={updatingId === r.id} className="px-2 py-1 text-xs rounded border border-background-300 bg-background-50 text-foreground-700 cursor-pointer flex-shrink-0">
                {statuses.filter(s => s !== 'All').map(s => <option key={s} value={s}>{TEST_RESULT_STATUS_LABELS[s as keyof typeof TEST_RESULT_STATUS_LABELS]}</option>)}
              </select>
            </div>
            {r.actualResult && (
              <div className="mt-2 p-2 rounded bg-background-100">
                <p className="text-xs font-medium text-foreground-600 mb-0.5">Actual Result</p>
                <p className="text-xs text-foreground-800">{r.actualResult}</p>
              </div>
            )}
            {r.evidenceNotes && (
              <div className="mt-2">
                <p className="text-xs font-medium text-foreground-600 mb-0.5">Evidence Notes</p>
                <p className="text-xs text-foreground-700">{r.evidenceNotes}</p>
              </div>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-foreground-400">
              {r.testerName && <span>Tester: {r.testerName}</span>}
              {r.browser && <span>{r.browser}</span>}
              {r.device && <span>{r.device}</span>}
              {r.testedAt && <span>{new Date(r.testedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={() => evidenceForResultId === r.id ? setEvidenceForResultId(null) : loadEvidence(r.id)}
                className="text-xs text-foreground-500 hover:text-foreground-700 font-medium whitespace-nowrap cursor-pointer"
              >
                <i className={`ri-${evidenceForResultId === r.id ? 'eye-off-' : 'attachment-'}line mr-0.5`}></i>
                {evidenceForResultId === r.id ? 'Hide evidence' : 'Evidence'}
              </button>
              {r.status === 'failed' && (
                <Link to={`/admin/release/issues/new?resultId=${r.id}`} className="text-xs text-red-600 hover:text-red-800 font-medium whitespace-nowrap">
                  <i className="ri-bug-line mr-0.5"></i>Create Issue
                </Link>
              )}
            </div>

            {/* Evidence Panel */}
            {evidenceForResultId === r.id && (
              <div className="mt-3 pt-3 border-t border-background-200">
                <p className="text-xs font-medium text-foreground-600 mb-2">Evidence Files</p>

                {/* Upload Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-md p-4 text-center transition-colors cursor-pointer ${dragOver ? 'border-accent-300 bg-accent-50' : 'border-background-300 hover:border-background-400'}`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input ref={fileInputRef} type="file" accept=".png,.jpg,.jpeg,.webp,.pdf,.txt" onChange={handleFileSelect} className="hidden" />
                  {uploading ? (
                    <div className="flex items-center justify-center gap-2 text-sm text-foreground-500">
                      <i className="ri-loader-4-line animate-spin"></i> Uploading...
                    </div>
                  ) : (
                    <div>
                      <i className="ri-upload-cloud-2-line text-2xl text-foreground-400 block mb-1"></i>
                      <p className="text-xs text-foreground-500">Drag &amp; drop or click to browse</p>
                      <p className="text-xs text-foreground-400 mt-0.5">PNG, JPG, WebP, PDF, TXT — max 10 MB</p>
                    </div>
                  )}
                </div>

                {uploadMsg && (
                  <div className={`mt-2 p-2 rounded text-xs ${uploadMsg.startsWith('Upload failed') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                    {uploadMsg}
                  </div>
                )}

                {/* Evidence List */}
                {evidenceLoading ? (
                  <div className="mt-3 text-center text-xs text-foreground-400 py-3">Loading evidence files...</div>
                ) : evidenceError ? (
                  <div className="mt-3 p-2 rounded bg-red-50 text-red-700 text-xs">{evidenceError}</div>
                ) : evidenceFiles.length === 0 ? (
                  <div className="mt-3 text-center text-xs text-foreground-400 py-3">No evidence files uploaded yet</div>
                ) : (
                  <div className="mt-3 space-y-1.5">
                    {evidenceFiles.map((file: any) => (
                      <div key={file.id} className="flex items-center justify-between p-2 rounded bg-background-100">
                        <div className="min-w-0 flex items-center gap-2">
                          <i className={`${file.mime_type?.startsWith('image/') ? 'ri-image-line' : file.mime_type === 'application/pdf' ? 'ri-file-pdf-line' : 'ri-file-text-line'} text-foreground-400`}></i>
                          <div className="min-w-0">
                            <p className="text-xs text-foreground-800 truncate">{file.original_filename}</p>
                            <p className="text-xs text-foreground-400">{formatBytes(file.size_bytes)} · {new Date(file.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                          <button onClick={() => handleDownloadEvidence(file.id)} className="w-7 h-7 flex items-center justify-center rounded hover:bg-background-200 text-foreground-500 hover:text-foreground-700 cursor-pointer" title="Download"><i className="ri-download-line text-sm"></i></button>
                          <button onClick={() => handleDeleteEvidence(file.id)} className="w-7 h-7 flex items-center justify-center rounded hover:bg-red-100 text-foreground-400 hover:text-red-600 cursor-pointer" title="Delete"><i className="ri-delete-bin-line text-sm"></i></button>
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
    </div>
  );
}