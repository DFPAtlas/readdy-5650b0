import { useState, useEffect, useCallback } from 'react';
import { getReminderReport } from '@/lib/dataClient';
import type { ReminderReportData, DatePreset } from '@/types/reports';
import { DATE_PRESET_LABELS } from '@/types/reports';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

const DATE_PRESETS: DatePreset[] = ['this_month', 'last_month', 'this_quarter', 'this_year'];
const REMINDER_LABELS: Record<string, string> = { mot: 'MOT', service: 'Service' };

function fmtMinor(v: number): string { return `£${(v / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`; }

export default function ReminderReportPage() {
  const [preset, setPreset] = useState<DatePreset>('this_month');
  const [data, setData] = useState<ReminderReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await getReminderReport({ datePreset: preset })); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <ErrorState message="No data available" onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Reminder Performance</h1>
          <p className="mt-1 text-sm text-foreground-500">MOT/service reminders, delivery, and booking conversion</p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_PRESETS.map(p => (
            <button key={p} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${preset===p?'bg-primary-500 text-background-50':'bg-background-100 text-foreground-600 hover:bg-background-200'}`}>
              {DATE_PRESET_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">MOT Reminders Due</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{data.motRemindersDue}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Service Reminders Due</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{data.serviceRemindersDue}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Messages Delivered</p>
          <p className="text-xl font-bold text-green-700 font-heading">{data.messagesDelivered}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Bounces &amp; Failures</p>
          <p className="text-xl font-bold text-red-600 font-heading">{data.bouncesAndFailures}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Booking Requests</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{data.bookingRequestsCreated}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Confirmed Bookings</p>
          <p className="text-xl font-bold text-green-700 font-heading">{data.confirmedBookings}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Reminder → Booking</p>
          <p className="text-xl font-bold text-foreground-950 font-heading">{data.reminderToBookingRate}%</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Linked Revenue</p>
          <p className="text-xl font-bold text-green-700 font-heading">{fmtMinor(data.reminderLinkedRevenueMinor)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Suppressed Contacts</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{data.suppressedContacts}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Customer Opt-outs</p>
          <p className="text-lg font-bold text-amber-600 font-heading">{data.customerOptOuts}</p>
        </div>
        <div className="p-4 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Links Opened</p>
          <p className="text-lg font-bold text-foreground-950 font-heading">{data.linksOpened}</p>
        </div>
      </div>

      {/* Reminder list */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-background-200">
          <h3 className="text-sm font-semibold text-foreground-800">Reminder Cycles</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Vehicle</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Customer</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Type</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Due Date</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Status</th>
              <th className="text-center px-4 py-3 font-medium text-foreground-600">Booking</th>
            </tr></thead>
            <tbody>
              {data.reminders?.map((r, i) => (
                <tr key={i} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                  <td className="px-4 py-3 font-medium text-foreground-800">{r.vehicleRegistration || '—'}</td>
                  <td className="px-4 py-3 text-foreground-600">{r.customerName || '—'}</td>
                  <td className="px-4 py-3 text-center"><span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-secondary-100 text-secondary-700">{REMINDER_LABELS[r.reminderType] || r.reminderType}</span></td>
                  <td className="px-4 py-3 text-foreground-600">{r.targetDate?.slice(0,10) || '—'}</td>
                  <td className="px-4 py-3 text-center"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${r.status==='sent'?'bg-green-100 text-green-700':r.status==='suppressed'?'bg-background-200 text-foreground-500':'bg-amber-100 text-amber-700'}`}>{r.status}</span></td>
                  <td className="px-4 py-3 text-center">{r.bookingCreated ? <i className="ri-check-line text-green-600"></i> : <span className="text-foreground-300">—</span>}</td>
                </tr>
              ))}
              {(!data.reminders || data.reminders.length === 0) && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-foreground-400">No reminder cycles found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}