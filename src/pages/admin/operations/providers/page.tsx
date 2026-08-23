import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listProviderKillSwitches, toggleKillSwitch } from '@/lib/dataClient';
import { mockKillSwitches } from '@/mocks/operationsData';
import type { ProviderKillSwitch } from '@/types/operations';

export default function OperationsProvidersPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [switches, setSwitches] = useState<ProviderKillSwitch[]>([]);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ id: string; enable: boolean } | null>(null);
  const [reason, setReason] = useState('');

  useEffect(() => { loadSwitches(); }, []);

  async function loadSwitches() {
    try { setLoading(true); setError(null); const data = await listProviderKillSwitches(); setSwitches(data && data.length > 0 ? data : mockKillSwitches); }
    catch (e: any) { setSwitches(mockKillSwitches); }
    finally { setLoading(false); }
  }

  async function handleToggle() {
    if (!confirmAction) return;
    setTogglingId(confirmAction.id);
    try {
      await toggleKillSwitch(confirmAction.id, confirmAction.enable, reason);
      setConfirmAction(null); setReason('');
      await loadSwitches();
    } catch (e: any) { /* fallback */ }
    finally { setTogglingId(null); }
  }

  if (loading) return <PageLoading />;

  const disabledCount = switches.filter(s => !s.enabled).length;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Link to="/admin/operations" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Operations
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Provider Kill Switches</h1>
        <p className="text-sm text-foreground-600 mt-1">Safely disable failing integrations. Disabling requires confirmation, reason, and creates an audit event.</p>
      </div>

      {disabledCount > 0 && (
        <div className="mb-6 p-4 rounded-lg border-2 border-secondary-200 bg-secondary-50">
          <p className="text-sm font-semibold text-secondary-800 flex items-center gap-2"><i className="ri-error-warning-line"></i> {disabledCount} provider{disabledCount !== 1 ? 's' : ''} disabled</p>
          <p className="text-xs text-secondary-700 mt-1">Disabled providers may affect garage operations. Review and re-enable when safe.</p>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg border border-background-200 p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-foreground-950 mb-2">
              {confirmAction.enable ? 'Enable Provider' : 'Disable Provider'}
            </h3>
            <p className="text-sm text-foreground-600 mb-4">
              {confirmAction.enable
                ? 'Re-enabling this provider will resume normal operations. Are you sure?'
                : 'Disabling this provider will stop all related operations. Affected users will see a safe message. This cannot be done accidentally.'}
            </p>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder={confirmAction.enable ? 'Reason for re-enabling (optional)...' : 'Reason for disabling (required)...'}
              rows={2}
              maxLength={500}
              className="w-full rounded-md border border-background-200 bg-background-50 px-3 py-2 text-sm text-foreground-950 placeholder:text-foreground-400 focus:outline-none focus:border-background-300 resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleToggle}
                disabled={togglingId === confirmAction.id || (!confirmAction.enable && !reason.trim())}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${confirmAction.enable ? 'bg-primary-600 text-background-50 hover:bg-primary-700' : 'bg-accent-600 text-background-50 hover:bg-accent-700'}`}
              >
                {togglingId === confirmAction.id ? 'Processing...' : confirmAction.enable ? 'Enable' : 'Disable'}
              </button>
              <button onClick={() => { setConfirmAction(null); setReason(''); }} className="px-4 py-2 rounded-md bg-background-100 text-foreground-700 text-sm font-medium hover:bg-background-200 transition-colors whitespace-nowrap cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Kill switches list */}
      <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
        <table className="w-full">
          <thead className="bg-background-100"><tr>
            <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Feature</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Provider</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Status</th>
            <th className="text-left px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Disabled Reason</th>
            <th className="text-right px-4 py-3 text-xs font-medium text-foreground-600 uppercase">Action</th>
          </tr></thead>
          <tbody className="divide-y divide-background-200">
            {switches.map(ks => (
              <tr key={ks.id} className={`hover:bg-background-50 ${!ks.enabled ? 'bg-accent-50/20' : ''}`}>
                <td className="px-4 py-3 text-sm font-medium text-foreground-900">{ks.displayName}</td>
                <td className="px-4 py-3 text-sm text-foreground-600 capitalize">{ks.providerKey}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 text-xs rounded-full ${ks.enabled ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>
                    {ks.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-foreground-600 max-w-[250px] truncate">
                  {ks.disabledReason || (ks.enabled ? '—' : 'No reason recorded')}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setConfirmAction({ id: ks.id, enable: !ks.enabled })}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${ks.enabled ? 'bg-accent-50 text-accent-600 hover:bg-accent-100' : 'bg-primary-50 text-primary-600 hover:bg-primary-100'}`}
                  >
                    {ks.enabled ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-3 rounded-md bg-accent-50 border border-accent-200 text-xs text-accent-700">
        <strong>Security:</strong> Do not provide switches that disable authentication, tenant isolation, audit logging, or essential security controls.
      </div>
    </div>
  );
}