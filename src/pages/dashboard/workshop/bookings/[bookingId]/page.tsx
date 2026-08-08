import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getWorkshopBooking, cancelWorkshopBooking, manageBookingStatus, listWorkshopBookingEvents, listGarageMembers } from '@/lib/dataClient';
import type { WorkshopBooking, WorkshopBookingEvent, GarageMember, BookingStatus } from '@/types';
import { BOOKING_STATUS_LABELS, SERVICE_TYPE_LABELS, PRIORITY_LABELS, STATUS_TRANSITIONS, SOURCE_LABELS } from '@/types';
import Button from '@/components/base/Button';
import Modal from '@/components/feature/Modal';
import Textarea from '@/components/base/Textarea';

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

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function BookingDetail() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<WorkshopBooking | null>(null);
  const [events, setEvents] = useState<WorkshopBookingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  async function refresh() {
    if (!user?.garageId || !bookingId) return;
    try {
      setLoading(true); setError(null);
      const [b, e] = await Promise.all([
        getWorkshopBooking(user.garageId, bookingId),
        listWorkshopBookingEvents(user.garageId, bookingId),
      ]);
      if (!b) { setError('Booking not found'); return; }
      setBooking(b);
      setEvents(e);
    } catch (e: any) {
      setError(e.message);
    } finally { setLoading(false); }
  }

  useEffect(() => { refresh(); }, [user?.garageId, bookingId]);

  async function handleStatusChange(newStatus: string, reason?: string) {
    if (!bookingId || !booking) return;
    try {
      setStatusLoading(true);
      if (newStatus === 'cancelled') {
        await cancelWorkshopBooking(bookingId, reason || 'Cancelled by staff');
      } else {
        await manageBookingStatus(bookingId, newStatus, reason);
      }
      setCancelModal(false);
      setCancelReason('');
      refresh();
    } catch (e: any) {
      alert(e.message);
    } finally { setStatusLoading(false); }
  }

  if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  if (error || !booking) return <div className="text-center py-20"><p className="text-red-600 mb-3">{error || 'Booking not found'}</p><Link to="/dashboard/workshop/bookings"><Button variant="secondary">Back to Bookings</Button></Link></div>;

  const transitions = STATUS_TRANSITIONS[booking.status] || [];
  const canEdit = user?.garageRole && ['owner', 'manager', 'service_advisor'].includes(user.garageRole);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Link to="/dashboard/workshop/bookings" className="text-foreground-500 hover:text-foreground-700"><i className="ri-arrow-left-line text-lg"></i></Link>
          <div>
            <h1 className="text-xl font-bold text-foreground-950 font-heading">{booking.title}</h1>
            <p className="text-sm text-foreground-500">Booking #{booking.id.slice(0, 8)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">{statusBadge(booking.status)}</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary */}
          <section className="bg-background-50 border border-background-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-foreground-900 mb-3 font-heading">Booking Summary</h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div><dt className="text-xs text-foreground-500">Service Type</dt><dd className="text-foreground-800">{SERVICE_TYPE_LABELS[booking.serviceType]}</dd></div>
              <div><dt className="text-xs text-foreground-500">Priority</dt><dd className="text-foreground-800">{PRIORITY_LABELS[booking.priority]}</dd></div>
              <div><dt className="text-xs text-foreground-500">Date</dt><dd className="text-foreground-800">{formatDateTime(booking.startsAt)}</dd></div>
              <div><dt className="text-xs text-foreground-500">Duration</dt><dd className="text-foreground-800">{Math.floor(booking.durationMinutes / 60)}h {booking.durationMinutes % 60}m</dd></div>
              <div><dt className="text-xs text-foreground-500">Source</dt><dd className="text-foreground-800">{SOURCE_LABELS[booking.source]}</dd></div>
            </dl>
          </section>

          {/* Customer */}
          <section className="bg-background-50 border border-background-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-foreground-900 mb-3 font-heading">Customer</h2>
            <p className="text-sm text-foreground-800 font-medium">{booking.customerName}</p>
            {booking.customerPhone && <p className="text-sm text-foreground-600">{booking.customerPhone}</p>}
          </section>

          {/* Vehicle */}
          <section className="bg-background-50 border border-background-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-foreground-900 mb-3 font-heading">Vehicle</h2>
            {booking.vehicleRegistration ? (
              <div>
                <p className="text-sm font-medium text-foreground-800">{booking.vehicleRegistration}</p>
                {booking.vehicleMake && booking.vehicleModel && <p className="text-sm text-foreground-600">{booking.vehicleMake} {booking.vehicleModel}</p>}
              </div>
            ) : <p className="text-sm text-foreground-500">Vehicle details to be confirmed</p>}
          </section>

          {/* Work description */}
          {booking.customerDescription && (
            <section className="bg-background-50 border border-background-200 rounded-lg p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-2 font-heading">Work Requested</h2>
              <p className="text-sm text-foreground-700">{booking.customerDescription}</p>
            </section>
          )}

          {/* Internal notes */}
          {booking.internalNotes && (
            <section className="bg-background-50 border border-background-200 rounded-lg p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-2 font-heading">Internal Notes</h2>
              <p className="text-sm text-foreground-700">{booking.internalNotes}</p>
            </section>
          )}

          {/* Resources */}
          <section className="bg-background-50 border border-background-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-foreground-900 mb-3 font-heading">Resources</h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div><dt className="text-xs text-foreground-500">Bay</dt><dd className="text-foreground-800">{booking.bayId ? `Bay ${booking.bayId}` : 'Unassigned'}</dd></div>
              <div><dt className="text-xs text-foreground-500">Lead Technician</dt><dd className="text-foreground-800">{booking.leadTechName || 'Unassigned'}</dd></div>
              <div><dt className="text-xs text-foreground-500">Waiting Customer</dt><dd className="text-foreground-800">{booking.waitingCustomer ? 'Yes' : 'No'}</dd></div>
              <div><dt className="text-xs text-foreground-500">Courtesy Car</dt><dd className="text-foreground-800">{booking.courtesyCarRequested ? 'Requested' : 'No'}</dd></div>
              <div><dt className="text-xs text-foreground-500">Collection</dt><dd className="text-foreground-800">{booking.collectionRequired ? 'Required' : 'No'}</dd></div>
              <div><dt className="text-xs text-foreground-500">Diagnosis Auth.</dt><dd className="text-foreground-800">{booking.diagnosisAuthorised ? 'Yes' : 'No'}</dd></div>
            </dl>
          </section>

          {/* Status transitions */}
          {canEdit && transitions.length > 0 && (
            <section className="bg-background-50 border border-background-200 rounded-lg p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-3 font-heading">Actions</h2>
              <div className="flex flex-wrap gap-2">
                {transitions.map(t => {
                  if (t === 'cancelled') {
                    return <Button key={t} variant="danger" size="sm" onClick={() => setCancelModal(true)} disabled={statusLoading}>Cancel Booking</Button>;
                  }
                  return <Button key={t} variant="secondary" size="sm" onClick={() => handleStatusChange(t)} disabled={statusLoading}>
                    {t === 'no_show' ? 'Mark No Show' : `Mark ${BOOKING_STATUS_LABELS[t]}`}
                  </Button>;
                })}
                <Link to={`/dashboard/workshop/bookings/${booking.id}/edit`}>
                  <Button variant="secondary" size="sm" leadingIcon="ri-edit-line">Edit</Button>
                </Link>
              </div>
            </section>
          )}

          {/* Status history */}
          {events.length > 0 && (
            <section className="bg-background-50 border border-background-200 rounded-lg p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-3 font-heading">Activity</h2>
              <div className="space-y-2">
                {events.map(e => (
                  <div key={e.id} className="flex items-center gap-3 text-sm">
                    <span className="text-xs text-foreground-500 whitespace-nowrap">{new Date(e.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} {new Date(e.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="text-foreground-700">
                      {e.eventType === 'status_changed' ? `${e.fromStatus} → ${e.toStatus}` : e.eventType}
                      {e.safeMetadata?.reason && <span className="text-foreground-500"> — {e.safeMetadata.reason}</span>}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <section className="bg-background-50 border border-background-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-foreground-900 mb-3 font-heading">Communication</h2>
            <p className="text-xs text-foreground-500">Confirmation email status: Not sent</p>
          </section>
          {booking.cancellationReason && (
            <section className="bg-background-50 border border-background-200 rounded-lg p-5">
              <h2 className="text-sm font-semibold text-foreground-900 mb-2 font-heading">Cancellation</h2>
              <p className="text-sm text-foreground-700">{booking.cancellationReason}</p>
            </section>
          )}
        </div>
      </div>

      {/* Cancel Modal */}
      <Modal open={cancelModal} onClose={() => { setCancelModal(false); setCancelReason(''); }} title="Cancel Booking">
        <div className="space-y-4">
          <p className="text-sm text-foreground-700">Please provide a reason for cancelling this booking.</p>
          <Textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} placeholder="Reason for cancellation..." rows={3} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => { setCancelModal(false); setCancelReason(''); }}>Go Back</Button>
            <Button variant="danger" onClick={() => handleStatusChange('cancelled', cancelReason)} disabled={!cancelReason.trim() || statusLoading}>Confirm Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}