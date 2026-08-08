import { useState, useEffect, useCallback } from 'react';
import { getTechnicianReport } from '@/lib/dataClient';
import type { TechnicianReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['today', 'this_week', 'this_month', 'last_month'];

export default function TechnicianReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [data, setData] = useState<TechnicianReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getTechnicianReport({ datePreset: preset })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Technician Productivity</h1>
          <p className="mt-1 text-sm text-foreground-500">Assigned jobs, clocked time, and completion rates</p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
              {DATE_PRESET_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6 p-4 bg-background-50 border border-background-200/70 rounded-lg">
        <p className="text-sm text-foreground-600 italic">{data.disclaimer}</p>
      </div>

      {data.technicians.length === 0 ? (
        <div className="p-8 bg-background-50 border border-background-200/70 rounded-lg text-center text-sm text-foreground-400">No technicians found with activity in this period.</div>
      ) : (
        <div className="space-y-5">
          {data.technicians.map(tech => (
            <div key={tech.memberId} className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-background-100 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground-900">{tech.memberName}</h3>
                <span className="text-xs text-foreground-500">{tech.completedJobs}/{tech.assignedJobs} jobs completed</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-0">
                <div className="p-4 border-r border-b border-background-100">
                  <p className="text-xs text-foreground-500">Productive Time</p>
                  <p className="text-lg font-bold text-foreground-950 font-heading">{Math.round(tech.clockedProductiveMinutes / 60)}h {tech.clockedProductiveMinutes % 60}m</p>
                </div>
                <div className="p-4 border-r border-b border-background-100">
                  <p className="text-xs text-foreground-500">Estimated Time</p>
                  <p className="text-lg font-bold text-foreground-950 font-heading">{Math.round(tech.estimatedLabourMinutes / 60)}h {tech.estimatedLabourMinutes % 60}m</p>
                </div>
                <div className="p-4 border-r border-b border-background-100">
                  <p className="text-xs text-foreground-500">Actual vs Est</p>
                  <p className={`text-lg font-bold font-heading ${tech.actualVsEstimatedPercent > 100 ? 'text-red-600' : 'text-green-600'}`}>{tech.actualVsEstimatedPercent}%</p>
                </div>
                <div className="p-4 border-b border-background-100">
                  <p className="text-xs text-foreground-500">First-Time Complete</p>
                  <p className="text-lg font-bold text-foreground-950 font-heading">{tech.firstTimeCompletionPercent}%</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-0">
                <div className="p-4 border-r border-background-100">
                  <p className="text-xs text-foreground-500">Outstanding Jobs</p>
                  <p className="text-sm font-semibold text-foreground-800">{tech.outstandingJobCards}</p>
                </div>
                <div className="p-4 border-r border-background-100">
                  <p className="text-xs text-foreground-500">Inspections</p>
                  <p className="text-sm font-semibold text-foreground-800">{tech.inspectionsCompleted}</p>
                </div>
                <div className="p-4 border-r border-background-100">
                  <p className="text-xs text-foreground-500">Findings Raised</p>
                  <p className="text-sm font-semibold text-foreground-800">{tech.findingsRaised}</p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-foreground-500">Rework Flags</p>
                  <p className={`text-sm font-semibold ${tech.reworkCount > 0 ? 'text-red-600' : 'text-foreground-800'}`}>{tech.reworkCount}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}