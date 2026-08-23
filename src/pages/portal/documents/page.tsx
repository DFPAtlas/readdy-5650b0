import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getPortalData, getPortalDocuments } from '@/lib/dataClient';
import { DOC_TYPE_LABELS } from '@/types/portal';
import Button from '@/components/base/Button';

export default function PortalDocumentsPage() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [garageId, setGarageId] = useState('');
  const [customerId, setCustomerId] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const portalData = await getPortalData();
      const gid = portalData.garages?.[0]?.id || '';
      setGarageId(gid);
      const cids = (portalData.vehicles || []).map((v: any) => v.customer_id).filter(Boolean);
      const cid = cids[0] || '';
      setCustomerId(cid);

      if (gid && cid) {
        const docs = await getPortalDocuments(gid, cid);
        setDocuments(docs || []);
      } else {
        setDocuments(portalData.documents || []);
      }
    } catch { /* fail silently */ }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-background-50">
      <header className="h-14 flex items-center justify-between px-4 md:px-6 border-b border-background-200 bg-background-50">
        <Link to="/portal" className="text-base font-bold text-foreground-950 font-heading">My Garage</Link>
      </header>
      <main className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
        <Link to="/portal" className="inline-flex items-center gap-1.5 text-sm text-foreground-500 hover:text-foreground-800 mb-5">
          <i className="ri-arrow-left-s-line" aria-hidden="true"></i> Dashboard
        </Link>

        <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Documents</h1>
        <p className="text-sm text-foreground-500 mb-6">Documents shared by your garage, including estimates, invoices, inspection photos and reports.</p>

        {loading ? (
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mt-20" />
        ) : documents.length === 0 ? (
          <div className="bg-background-50 border border-background-200 rounded-lg p-10 text-center">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mx-auto mb-3">
              <i className="ri-folder-line text-2xl" aria-hidden="true"></i>
            </div>
            <h3 className="text-base font-semibold text-foreground-800 font-heading">No documents yet</h3>
            <p className="text-sm text-foreground-500 mt-1 max-w-sm mx-auto">Documents shared by your garage will appear here — estimates, invoices, inspection reports and more.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((d: any) => (
              <div key={d.id} className="bg-background-50 border border-background-200 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                    <i className={
                      d.documentType === 'invoice' || d.document_type === 'invoice' ? 'ri-bill-line' :
                      d.documentType === 'estimate' || d.document_type === 'estimate' ? 'ri-file-text-line' :
                      d.documentType === 'inspection_photo' || d.document_type === 'inspection_photo' ? 'ri-image-line' :
                      d.documentType === 'receipt' || d.document_type === 'receipt' ? 'ri-receipt-line' :
                      'ri-file-line'
                    } aria-hidden="true"></i>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground-800">{d.displayName || d.display_name || DOC_TYPE_LABELS[d.documentType || d.document_type] || 'Document'}</p>
                    <div className="flex items-center gap-2 text-xs text-foreground-400">
                      <span>{DOC_TYPE_LABELS[d.documentType || d.document_type] || d.documentType || d.document_type}</span>
                      {(d.fileSizeBytes || d.file_size_bytes) && <span>· {(d.fileSizeBytes || d.file_size_bytes) > 1048576 ? `${((d.fileSizeBytes || d.file_size_bytes) / 1048576).toFixed(1)} MB` : `${Math.round((d.fileSizeBytes || d.file_size_bytes) / 1024)} KB`}</span>}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-foreground-400">{new Date(d.createdAt || d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}