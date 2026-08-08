import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listSafetyDocuments, createSafetyDocument, publishSafetyDocument, acknowledgeSafetyDocument } from '@/lib/dataClient';
import { SAFETY_DOC_TYPE_LABELS } from '@/types/safety';
import { MOCK_SAFETY_DOCUMENTS } from '@/mocks/safetyData';
import type { SafetyDocument } from '@/types/safety';

export default function SafetyDocumentsPage() {
  const [docs, setDocs] = useState<SafetyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', documentType: 'policy' as string, reviewDate: '' });

  useEffect(() => {
    listSafetyDocuments()
      .then(d => setDocs(d?.length ? d : MOCK_SAFETY_DOCUMENTS))
      .catch(() => setDocs(MOCK_SAFETY_DOCUMENTS))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setCreating(true);
    try {
      const d = await createSafetyDocument({ ...form });
      setDocs(prev => [d, ...prev]);
      setShowCreate(false);
      setForm({ title: '', documentType: 'policy', reviewDate: '' });
    } catch (err: any) { setError(err.message); }
    finally { setCreating(false); }
  }

  async function handlePublish(docId: string) {
    try { await publishSafetyDocument(docId); setDocs(prev => prev.map(d => d.id === docId ? { ...d, status: 'published' } : d)); } catch (err: any) { setError(err.message); }
  }

  async function handleAcknowledge(docId: string) {
    try { await acknowledgeSafetyDocument(docId); } catch (err: any) { setError(err.message); }
  }

  if (loading) return <PageLoading />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/dashboard/safety" className="text-sm text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line mr-1"></i>Safety</Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Safety Documents</h1>
          <p className="text-sm text-foreground-500 mt-1">Policies, certificates, insurance and contractor documents — {docs.length} documents</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
          <i className="ri-add-line mr-1"></i>Add Document
        </button>
      </div>

      {showCreate && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-4">
          <form onSubmit={handleCreate} className="space-y-3">
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Document title *" className="w-full px-3 py-2 border border-background-300 rounded-md text-sm" required />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.documentType} onChange={e => setForm(p => ({ ...p, documentType: e.target.value }))} className="px-3 py-2 border border-background-300 rounded-md text-sm">
                {Object.entries(SAFETY_DOC_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input value={form.reviewDate} onChange={e => setForm(p => ({ ...p, reviewDate: e.target.value }))} type="date" className="px-3 py-2 border border-background-300 rounded-md text-sm" />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={creating} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">{creating ? 'Adding...' : 'Add Document'}</button>
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 border border-background-300 rounded-md text-sm text-foreground-600 hover:bg-background-100 whitespace-nowrap">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-2">
        {docs.map(d => (
          <div key={d.id} className={`bg-background-50 border rounded-lg p-4 flex items-center justify-between ${d.status === 'draft' ? 'border-amber-200 bg-amber-50/20' : 'border-background-200'}`}>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-medium text-foreground-900">{d.title}</h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-background-100 text-foreground-500">{SAFETY_DOC_TYPE_LABELS[d.documentType] || d.documentType}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${d.status === 'published' ? 'bg-green-100 text-green-700' : d.status === 'draft' ? 'bg-amber-100 text-amber-700' : 'bg-background-200 text-foreground-500'}`}>
                  v{d.version} — {d.status}
                </span>
                {d.staffAcknowledgementRequired && d.status === 'published' && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary-100 text-primary-700">Acknowledgement required</span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-foreground-400 flex-wrap">
                {d.ownerName && <span><i className="ri-user-line mr-0.5"></i>Owner: {d.ownerName}</span>}
                {d.approvedByName && <span><i className="ri-check-line mr-0.5"></i>Approved: {d.approvedByName}</span>}
                {d.effectiveDate && <span><i className="ri-calendar-line mr-0.5"></i>Effective: {new Date(d.effectiveDate).toLocaleDateString('en-GB')}</span>}
                {d.reviewDate && (
                  <span className={new Date(d.reviewDate) < new Date() ? 'text-red-600 font-medium' : ''}>
                    <i className="ri-calendar-check-line mr-0.5"></i>Review: {new Date(d.reviewDate).toLocaleDateString('en-GB')}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
              {d.status === 'draft' && (
                <button onClick={() => handlePublish(d.id)} className="px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium hover:bg-green-700 whitespace-nowrap">
                  <i className="ri-upload-line mr-1"></i>Publish
                </button>
              )}
              {d.status === 'published' && d.staffAcknowledgementRequired && (
                <button onClick={() => handleAcknowledge(d.id)} className="px-3 py-1.5 bg-primary-500 text-background-50 rounded-md text-xs font-medium hover:bg-primary-600 whitespace-nowrap">
                  <i className="ri-check-line mr-1"></i>Acknowledge
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}