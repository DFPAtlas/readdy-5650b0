import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listWorkshopBookings } from '@/lib/dataClient';
import type { WorkshopBooking, BookingStatus, ServiceType } from '@/types';
import { BOOKING_STATUS_LABELS, SERVICE_TYPE_LABELS, BOOKING_STATUSES, SERVICE_TYPES, PRIORITY_LABELS } from '@/types';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';

function statusBadge(status: BookingStatus) {
  const colors: Record<string, string> = {
    provisional: 'bg-amber-100 text-amber-800', confirmed: 'bg-emerald-100 text-emerald-800',
    arrived: 'bg-sky-100 text-sky-800', in_progress: 'bg-indigo-100 text-indigo-800',
    awaiting_parts: 'bg-orange-100 text-orange-800', ready: 'bg-teal-100 text-teal-800',
    completed: 'bg-background-200 text-foreground-600', cancelled: 'bg-red-100 text-red-700',
    no_show: 'bg-red-200 text-red-800',
  };
  return <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full whitespace-nowrap ${colors[status] || ''}`}>{BOOKING_STATUS_LABELS[status]}</span>;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' +
    new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export default function BookingsList() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<WorkshopBooking[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [serviceFilter, setServiceFilter] = useState<string>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  async function refresh() {
    if (!user?.garageId) return;
    try {
      setLoading(true); setError(null);
      const filters: any = {};
      if (statusFilter) filters.status = statusFilter;
      if (serviceFilter) filters.serviceType = serviceFilter;
      if (dateFrom) filters.dateFrom = `${dateFrom}T00:00:00`;
      if (dateTo) filters.dateTo = `${dateTo}T23:59:59`;
      const data = await listWorkshopBookings(user.garageId, filters);
      if (search) {
        const q = search.toLowerCase();
        setBookings(data.filter(b =>
          (b.vehicleRegistration?.toLowerCase().includes(q)) ||
          (b.customerName?.toLowerCase().includes(q)) ||
          b.title.toLowerCase().includes(q)
        ));
      } else {
        setBookings(data);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [user?.garageId, statusFilter, serviceFilter, dateFrom, dateTo]);

  if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (error) return <div className="text-center py-20"><p className="text-red-600 mb-3">{error}</p><Button variant="secondary" onClick={refresh}>Retry</Button></div>;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">All Bookings</h1>
          <p className="mt-1 text-sm text-foreground-500">{bookings?.length ?? 0} booking{(bookings?.length ?? 0) !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/dashboard/workshop/bookings/new"><Button variant="primary" leadingIcon="ri-add-line">Quick Book</Button></Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="w-48">
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." inputSize="sm" leadingIcon="ri-search-line" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-background-200 rounded-md px-3 py-1.5 bg-background-50 text-foreground-700">
          <option value="">All Statuses</option>
          {BOOKING_STATUSES.map(s => <option key={s} value={s}>{BOOKING_STATUS_LABELS[s]}</option>)}
        </select>
        <select value={serviceFilter} onChange={e => setServiceFilter(e.target.value)} className="text-sm border border-background-200 rounded-md px-3 py-1.5 bg-background-50 text-foreground-700">
          <option value="">All Services</option>
          {SERVICE_TYPES.map(s => <option key={s} value={s}>{SERVICE_TYPE_LABELS[s]}</option>)}
        </select>
        <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} placeholder="From" inputSize="sm" />
        <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} placeholder="To" inputSize="sm" />
        <Button variant="secondary" size="sm" onClick={refresh}>Search</Button>
      </div>

      {/* Table - Desktop */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-background-200 text-left">
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Date/Time</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Reg</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Vehicle</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Customer</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Work</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Status</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Bay</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Tech</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500">Source</th>
              <th className="py-2 px-3 text-xs font-semibold text-foreground-500"></th>
            </tr>
          </thead>
          <tbody>
            {bookings?.map(b => (
              <tr key={b.id} className="border-b border-background-100 hover:bg-background-50">
                <td className="py-2 px-3 whitespace-nowrap text-foreground-700">{formatDateTime(b.startsAt)}</td>
                <td className="py-2 px-3 font-medium text-foreground-900">{b.vehicleRegistration || '—'}</td>
                <td className="py-2 px-3 text-foreground-600 truncate max-w-[120px]">{b.vehicleMake && b.vehicleModel ? `${b.vehicleMake} ${b.vehicleModel}` : '—'}</td>
                <td className="py-2 px-3 text-foreground-700 truncate max-w-[120px]">{b.customerName || '—'}</td>
                <td className="py-2 px-3 truncate max-w-[140px]">
                  <span className="text-foreground-900">{b.title}</span>
                  <span className="text-xs text-foreground-500 block">{SERVICE_TYPE_LABELS[b.serviceType]}</span>
                </td>
                <td className="py-2 px-3">{statusBadge(b.status)}</td>
                <td className="py-2 px-3 text-foreground-600">{b.bayId ?? '—'}</td>
                <td className="py-2 px-3 text-foreground-600 truncate max-w-[80px]">{b.leadTechName || '—'}</td>
                <td className="py-2 px-3 text-foreground-500 text-xs">{b.source}</td>
                <td className="py-2 px-3">
                  <Link to={`/dashboard/workshop/bookings/${b.id}`} className="text-primary-600 hover:text-primary-700 text-xs font-medium whitespace-nowrap">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden space-y-3">
        {bookings?.map(b => (
          <Link key={b.id} to={`/dashboard/workshop/bookings/${b.id}`} className="block p-4 bg-background-50 border border-background-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground-900">{b.title}</span>
              {statusBadge(b.status)}
            </div>
            <p className="text-xs text-foreground-500 mb-1">{formatDateTime(b.startsAt)} — {b.vehicleRegistration || 'No vehicle'}</p>
            <div className="flex items-center gap-2 text-xs text-foreground-600">
              <span>{SERVICE_TYPE_LABELS[b.serviceType]}</span>
              {b.bayId && <span>· Bay {b.bayId}</span>}
              {b.leadTechName && <span>· {b.leadTechName}</span>}
            </div>
          </Link>
        ))}
        {bookings?.length === 0 && (
          <div className="text-center py-12 bg-background-50 border border-background-200 rounded-lg">
            <p className="text-sm text-foreground-500">No bookings found.</p>
          </div>
        )}
      </div>
    </div>
  );
}