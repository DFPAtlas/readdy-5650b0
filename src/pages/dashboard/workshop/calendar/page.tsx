import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listWorkshopBookings, listGarageMembers, listGarageClosures } from '@/lib/dataClient';
import type { WorkshopBooking, GarageMember, GarageClosure, BookingStatus } from '@/types';
import { BOOKING_STATUS_LABELS, SERVICE_TYPE_LABELS, ACTIVE_BOOKING_STATUSES } from '@/types';
import Button from '@/components/base/Button';

type ViewMode = 'day' | 'working_week' | 'week' | 'list';

function statusDot(status: BookingStatus) {
  const colors: Record<string, string> = {
    provisional: 'bg-amber-400', confirmed: 'bg-emerald-500', arrived: 'bg-sky-500',
    in_progress: 'bg-indigo-500', awaiting_parts: 'bg-orange-500', ready: 'bg-teal-500',
    completed: 'bg-foreground-400', cancelled: 'bg-red-500', no_show: 'bg-red-600',
  };
  return <span className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${colors[status] || ''}`} title={BOOKING_STATUS_LABELS[status]} />;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

export default function WorkshopCalendar() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<WorkshopBooking[] | null>(null);
  const [members, setMembers] = useState<GarageMember[]>([]);
  const [closures, setClosures] = useState<GarageClosure[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [currentDate, setCurrentDate] = useState(new Date());

  async function refresh() {
    if (!user?.garageId) return;
    try {
      setLoading(true); setError(null);
      const dates = getViewDateRange();
      const [b, m, c] = await Promise.all([
        listWorkshopBookings(user.garageId, { dateFrom: dates.from, dateTo: dates.to }),
        listGarageMembers(user.garageId),
        listGarageClosures(user.garageId),
      ]);
      setBookings(b);
      setMembers(m.filter(x => x.status === 'active'));
      setClosures(c);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [user?.garageId, viewMode, currentDate.getTime()]);

  function getViewDateRange() {
    const d = new Date(currentDate);
    if (viewMode === 'day') {
      const s = d.toISOString().split('T')[0];
      return { from: `${s}T00:00:00`, to: `${s}T23:59:59` };
    }
    const dow = d.getDay();
    const startOfWeek = new Date(d);
    if (viewMode === 'working_week') {
      startOfWeek.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1)); // Monday
    } else {
      startOfWeek.setDate(d.getDate() - dow); // Sunday
    }
    const numDays = viewMode === 'working_week' ? 5 : 7;
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + numDays);
    return { from: startOfWeek.toISOString().split('T')[0] + 'T00:00:00', to: endOfWeek.toISOString().split('T')[0] + 'T23:59:59' };
  }

  function navigateDate(dir: number) {
    const d = new Date(currentDate);
    if (viewMode === 'day') d.setDate(d.getDate() + dir);
    else d.setDate(d.getDate() + (dir * (viewMode === 'working_week' ? 5 : 7)));
    setCurrentDate(d);
  }

  const dayColumns = useMemo(() => {
    if (viewMode === 'list') return null;
    const d = new Date(currentDate);
    const days: Date[] = [];
    const numDays = viewMode === 'day' ? 1 : viewMode === 'working_week' ? 5 : 7;
    if (viewMode === 'day') { days.push(d); return days; }
    const dow = d.getDay();
    const start = new Date(d);
    start.setDate(d.getDate() - (viewMode === 'working_week' ? (dow === 0 ? 6 : dow - 1) : dow));
    for (let i = 0; i < numDays; i++) {
      const cd = new Date(start);
      cd.setDate(start.getDate() + i);
      days.push(cd);
    }
    return days;
  }, [viewMode, currentDate]);

  const activeBookings = useMemo(() => bookings?.filter(b => ACTIVE_BOOKING_STATUSES.includes(b.status)) ?? [], [bookings]);
  const allBookings = bookings ?? [];

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  }
  if (error) {
    return <div className="text-center py-20"><p className="text-red-600 mb-3">{error}</p><Button variant="secondary" onClick={refresh}>Retry</Button></div>;
  }

  const dateLabel = viewMode === 'day'
    ? currentDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : `${formatDate(dayColumns![0].toISOString())} – ${formatDate(dayColumns![dayColumns!.length - 1].toISOString())}`;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Calendar</h1>
          <p className="mt-1 text-sm text-foreground-500">{dateLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/dashboard/workshop"><Button variant="secondary" size="sm" leadingIcon="ri-arrow-left-line">Diary</Button></Link>
          <Link to="/dashboard/workshop/bookings/new"><Button variant="primary" size="sm" leadingIcon="ri-add-line">Quick Book</Button></Link>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-1 bg-background-100 rounded-lg p-1">
          <button onClick={() => navigateDate(-1)} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-200 text-foreground-600" aria-label="Previous"><i className="ri-arrow-left-s-line"></i></button>
          <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1.5 text-sm font-medium text-foreground-700 hover:bg-background-200 rounded-md whitespace-nowrap">Today</button>
          <button onClick={() => navigateDate(1)} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-200 text-foreground-600" aria-label="Next"><i className="ri-arrow-right-s-line"></i></button>
        </div>
        <div className="flex items-center gap-1 bg-background-100 rounded-lg p-1">
          {(['day', 'working_week', 'week', 'list'] as ViewMode[]).map(v => (
            <button key={v} onClick={() => setViewMode(v)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap transition-colors ${viewMode === v ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-600 hover:bg-background-200'}`}>
              {v === 'working_week' ? 'Work Week' : v === 'day' ? 'Day' : v === 'week' ? 'Week' : 'List'}
            </button>
          ))}
        </div>
      </div>

      {/* List View */}
      {viewMode === 'list' && (
        <div className="space-y-2">
          {allBookings.length === 0 ? (
            <div className="text-center py-12 bg-background-50 border border-background-200 rounded-lg">
              <p className="text-sm text-foreground-500">No bookings in this range.</p>
            </div>
          ) : (
            allBookings.map(b => (
              <Link key={b.id} to={`/dashboard/workshop/bookings/${b.id}`} className="flex items-center gap-4 p-3 bg-background-50 border border-background-200 rounded-lg hover:border-background-300 transition-colors">
                <div className="flex items-center gap-2 w-28 flex-shrink-0">
                  {statusDot(b.status)}
                  <span className="text-sm font-medium text-foreground-700 whitespace-nowrap">{formatDate(b.startsAt)}</span>
                </div>
                <span className="text-sm text-foreground-600 whitespace-nowrap w-20">{formatTime(b.startsAt)} – {formatTime(b.endsAt)}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground-900 truncate">{b.title}</p>
                  <p className="text-xs text-foreground-500 truncate">{b.vehicleRegistration || 'No vehicle'} — {b.customerName}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs text-foreground-500 whitespace-nowrap">{SERVICE_TYPE_LABELS[b.serviceType]}</span>
                  {b.bayId && <span className="text-xs text-foreground-500">Bay {b.bayId}</span>}
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {/* Day/Week Grid */}
      {viewMode !== 'list' && dayColumns && (
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            <div className={`grid ${viewMode === 'day' ? 'grid-cols-1' : 'grid-cols-5 md:grid-cols-5'}`}>
              {dayColumns.map((day, i) => {
                const dayStr = day.toISOString().split('T')[0];
                const dayBookings = activeBookings.filter(b => b.startsAt.startsWith(dayStr));
                const isToday = day.toDateString() === new Date().toDateString();
                return (
                  <div key={i} className={`border-r border-background-200 last:border-r-0`}>
                    <div className={`p-2 text-center border-b border-background-200 ${isToday ? 'bg-primary-50' : ''}`}>
                      <p className="text-xs font-semibold text-foreground-700">{day.toLocaleDateString('en-GB', { weekday: 'short' })}</p>
                      <p className={`text-lg font-bold font-heading ${isToday ? 'text-primary-600' : 'text-foreground-900'}`}>{day.getDate()}</p>
                    </div>
                    <div className="p-1 space-y-1 min-h-[400px]">
                      {dayBookings.length === 0 ? (
                        <p className="text-xs text-foreground-400 text-center py-4">No bookings</p>
                      ) : (
                        dayBookings.map(b => (
                          <Link key={b.id} to={`/dashboard/workshop/bookings/${b.id}`} className="block p-2 bg-background-50 border border-background-200 rounded hover:border-primary-300 transition-colors">
                            <div className="flex items-center gap-1.5 mb-1">
                              {statusDot(b.status)}
                              <span className="text-xs font-medium text-foreground-700 truncate">{formatTime(b.startsAt)}</span>
                            </div>
                            <p className="text-xs font-medium text-foreground-900 truncate mb-0.5">{b.title}</p>
                            <p className="text-xs text-foreground-500 truncate">{b.vehicleRegistration || 'No vehicle'}</p>
                            <div className="flex items-center gap-1 mt-1">
                              {b.bayId && <span className="text-[10px] text-foreground-500 bg-background-100 px-1 py-0.5 rounded">B{b.bayId}</span>}
                              {b.leadTechName && <span className="text-[10px] text-foreground-500 bg-background-100 px-1 py-0.5 rounded truncate max-w-[60px]">{b.leadTechName}</span>}
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}