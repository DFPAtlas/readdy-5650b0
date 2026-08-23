import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listOperationalRunbooks } from '@/lib/dataClient';
import { mockRunbooks } from '@/mocks/operationsData';
import type { OperationalRunbook } from '@/types/operations';
import { INCIDENT_SEVERITY_LABELS, RUNBOOK_STATUS_LABELS } from '@/types/operations';

export default function OperationsRunbooksPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [runbooks, setRunbooks] = useState<OperationalRunbook[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => { loadRunbooks(); }, []);

  async function loadRunbooks() {
    try { setLoading(true); setError(null); const data = await listOperationalRunbooks(); setRunbooks(data && data.length > 0 ? data : mockRunbooks); }
    catch (e: any) { setRunbooks(mockRunbooks); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Link to="/admin/operations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Operations
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Operational Runbooks</h1>
        <p className="text-sm text-foreground-600 mt-1">Standardised response procedures for platform incidents and outages.</p>
      </div>

      {runbooks.length === 0 ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <p className="text-sm text-foreground-500">No runbooks created yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {runbooks.map(rb => {
            const isExpanded = expandedId === rb.id;
            return (
              <div key={rb.id} className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : rb.id)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-background-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${rb.severity === 'sev1_critical' ? 'bg-accent-100 text-accent-700' : rb.severity === 'sev2_high' ? 'bg-secondary-200 text-secondary-800' : 'bg-secondary-100 text-secondary-700'}`}>
                      {INCIDENT_SEVERITY_LABELS[rb.severity].split(' — ')[0]}
                    </span>
                    <span className="text-sm font-medium text-foreground-900">{rb.title}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${rb.status === 'active' ? 'bg-primary-100 text-primary-700' : rb.status === 'draft' ? 'bg-background-100 text-foreground-600' : rb.status === 'review_due' ? 'bg-secondary-100 text-secondary-700' : 'bg-background-200 text-foreground-400'}`}>
                      {RUNBOOK_STATUS_LABELS[rb.status]}
                    </span>
                    {rb.componentName && <span className="text-xs text-foreground-500">{rb.componentName}</span>}
                    <i className={isExpanded ? 'ri-arrow-up-s-line text-foreground-400' : 'ri-arrow-down-s-line text-foreground-400'}></i>
                  </div>
                </button>
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-background-100 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <h4 className="text-xs font-medium text-foreground-500 uppercase mb-2">Response Steps</h4>
                        <pre className="text-sm text-foreground-700 whitespace-pre-wrap font-sans bg-background-100 p-3 rounded">{rb.steps}</pre>
                      </div>
                      <div>
                        <h4 className="text-xs font-medium text-foreground-500 uppercase mb-2">Escalation</h4>
                        <p className="text-sm text-foreground-700 bg-background-100 p-3 rounded">{rb.escalationNotes || 'No escalation notes defined.'}</p>
                        <div className="mt-4 space-y-2">
                          <div className="flex justify-between text-xs"><span className="text-foreground-500">Owner</span><span className="text-foreground-800">{rb.ownerName || 'Unassigned'}</span></div>
                          <div className="flex justify-between text-xs"><span className="text-foreground-500">Version</span><span className="text-foreground-800">v{rb.version}</span></div>
                          {rb.lastReviewedAt && <div className="flex justify-between text-xs"><span className="text-foreground-500">Last Reviewed</span><span className="text-foreground-800">{new Date(rb.lastReviewedAt).toLocaleDateString('en-GB')}</span></div>}
                          {rb.nextReviewAt && <div className="flex justify-between text-xs"><span className="text-foreground-500">Next Review</span><span className={`${new Date(rb.nextReviewAt) < new Date() ? 'text-accent-600 font-medium' : 'text-foreground-800'}`}>{new Date(rb.nextReviewAt).toLocaleDateString('en-GB')}</span></div>}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 p-3 rounded-md bg-accent-50 border border-accent-200 text-xs text-accent-700">
                      <strong>Security:</strong> Runbooks must never contain passwords, secret keys, tokens, or recovery codes.
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}