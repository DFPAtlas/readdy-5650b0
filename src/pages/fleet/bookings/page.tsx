import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listFleetPortalBookings } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import EmptyState from '@/components/feature/EmptyState';
import { BOOKING_STATUS_LABELS, SERVICE_TYPE_LABELS } from '@/types';

export default function FleetPortalBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    try { setLoading(true); setError(''); setBookings(await listFleetPortalBookings()); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <div className="p-4 text-red-600">{error}</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 md:p-6">
      <div>
        <Link to="/fleet" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Dashboard</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Bookings</h1>
        <p className="text-sm text-foreground-600">{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</p>
      </div>

      {!bookings.length ? (
        <EmptyState title="No bookings" message="No workshop bookings for your fleet vehicles" />
      ) : (
        <div className="overflow-x-auto bg-background-50 border border-background-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Title</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Service</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Date</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} className="border-b border-background-100">
                  <td className="px-4 py-3 font-medium text-foreground-900">{b.title}</td>
                  <td className="px-4 py-3 text-foreground-700">{SERVICE_TYPE_LABELS[b.service_type] || b.service_type}</td>
                  <td className="px-4 py-3 text-foreground-700">{b.starts_at ? new Date(b.starts_at).toLocaleDateString('en-GB') : '—'}</td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{BOOKING_STATUS_LABELS[b.status] || b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}