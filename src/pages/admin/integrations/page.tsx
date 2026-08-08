import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getAdminAllConnections } from '@/lib/dataClient';
import type { AccountingConnection } from '@/types/accounting';
import { PROVIDER_LABELS, PROVIDER_STATUS_LABELS, PROVIDER_STATUS_COLORS } from '@/types/accounting';

export default function AdminIntegrationsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connections, setConnections] = useState<AccountingConnection[]>([]);

  useEffect(() => {
    loadConnections();
  }, []);

  async function loadConnections() {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminAllConnections();
      setConnections(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load connections');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadConnections} />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Integration Administration</h1>
          <p className="text-sm text-foreground-600 mt-1">Monitor all accounting integrations across garages.</p>
        </div>
        <Link to="/admin/integrations/health" className="flex items-center gap-2 px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
          <i className="ri-heart-pulse-line"></i> System Health
        </Link>
      </div>

      {connections.length === 0 ? (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-background-100 flex items-center justify-center mx-auto mb-3">
            <i className="ri-plug-line text-2xl text-foreground-400"></i>
          </div>
          <p className="text-foreground-600 text-sm">No accounting connections exist yet.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <table className="w-full">
            <thead className="bg-background-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Garage</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Provider</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Organisation</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Last Sync</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              {connections.map((conn: any) => (
                <tr key={conn.id} className="hover:bg-background-50">
                  <td className="px-4 py-3 text-sm text-foreground-800">{conn.garageName || conn.garage_id}</td>
                  <td className="px-4 py-3 text-sm text-foreground-700">{PROVIDER_LABELS[conn.provider]}</td>
                  <td className="px-4 py-3 text-sm text-foreground-700">{conn.external_organisation_name || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${PROVIDER_STATUS_COLORS[conn.status]}`}>
                      {PROVIDER_STATUS_LABELS[conn.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-600 whitespace-nowrap">
                    {conn.last_successful_sync_at ? new Date(conn.last_successful_sync_at).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/dashboard/settings/integrations/${conn.provider}`}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}