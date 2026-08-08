import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getReceptionistDashboard, getReceptionistEntitlement, requestReceptionistTrial } from '@/lib/dataClient';
import type { ReceptionistDashboardData, GarageEntitlement, CallSession } from '@/types';
import { CALL_STATUS_LABELS, CALL_OUTCOME_LABELS, OPERATING_MODE_LABELS, RECEPTIONIST_STATUS_LABELS } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function ReceptionistDashboard() {
  const [data, setData] = useState<ReceptionistDashboardData | null>(null);
  const [entitlement, setEntitlement] = useState<GarageEntitlement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [dashboard, ent] = await Promise.all([
          getReceptionistDashboard(),
          getReceptionistEntitlement().catch(() => null),
        ]);
        setData(dashboard);
        setEntitlement(ent);
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleRequestTrial() {
    setRequesting(true);
    try {
      await requestReceptionistTrial();
      const ent = await getReceptionistEntitlement().catch(() => null);
      setEntitlement(ent);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setRequesting(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const { stats, settings, recentCalls } = data || { stats: { todayTotal: 0, answered: 0, missed: 0, bookingsCreated: 0, openEscalations: 0 }, settings: null, recentCalls: [] };

  function getStatusBanner(): { key: string; label: string; color: string } {
    if (!entitlement || (entitlement.status !== 'active' && entitlement.status !== 'trial')) {
      return { key: 'suspended', label: 'No active entitlement — request trial below', color: 'bg-amber-50 border-amber-300 text-amber-800' };
    }
    if (entitlement.status === 'trial' && entitlement.trialEndsAt && new Date(entitlement.trialEndsAt) < new Date()) {
      return { key: 'trial_expired', label: 'Trial expired — contact support', color: 'bg-red-50 border-red-300 text-red-800' };
    }
    if (!settings?.enabled) {
      return { key: 'setup_incomplete', label: 'Receptionist is disabled — enable in settings', color: 'bg-background-100 border-background-300 text-foreground-700' };
    }
    if (!settings?.phone_number_configured) {
      return { key: 'setup_incomplete', label: 'No phone number configured — add one in settings', color: 'bg-amber-50 border-amber-300 text-amber-800' };
    }
    if (settings.operatingMode === 'off') {
      return { key: 'setup_incomplete', label: 'Operating mode is Off — change in settings', color: 'bg-background-100 border-background-300 text-foreground-700' };
    }
    return { key: 'ready', label: 'Ready', color: 'bg-green-50 border-green-300 text-green-800' };
  }

  const banner = getStatusBanner();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">AI Receptionist</h1>
          <p className="text-sm text-foreground-600 mt-1">Monitor calls, bookings, and escalations</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard/receptionist/test" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md border border-background-200 text-foreground-700 hover:bg-background-100 transition-colors whitespace-nowrap">
            <i className="ri-flask-line"></i>Test Simulator
          </Link>
          <Link to="/dashboard/settings/receptionist" className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-primary-500 text-background-50 hover:bg-primary-600 transition-colors whitespace-nowrap">
            <i className="ri-settings-3-line"></i>Settings
          </Link>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${banner.color} text-sm`}>
        <div className={`w-2.5 h-2.5 rounded-full ${banner.key === 'ready' ? 'bg-green-500' : banner.key === 'setup_incomplete' ? 'bg-foreground-400' : 'bg-amber-500'}`} />
        <span className="font-medium">{banner.label}</span>
        {banner.key === 'ready' && settings && (
          <span className="text-foreground-500">— {OPERATING_MODE_LABELS[settings.operatingMode]}</span>
        )}
      </div>

      {/* Entitlement CTA */}
      {(!entitlement || (entitlement.status !== 'active' && entitlement.status !== 'trial')) && (
        <div className="bg-accent-50 border border-accent-200 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-accent-100 flex items-center justify-center flex-shrink-0">
              <i className="ri-robot-2-line text-accent-600 text-xl"></i>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground-950 font-heading">Activate AI Receptionist</h3>
              <p className="text-sm text-foreground-600 mt-1">Start a 14-day free trial to test the AI receptionist with your garage. No payment required.</p>
              <button
                onClick={handleRequestTrial}
                disabled={requesting}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-accent-500 text-background-50 font-medium text-sm hover:bg-accent-600 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                <i className="ri-rocket-line"></i>
                {requesting ? 'Activating...' : 'Start 14-Day Free Trial'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trial info */}
      {entitlement?.status === 'trial' && (
        <div className="bg-accent-50 border border-accent-200 rounded-lg px-4 py-3 text-sm text-accent-800">
          <i className="ri-information-line mr-2"></i>
          Trial active — expires {entitlement.trialEndsAt ? new Date(entitlement.trialEndsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'soon'}. Contact support to subscribe.
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Calls Today" value={stats.todayTotal} icon="ri-phone-line" color="text-primary-600" bg="bg-primary-50" />
        <StatCard label="Answered" value={stats.answered} icon="ri-check-double-line" color="text-green-600" bg="bg-green-50" />
        <StatCard label="Missed" value={stats.missed} icon="ri-close-circle-line" color="text-red-600" bg="bg-red-50" />
        <StatCard label="Bookings" value={stats.bookingsCreated} icon="ri-calendar-check-line" color="text-accent-600" bg="bg-accent-50" />
        <StatCard label="Escalations" value={stats.openEscalations} icon="ri-alert-line" color={stats.openEscalations > 0 ? 'text-red-600' : 'text-foreground-500'} bg={stats.openEscalations > 0 ? 'bg-red-50' : 'bg-background-100'} />
      </div>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-3">
        <QuickLink to="/dashboard/receptionist/calls" icon="ri-history-line" label="Call History" />
        <QuickLink to="/dashboard/receptionist/knowledge" icon="ri-book-open-line" label="Knowledge Base" />
        <QuickLink to="/dashboard/receptionist/actions" icon="ri-tools-line" label="Escalations" />
        <QuickLink to="/dashboard/receptionist/test" icon="ri-flask-line" label="Test Simulator" />
      </div>

      {/* Recent Calls */}
      <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-background-200">
          <h2 className="text-base font-semibold text-foreground-950 font-heading">Recent Calls</h2>
          <Link to="/dashboard/receptionist/calls" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-50">
              <tr className="border-b border-background-200">
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Caller</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Status</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Outcome</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Duration</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Time</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-foreground-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody>
              {recentCalls.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-foreground-500">No calls yet today</td>
                </tr>
              ) : (
                recentCalls.slice(0, 10).map((call: CallSession) => (
                  <tr key={call.id} className="border-b border-background-100 hover:bg-background-50">
                    <td className="px-5 py-3 font-medium text-foreground-900">{call.callerNumberNormalised || 'Unknown'}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">
                        {CALL_STATUS_LABELS[call.status] || call.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {call.outcome ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">
                          {CALL_OUTCOME_LABELS[call.outcome] || call.outcome}
                        </span>
                      ) : <span className="text-foreground-400">—</span>}
                    </td>
                    <td className="px-5 py-3 text-foreground-600">{call.durationSeconds ? `${Math.floor(call.durationSeconds / 60)}m ${call.durationSeconds % 60}s` : '—'}</td>
                    <td className="px-5 py-3 text-foreground-600">{call.startedAt ? new Date(call.startedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                    <td className="px-5 py-3 text-right">
                      <Link to={`/dashboard/receptionist/calls/${call.id}`} className="text-primary-600 hover:text-primary-700 text-xs font-medium whitespace-nowrap">View</Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, bg }: { label: string; value: number; icon: string; color: string; bg: string }) {
  return (
    <div className="bg-background-50 border border-background-200 rounded-xl p-4">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center`}>
          <i className={`${icon} ${color} text-lg`}></i>
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground-950 font-heading">{value}</p>
          <p className="text-xs text-foreground-500">{label}</p>
        </div>
      </div>
    </div>
  );
}

function QuickLink({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-background-200 bg-background-50 text-sm font-medium text-foreground-700 hover:bg-background-100 hover:border-background-300 transition-colors whitespace-nowrap">
      <i className={icon}></i>
      {label}
    </Link>
  );
}