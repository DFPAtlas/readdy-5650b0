import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getAdminAccountingHealth } from '@/lib/dataClient';

export default function AdminIntegrationsHealthPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    loadHealth();
  }, []);

  async function loadHealth() {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminAccountingHealth();
      setHealth(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load health status');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={loadHealth} />;
  if (!health) return null;

  const h = health as any;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Link to="/admin/integrations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Integrations Admin
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Integration Health</h1>
        <p className="text-sm text-foreground-600 mt-1">System-wide accounting integration health monitoring.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500">Total Connections</p>
          <p className="text-2xl font-bold text-foreground-950 mt-1">{h.totalConnections}</p>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500">Active</p>
          <p className="text-2xl font-bold text-primary-700 mt-1">{h.activeConnections}</p>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500">Errored</p>
          <p className="text-2xl font-bold text-accent-700 mt-1">{h.erroredConnections}</p>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <p className="text-xs text-foreground-500">Failed Items</p>
          <p className="text-2xl font-bold text-secondary-700 mt-1">{h.failedSyncItems}</p>
        </div>
      </div>

      {/* Provider breakdown */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-5">
        <h2 className="font-semibold text-foreground-950 mb-4">Provider Distribution</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-3 rounded-md bg-background-100">
            <div className="flex items-center gap-2">
              <i className="ri-cloud-line text-accent-600"></i>
              <span className="text-sm font-medium text-foreground-800">Xero</span>
            </div>
            <span className="text-lg font-bold text-foreground-950">{h.providers?.xero || 0}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-md bg-background-100 opacity-50">
            <div className="flex items-center gap-2">
              <i className="ri-bank-line text-foreground-600"></i>
              <span className="text-sm font-medium text-foreground-800">QuickBooks</span>
            </div>
            <span className="text-lg font-bold text-foreground-400">{h.providers?.quickbooks_online || 0}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-md bg-background-100 opacity-50">
            <div className="flex items-center gap-2">
              <i className="ri-calculator-line text-foreground-600"></i>
              <span className="text-sm font-medium text-foreground-800">Sage</span>
            </div>
            <span className="text-lg font-bold text-foreground-400">{h.providers?.sage || 0}</span>
          </div>
        </div>
      </div>

      {/* Sync overview */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-5">
        <h2 className="font-semibold text-foreground-950 mb-4">Sync Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between p-3 rounded-md bg-background-100">
            <span className="text-foreground-600">Total Sync Jobs</span>
            <span className="font-medium text-foreground-950">{h.totalSyncJobs || 0}</span>
          </div>
          <div className="flex justify-between p-3 rounded-md bg-background-100">
            <span className="text-foreground-600">Failed Sync Items</span>
            <span className="font-medium text-accent-700">{h.failedSyncItems || 0}</span>
          </div>
        </div>

        <div className="mt-4 p-3 rounded-md bg-accent-50 text-accent-800 text-xs">
          <strong>Note:</strong> Provider health is based on connection status only. Individual API errors are tracked in the Sync Centre.
        </div>
      </div>
    </div>
  );
}