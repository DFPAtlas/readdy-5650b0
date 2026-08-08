import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { listFleetDefectReports, updateFleetDefectStatus } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import EmptyState from '@/components/feature/EmptyState';
import type { FleetDefectReport } from '@/types/fleet';
import {
  FLEET_DEFECT_STATUS_LABELS,
  FLEET_DEFECT_SEVERITY_LABELS,
  FLEET_DEFECT_CATEGORY_LABELS,
  FLEET_DEFECT_SEVERITY_COLORS,
} from '@/types/fleet';
import { isSafetyCriticalDefect, SAFETY_CRITICAL_WARNING_MESSAGE } from '@/mocks/fleetDefectData';

type FilterTab = 'all' | 'open' | 'acknowledged' | 'in_progress' | 'resolved';

const FILTER_TABS: { key: FilterTab; label: string; icon: string }[] = [
  { key: 'all', label: 'All', icon: 'ri-list-check' },
  { key: 'open', label: 'Open', icon: 'ri-inbox-line' },
  { key: 'acknowledged', label: 'Acknowledged', icon: 'ri-thumb-up-line' },
  { key: 'in_progress', label: 'In Progress', icon: 'ri-loader-4-line' },
  { key: 'resolved', label: 'Resolved', icon: 'ri-check-double-line' },
];

const OPEN_STATUSES = ['submitted', 'acknowledged', 'awaiting_information', 'booking_requested'];
const IN_PROGRESS_STATUSES = ['booked', 'under_inspection'];
const RESOLVED_STATUSES = ['resolved', 'closed', 'rejected'];

export default function FleetDefectsPage() {
  const [defects, setDefects] = useState<FleetDefectReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('open');
  const [statusLoading, setStatusLoading] = useState<string | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      setLoading(true);
      setError('');
      const data = await listFleetDefectReports();
      setDefects(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const filteredDefects = useMemo(() => {
    switch (filterTab) {
      case 'open':
        return defects.filter(d => OPEN_STATUSES.includes(d.status));
      case 'acknowledged':
        return defects.filter(d => d.status === 'acknowledged');
      case 'in_progress':
        return defects.filter(d => IN_PROGRESS_STATUSES.includes(d.status));
      case 'resolved':
        return defects.filter(d => RESOLVED_STATUSES.includes(d.status));
      default:
        return defects;
    }
  }, [defects, filterTab]);

  const criticalCount = useMemo(
    () => defects.filter(d => isSafetyCriticalDefect(d) && OPEN_STATUSES.includes(d.status)).length,
    [defects],
  );
  const openCount = useMemo(() => defects.filter(d => OPEN_STATUSES.includes(d.status)).length, [defects]);
  const inProgressCount = useMemo(() => defects.filter(d => IN_PROGRESS_STATUSES.includes(d.status)).length, [defects]);

  async function handleUpdateStatus(defectId: string, newStatus: string) {
    try {
      setStatusLoading(defectId);
      await updateFleetDefectStatus(defectId, newStatus);
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setStatusLoading(null);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Defect Reports</h1>
          <p className="text-sm text-foreground-600 mt-1">
            {openCount} open · {criticalCount > 0 && <span className="text-red-600 font-medium">{criticalCount} safety-critical</span>}
          </p>
        </div>
      </div>

      {/* Safety-critical warning banner */}
      {criticalCount > 0 && (
        <div className="p-4 rounded-lg bg-red-50 border-2 border-red-300">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <i className="ri-alert-fill text-red-600 text-xl" aria-hidden="true"></i>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-red-800">
                {criticalCount} Safety-Critical {criticalCount === 1 ? 'Defect' : 'Defects'} Require Attention
              </h3>
              <p className="text-sm text-red-700 mt-1">{SAFETY_CRITICAL_WARNING_MESSAGE}</p>
              <p className="text-xs text-red-600 mt-2">
                Safety-critical defects are highlighted in red below. Review and act on them as a priority.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-background-100 rounded-full w-fit">
        {FILTER_TABS.map(tab => {
          const active = filterTab === tab.key;
          const count = tab.key === 'all' ? defects.length
            : tab.key === 'open' ? openCount
            : tab.key === 'acknowledged' ? defects.filter(d => d.status === 'acknowledged').length
            : tab.key === 'in_progress' ? inProgressCount
            : defects.filter(d => RESOLVED_STATUSES.includes(d.status)).length;
          return (
            <button
              key={tab.key}
              onClick={() => setFilterTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-background-50 text-foreground-900 shadow-sm'
                  : 'text-foreground-500 hover:text-foreground-700'
              }`}
            >
              <i className={`${tab.icon} text-xs`} aria-hidden="true"></i>
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? 'bg-background-200' : 'bg-background-200/50'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Defect List */}
      {!filteredDefects.length ? (
        <EmptyState
          title={filterTab === 'open' ? 'No open defects' : filterTab === 'resolved' ? 'No resolved defects yet' : 'No defect reports'}
          message={filterTab === 'open' ? 'All reported defects have been dealt with.' : 'Defect reports matching this filter will appear here.'}
        />
      ) : (
        <div className="space-y-3">
          {filteredDefects.map(d => {
            const critical = isSafetyCriticalDefect(d);
            const isOpen = OPEN_STATUSES.includes(d.status);
            const isLoading = statusLoading === d.id;

            return (
              <div
                key={d.id}
                className={`rounded-lg border p-5 ${critical && isOpen ? 'border-red-300 bg-red-50/50 ring-1 ring-red-200' : 'border-background-200 bg-background-50'}`}
              >
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div className="flex-1 min-w-0">
                    {/* Status badges */}
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {critical && isOpen && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                          <i className="ri-alert-fill text-xs" aria-hidden="true"></i> SAFETY CRITICAL
                        </span>
                      )}
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${FLEET_DEFECT_SEVERITY_COLORS[d.severity]}`}>
                        {FLEET_DEFECT_SEVERITY_LABELS[d.severity]}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        d.status === 'resolved' || d.status === 'closed' ? 'bg-green-100 text-green-800'
                        : d.status === 'rejected' ? 'bg-background-200 text-foreground-600'
                        : 'bg-background-100 text-foreground-600'
                      }`}>
                        {FLEET_DEFECT_STATUS_LABELS[d.status]}
                      </span>
                    </div>

                    {/* Vehicle & Fleet */}
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <div className="w-6 h-6 rounded-full bg-background-200 flex items-center justify-center">
                          <i className="ri-car-line text-foreground-600 text-xs" aria-hidden="true"></i>
                        </div>
                        <span className="font-medium text-foreground-900 text-sm">
                          {(d as any).vehicles?.registration || d.registration || 'Unknown'}
                        </span>
                      </div>
                      <span className="text-xs text-foreground-400">|</span>
                      <span className="text-sm font-medium text-foreground-500">
                        {FLEET_DEFECT_CATEGORY_LABELS[d.category] || d.category}
                      </span>
                      {d.fleetNumber && (
                        <>
                          <span className="text-xs text-foreground-400">|</span>
                          <span className="text-xs text-foreground-500">Fleet #{d.fleetNumber}</span>
                        </>
                      )}
                    </div>

                    {/* Business & Reporter */}
                    <div className="flex items-center gap-3 mb-2 text-xs text-foreground-500 flex-wrap">
                      {(d as any).fleet?.businessName || d.businessName ? (
                        <span className="flex items-center gap-1">
                          <i className="ri-building-4-line" aria-hidden="true"></i>
                          {(d as any).fleet?.businessName || d.businessName}
                        </span>
                      ) : null}
                      {d.reporterName && (
                        <span className="flex items-center gap-1">
                          <i className="ri-user-line" aria-hidden="true"></i>
                          {d.reporterName}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-foreground-700 leading-relaxed mb-3">{d.description}</p>

                    {/* Footer metadata */}
                    <div className="flex items-center gap-4 text-xs text-foreground-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <i className="ri-calendar-line" aria-hidden="true"></i>
                        {new Date(d.reportedAt).toLocaleDateString('en-GB', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                        {' · '}
                        {new Date(d.reportedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className={`flex items-center gap-1 ${d.vehicleDriveableAnswer ? 'text-foreground-500' : 'text-red-600 font-medium'}`}>
                        <i className={d.vehicleDriveableAnswer ? 'ri-check-line' : 'ri-close-line'} aria-hidden="true"></i>
                        {d.vehicleDriveableAnswer ? 'Driveable' : 'Not driveable'}
                      </span>
                      {d.status === 'booking_requested' && (
                        <span className="flex items-center gap-1 text-primary-600 font-medium">
                          <i className="ri-calendar-check-line" aria-hidden="true"></i>
                          Booking requested
                        </span>
                      )}
                      {d.jobId && (
                        <span className="flex items-center gap-1 text-foreground-600">
                          <i className="ri-tools-line" aria-hidden="true"></i>
                          Job #{d.jobId}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {d.status === 'submitted' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(d.id, 'acknowledged')}
                          disabled={!!statusLoading}
                          className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-sm font-medium hover:bg-amber-100 transition-colors disabled:opacity-50"
                        >
                          {isLoading ? (
                            <i className="ri-loader-4-line animate-spin" aria-hidden="true"></i>
                          ) : (
                            <i className="ri-thumb-up-line" aria-hidden="true"></i>
                          )}
                          Acknowledge
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(d.id, 'awaiting_information')}
                          disabled={!!statusLoading}
                          className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-background-200 text-foreground-600 text-sm font-medium hover:bg-background-100 transition-colors disabled:opacity-50"
                        >
                          Request Info
                        </button>
                      </>
                    )}
                    {d.status === 'acknowledged' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(d.id, 'booking_requested')}
                          disabled={!!statusLoading}
                          className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary-50 text-primary-700 border border-primary-200 text-sm font-medium hover:bg-primary-100 transition-colors disabled:opacity-50"
                        >
                          <i className="ri-calendar-check-line" aria-hidden="true"></i>
                          Arrange Booking
                        </button>
                      </>
                    )}
                    {d.status === 'awaiting_information' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(d.id, 'acknowledged')}
                          disabled={!!statusLoading}
                          className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-background-100 border border-background-200 text-foreground-600 text-sm font-medium hover:bg-background-200 transition-colors disabled:opacity-50"
                        >
                          Info Received
                        </button>
                      </>
                    )}
                    {(d.status === 'acknowledged' || d.status === 'booking_requested' || d.status === 'booked' || d.status === 'under_inspection') && (
                      <button
                        onClick={() => handleUpdateStatus(d.id, 'resolved')}
                        disabled={!!statusLoading}
                        className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-green-50 text-green-700 border border-green-200 text-sm font-medium hover:bg-green-100 transition-colors disabled:opacity-50"
                      >
                        <i className="ri-check-double-line" aria-hidden="true"></i>
                        Resolve
                      </button>
                    )}
                    {d.status !== 'closed' && d.status !== 'rejected' && (
                      <button
                        onClick={() => handleUpdateStatus(d.id, 'closed')}
                        disabled={!!statusLoading}
                        className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-background-200 text-foreground-500 text-sm font-medium hover:bg-background-100 transition-colors disabled:opacity-50"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}