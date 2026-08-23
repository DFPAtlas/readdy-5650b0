import { useState, useEffect, useCallback } from 'react';
import { adminGetAIHealth, adminPauseGarageAI, adminResumeGarageAI, adminGetAISafetyReports } from '@/lib/dataClient';
import type { AIAdminHealth } from '@/types/aiAssistant';

type AdminTab = 'overview' | 'garages' | 'safety';

export default function AdminAIOperationsPage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [health, setHealth] = useState<AIAdminHealth | null>(null);
  const [safetyReports, setSafetyReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [h, s] = await Promise.all([adminGetAIHealth(), adminGetAISafetyReports()]);
      setHealth(h);
      setSafetyReports(s || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function handlePause(garageId: string) {
    try { await adminPauseGarageAI(garageId); loadData(); } catch (e: any) { setError(e.message); }
  }

  async function handleResume(garageId: string) {
    try { await adminResumeGarageAI(garageId); loadData(); } catch (e: any) { setError(e.message); }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-50 flex items-center justify-center">
        <div className="text-foreground-500"><i className="ri-loader-4-line animate-spin mr-2"></i>Loading AI operations...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-50">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-foreground-900">AI Operations</h1>
            <p className="text-sm text-foreground-500">Provider health, usage monitoring, safety reports</p>
          </div>
          <button onClick={loadData} className="text-sm text-foreground-500 hover:text-foreground-700 cursor-pointer whitespace-nowrap">
            <i className="ri-refresh-line mr-1"></i>Refresh
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-accent-50 text-accent-700 rounded-lg text-sm">{error}</div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-background-100 rounded-full p-1 w-fit">
          {(['overview','garages','safety'] as AdminTab[]).map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap cursor-pointer transition-colors ${tab === t ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-500 hover:text-foreground-700'}`}>
              {t === 'overview' ? 'Overview' : t === 'garages' ? 'By Garage' : 'Safety Reports'}
            </button>
          ))}
        </div>

        {tab === 'overview' && health && (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-background-50 border border-background-200/70 rounded-xl p-4">
                <div className="text-xs text-foreground-500">Active Garages</div>
                <div className="text-2xl font-semibold text-foreground-900">{health.activeGarages}</div>
              </div>
              <div className="bg-background-50 border border-background-200/70 rounded-xl p-4">
                <div className="text-xs text-foreground-500">Requests (24h)</div>
                <div className="text-2xl font-semibold text-foreground-900">{health.totalRequests}</div>
              </div>
              <div className="bg-background-50 border border-background-200/70 rounded-xl p-4">
                <div className="text-xs text-foreground-500">Success Rate</div>
                <div className="text-2xl font-semibold text-foreground-900">{health.successRate}%</div>
              </div>
              <div className="bg-background-50 border border-background-200/70 rounded-xl p-4">
                <div className="text-xs text-foreground-500">Est. Cost (24h)</div>
                <div className="text-2xl font-semibold text-foreground-900">{(health.totalCostMinor / 100).toFixed(2)}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-primary-50 border border-primary-200/50 rounded-xl p-4">
                <div className="text-xs text-primary-700">Success</div>
                <div className="text-xl font-semibold text-primary-800">{health.successCount}</div>
              </div>
              <div className="bg-accent-50 border border-accent-200/50 rounded-xl p-4">
                <div className="text-xs text-accent-700">Errors</div>
                <div className="text-xl font-semibold text-accent-800">{health.errorCount}</div>
              </div>
              <div className="bg-accent-50 border border-accent-200/50 rounded-xl p-4">
                <div className="text-xs text-accent-700">Slow ({'>'}10s)</div>
                <div className="text-xl font-semibold text-accent-800">{health.slowCount}</div>
              </div>
              <div className="bg-background-50 border border-background-200/70 rounded-xl p-4">
                <div className="text-xs text-foreground-500">Providers</div>
                <div className="text-xl font-semibold text-foreground-900">{health.providers}</div>
              </div>
            </div>
          </>
        )}

        {tab === 'garages' && health && (
          <div className="bg-background-50 border border-background-200/70 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-background-200/70 bg-background-100">
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Garage</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Requests</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Tokens</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Cost (GBP)</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-500">Errors</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium text-foreground-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(health.byGarage).map(([garageId, data]: [string, any]) => (
                  <tr key={garageId} className="border-b border-background-100/50 hover:bg-background-50">
                    <td className="px-4 py-2.5 text-foreground-900 font-mono text-xs">{garageId.slice(0, 8)}...</td>
                    <td className="px-4 py-2.5 text-foreground-700">{data.requests}</td>
                    <td className="px-4 py-2.5 text-foreground-700">{data.tokens.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-foreground-700">{(data.cost / 100).toFixed(2)}</td>
                    <td className="px-4 py-2.5">
                      {data.errors > 0 ? <span className="text-accent-600">{data.errors}</span> : <span className="text-primary-600">0</span>}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button onClick={() => handlePause(garageId)} className="text-xs text-accent-600 hover:text-accent-800 cursor-pointer whitespace-nowrap mr-2">Pause</button>
                      <button onClick={() => handleResume(garageId)} className="text-xs text-primary-600 hover:text-primary-800 cursor-pointer whitespace-nowrap">Resume</button>
                    </td>
                  </tr>
                ))}
                {Object.keys(health.byGarage).length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-foreground-400 text-sm">No garage activity today</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'safety' && (
          <div className="space-y-4">
            <p className="text-sm text-foreground-500">Messages flagged as safety concerns by users</p>
            {safetyReports.length === 0 ? (
              <div className="bg-background-50 border border-background-200/70 rounded-xl p-8 text-center text-foreground-400 text-sm">No safety reports</div>
            ) : (
              safetyReports.map((r: any) => (
                <div key={r.id} className="bg-accent-50 border border-accent-200/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <i className="ri-alert-line text-accent-600"></i>
                    <span className="text-sm font-medium text-accent-800">Safety Report</span>
                    <span className="text-xs text-accent-500 ml-auto">{new Date(r.safety_reported_at).toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-foreground-500 mb-2">Garage: {r.garage_id.slice(0, 8)}... | Conversation: {r.conversation_id?.slice(0, 8)}...</div>
                  <div className="text-sm text-foreground-900 bg-white rounded-lg p-3 max-h-32 overflow-y-auto whitespace-pre-wrap">{r.content}</div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}