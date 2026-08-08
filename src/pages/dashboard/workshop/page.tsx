import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listWorkshopBookings, listGarageClosures, listGarageMembers } from '@/lib/dataClient';
import type { WorkshopBooking, GarageMember, GarageClosure, WorkshopDayStats, BookingStatus } from '@/types';
import { BOOKING_STATUS_LABELS, ACTIVE_BOOKING_STATUSES } from '@/types';
import Button from '@/components/base/Button';

function statusBadge(status: BookingStatus) {
  const colors: Record<string, string> = {
    provisional: 'bg-amber-100 text-amber-800', confirmed: 'bg-emerald-100 text-emerald-800',
    arrived: 'bg-sky-100 text-sky-800', in_progress: 'bg-indigo-100 text-indigo-800',
    awaiting_parts: 'bg-orange-100 text-orange-800', ready: 'bg-teal-100 text-teal-800',
    completed: 'bg-background-200 text-foreground-600', cancelled: 'bg-red-100 text-red-700',
    no_show: 'bg-red-200 text-red-800',
  };
  return <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${colors[status] || ''}`}>{BOOKING_STATUS_LABELS[status]}</span>;
}

export default function WorkshopHome() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<WorkshopBooking[] | null>(null);
  const [members, setMembers] = useState<GarageMember[]>([]);
  const [closures, setClosures] = useState<GarageClosure[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    if (!user?.garageId) return;
    try {
      setLoading(true);
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      const [b, m, c] = await Promise.all([
        listWorkshopBookings(user.garageId, { dateFrom: `${today}T00:00:00`, dateTo: `${today}T23:59:59` }),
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

  useEffect(() => { refresh(); }, [user?.garageId]);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  }
  if (error) {
    return <div className="text-center py-20"><p className="text-red-600 mb-3">{error}</p><Button variant="secondary" onClick={refresh}>Retry</Button></div>;
  }

  const stats: WorkshopDayStats = {
    bookingsToday: bookings?.length ?? 0,
    confirmed: bookings?.filter(b => b.status === 'confirmed').length ?? 0,
    awaitingConfirmation: bookings?.filter(b => b.status === 'provisional').length ?? 0,
    arrived: bookings?.filter(b => b.status === 'arrived').length ?? 0,
    inProgress: bookings?.filter(b => b.status === 'in_progress').length ?? 0,
    ready: bookings?.filter(b => b.status === 'ready').length ?? 0,
    cancelled: bookings?.filter(b => ['cancelled', 'no_show'].includes(b.status)).length ?? 0,
    availableBays: 0,
    unassigned: bookings?.filter(b => !b.bayId && ACTIVE_BOOKING_STATUSES.includes(b.status)).length ?? 0,
  };

  const activeBookings = bookings?.filter(b => ACTIVE_BOOKING_STATUSES.includes(b.status)).sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()) ?? [];
  const conflicts = activeBookings.filter(b => !b.bayId || !b.leadTechnicianMemberId);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Workshop Diary</h1>
          <p className="mt-1 text-sm text-foreground-500">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/workshop/calendar">
            <Button variant="secondary" leadingIcon="ri-calendar-line">Calendar</Button>
          </Link>
          <Link to="/dashboard/workshop/bookings">
            <Button variant="secondary" leadingIcon="ri-list-check-2">All Bookings</Button>
          </Link>
          <Link to="/dashboard/workshop/bookings/new">
            <Button variant="primary" leadingIcon="ri-add-line">Quick Book</Button>
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {[
          { label: 'Today\'s Bookings', value: stats.bookingsToday, color: 'text-foreground-950' },
          { label: 'Confirmed', value: stats.confirmed, color: 'text-emerald-600' },
          { label: 'Awaiting Conf.', value: stats.awaitingConfirmation, color: 'text-amber-600' },
          { label: 'In Progress', value: stats.inProgress, color: 'text-indigo-600' },
          { label: 'Ready', value: stats.ready, color: 'text-teal-600' },
          { label: 'Arrived', value: stats.arrived, color: 'text-sky-600' },
          { label: 'Cancelled / NS', value: stats.cancelled, color: 'text-red-600' },
          { label: 'Unassigned', value: stats.unassigned, color: 'text-orange-600' },
        ].map(s => (
          <div key={s.label} className="bg-background-50 border border-background-200 rounded-lg p-4">
            <p className="text-2xl font-bold font-heading">{s.value}</p>
            <p className={`text-sm mt-0.5 ${s.color}`}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Conflicts */}
      {conflicts.length > 0 && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm font-semibold text-amber-800 mb-2">
            <i className="ri-alert-line mr-1" aria-hidden="true"></i>
            {conflicts.length} booking{conflicts.length > 1 ? 's' : ''} need{conflicts.length === 1 ? 's' : ''} attention
          </p>
          <ul className="space-y-1">
            {conflicts.map(b => (
              <li key={b.id} className="text-sm text-amber-700 flex items-center gap-2">
                <span className="text-xs text-foreground-500 whitespace-nowrap">{new Date(b.startsAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                <Link to={`/dashboard/workshop/bookings/${b.id}`} className="hover:underline truncate">{b.title}</Link>
                {!b.bayId && <span className="text-xs bg-amber-200 px-1.5 py-0.5 rounded">No bay</span>}
                {!b.leadTechnicianMemberId && <span className="text-xs bg-amber-200 px-1.5 py-0.5 rounded">No tech</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Today's timeline */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-foreground-950 mb-3 font-heading">Today's Timeline</h2>
        {activeBookings.length === 0 ? (
          <div className="bg-background-50 border border-background-200 rounded-lg p-8 text-center">
            <i className="ri-calendar-2-line text-3xl text-foreground-400 mb-2 block" aria-hidden="true"></i>
            <p className="text-sm text-foreground-500">No active bookings today.</p>
            <Link to="/dashboard/workshop/bookings/new" className="mt-3 inline-block"><Button variant="primary" size="sm">Quick Book</Button></Link>
          </div>
        ) : (
          <div className="space-y-2">
            {activeBookings.map(b => (
              <Link key={b.id} to={`/dashboard/workshop/bookings/${b.id}`} className="flex items-center gap-4 p-3 bg-background-50 border border-background-200 rounded-lg hover:border-background-300 transition-colors cursor-pointer">
                <span className="text-sm font-medium text-foreground-700 whitespace-nowrap w-16">
                  {new Date(b.startsAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground-900 truncate">{b.title}</p>
                  <p className="text-xs text-foreground-500 truncate">
                    {b.vehicleRegistration ?? 'No vehicle'} — {b.customerName ?? 'Unknown'}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {b.bayId && <span className="text-xs text-foreground-500 whitespace-nowrap">Bay {b.bayId}</span>}
                  {b.leadTechName && <span className="text-xs text-foreground-500 whitespace-nowrap truncate max-w-[100px]">{b.leadTechName}</span>}
                  {statusBadge(b.status)}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}