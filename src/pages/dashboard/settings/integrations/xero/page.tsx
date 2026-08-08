import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { getAccountingConnection, disconnectAccountingProvider, updateAccountingAutoSync, testXeroConnection } from '@/lib/dataClient';
import type { AccountingConnection } from '@/types/accounting';
import { PROVIDER_STATUS_LABELS, PROVIDER_STATUS_COLORS } from '@/types/accounting';

export default function XeroIntegrationPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connection, setConnection] = useState<AccountingConnection | null>(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  useEffect(() => {
    loadConnection();
  }, []);

  async function loadConnection() {
    try {
      setLoading(true);
      setError(null);
      const data = await getAccountingConnection('xero');
      setConnection(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load connection');
    } finally {
      setLoading(false);
    }
  }

  async function handleTestConnection() {
    try {
      setTesting(true);
      setTestResult(null);
      const result = await testXeroConnection();
      setTestResult(result.connected ? 'Connection successful' : 'Connection failed');
      loadConnection();
    } catch (e: any) {
      setTestResult('Connection failed: ' + e.message);
    } finally {
      setTesting(false);
    }
  }

  async function handleDisconnect() {
    if (!confirm('Disconnect Xero? Pending syncs will be paused. Already-created Xero records remain unchanged.')) return;
    try {
      await disconnectAccountingProvider('xero');
      loadConnection();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleToggleAutoSync() {
    if (!connection) return;
    try {
      const newState = connection.status === 'sync_paused';
      await updateAccountingAutoSync('xero', newState);
      loadConnection();
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (loading) return <PageLoading />;

  if (!connection || connection.status === 'not_connected' || connection.status === 'disconnected') {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <Link to="/dashboard/settings/integrations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
            <i className="ri-arrow-left-line"></i> All Integrations
          </Link>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Xero Integration</h1>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-background-100 flex items-center justify-center mx-auto mb-4">
            <i className="ri-cloud-off-line text-2xl text-foreground-500"></i>
          </div>
          <h2 className="text-lg font-semibold text-foreground-950 mb-2">Not Connected to Xero</h2>
          <p className="text-sm text-foreground-600 mb-6 max-w-md mx-auto">
            Connect your Xero organisation to sync invoices, credit notes and payments automatically.
          </p>
          <Link
            to="/dashboard/settings/integrations/xero/connect"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap"
          >
            Connect to Xero
          </Link>
        </div>
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={loadConnection} />;

  const isConnected = connection.status === 'connected' || connection.status === 'configuration_incomplete';

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <Link to="/dashboard/settings/integrations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> All Integrations
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Xero Integration</h1>
      </div>

      {/* Connection card */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-6 mb-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-accent-100 flex items-center justify-center">
              <i className="ri-cloud-line text-xl text-accent-700"></i>
            </div>
            <div>
              <h2 className="font-semibold text-foreground-950">Xero</h2>
              <span className={`inline-block mt-0.5 px-2 py-0.5 text-xs rounded-full ${PROVIDER_STATUS_COLORS[connection.status]}`}>
                {PROVIDER_STATUS_LABELS[connection.status]}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            {isConnected && (
              <>
                <button onClick={handleTestConnection} disabled={testing} className="px-3 py-1.5 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
                  {testing ? 'Testing...' : 'Test Connection'}
                </button>
                <button onClick={handleDisconnect} className="px-3 py-1.5 rounded-md bg-red-50 text-sm text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap">
                  Disconnect
                </button>
              </>
            )}
          </div>
        </div>

        {testResult && (
          <div className={`p-3 rounded-md text-sm mb-4 ${testResult.includes('successful') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {testResult}
          </div>
        )}

        {connection.externalOrganisationName && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-foreground-500">Xero Organisation</span>
              <p className="text-foreground-900 font-medium">{connection.externalOrganisationName}</p>
            </div>
            {connection.connectedAt && (
              <div>
                <span className="text-foreground-500">Connected</span>
                <p className="text-foreground-900">{new Date(connection.connectedAt).toLocaleString()}</p>
              </div>
            )}
            {connection.lastSuccessfulSyncAt && (
              <div>
                <span className="text-foreground-500">Last Successful Sync</span>
                <p className="text-foreground-900">{new Date(connection.lastSuccessfulSyncAt).toLocaleString()}</p>
              </div>
            )}
            {connection.lastAttemptedSyncAt && (
              <div>
                <span className="text-foreground-500">Last Attempted Sync</span>
                <p className="text-foreground-900">{new Date(connection.lastAttemptedSyncAt).toLocaleString()}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <Link to="/dashboard/settings/integrations/xero/mapping" className="rounded-lg border border-background-200 bg-background-50 p-4 hover:border-primary-300 transition-colors group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
              <i className="ri-settings-3-line text-lg text-primary-600"></i>
            </div>
            <div>
              <h3 className="font-medium text-foreground-950 text-sm">Account Mapping</h3>
              <p className="text-xs text-foreground-500">Sales accounts, tax rates, payment accounts</p>
            </div>
          </div>
        </Link>

        <Link to="/dashboard/accounting-sync" className="rounded-lg border border-background-200 bg-background-50 p-4 hover:border-primary-300 transition-colors group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-secondary-50 flex items-center justify-center group-hover:bg-secondary-100 transition-colors">
              <i className="ri-refresh-line text-lg text-secondary-600"></i>
            </div>
            <div>
              <h3 className="font-medium text-foreground-950 text-sm">Sync Centre</h3>
              <p className="text-xs text-foreground-500">Monitor sync jobs and retry failures</p>
            </div>
          </div>
        </Link>

        <Link to="/dashboard/settings/integrations/xero/history" className="rounded-lg border border-background-200 bg-background-50 p-4 hover:border-primary-300 transition-colors group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center group-hover:bg-accent-100 transition-colors">
              <i className="ri-history-line text-lg text-accent-600"></i>
            </div>
            <div>
              <h3 className="font-medium text-foreground-950 text-sm">Sync History</h3>
              <p className="text-xs text-foreground-500">View all past sync jobs and results</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Auto sync toggle */}
      {isConnected && (
        <div className="rounded-lg border border-background-200 bg-background-50 p-5 mb-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-foreground-950 text-sm">Automatic Sync</h3>
              <p className="text-xs text-foreground-500">Sync new invoices and credit notes automatically when issued</p>
            </div>
            <button
              onClick={handleToggleAutoSync}
              className={`relative w-12 h-6 rounded-full transition-colors ${connection.status === 'sync_paused' ? 'bg-background-300' : 'bg-primary-500'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${connection.status === 'sync_paused' ? 'left-0.5' : 'left-6.5'}`}></span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}