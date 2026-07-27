import { useState } from 'react';
import StatusBadge from '@/components/feature/StatusBadge';

export default function CallDashboardSection() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'New calls', 'Callbacks', 'Bookings', 'Urgent', 'Completed', 'Missed calls'];

  const records = [
    { customer: 'Sarah Taylor', vehicle: 'Ford Focus — AB18 XYZ', reason: 'Brake noise', time: '09:14', duration: '2:14', status: 'Callback required', urgency: 'Warning' },
    { customer: 'Michael Green', vehicle: 'Volkswagen Golf — YK21 MOT', reason: 'MOT booking', time: '10:05', duration: '1:48', status: 'Booking confirmed', urgency: 'Normal' },
    { customer: 'David Walker', vehicle: 'Vauxhall Corsa — PN64 ABC', reason: 'Service overdue', time: '11:22', duration: '3:02', status: 'Staff connected', urgency: 'Normal' },
    { customer: 'Unknown caller', vehicle: 'Not yet identified', reason: 'Missed call', time: '11:47', duration: '0:52', status: 'Needs review', urgency: 'Normal' },
    { customer: 'Jane Patel', vehicle: 'Toyota Yaris — GL15 DEF', reason: 'Warning light on', time: '12:10', duration: '1:36', status: 'Callback required', urgency: 'Urgent' },
    { customer: 'Thomas Reid', vehicle: 'BMW 3 Series — SN68 GHI', reason: 'Air conditioning enquiry', time: '13:05', duration: '0:58', status: 'Message saved', urgency: 'Normal' },
  ];

  const filteredRecords = activeFilter === 'All' ? records : records.filter((r) => {
    if (activeFilter === 'New calls') return r.status === 'Staff connected';
    if (activeFilter === 'Callbacks') return r.status === 'Callback required';
    if (activeFilter === 'Bookings') return r.status === 'Booking confirmed';
    if (activeFilter === 'Urgent') return r.urgency === 'Urgent';
    if (activeFilter === 'Completed') return r.status === 'Booking confirmed' || r.status === 'Message saved';
    if (activeFilter === 'Missed calls') return r.status === 'Needs review';
    return true;
  });

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Keep every call organised
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Every call creates a record — with the customer, vehicle, reason, status and staff action clearly visible.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-6 justify-center">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setActiveFilter(f)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                activeFilter === f
                  ? 'bg-primary-500 text-background-50'
                  : 'bg-background-100 text-foreground-600 hover:bg-background-200 border border-background-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[800px]">
              <thead>
                <tr className="border-b border-background-200 bg-background-100">
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Customer</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Vehicle</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Reason</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Time</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Duration</th>
                  <th className="px-4 py-3 text-xs font-semibold text-foreground-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-background-100">
                {filteredRecords.map((rec, i) => (
                  <tr key={i} className="hover:bg-background-50 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground-900">{rec.customer}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-foreground-600 bg-background-100 px-2 py-0.5 rounded font-mono">{rec.vehicle}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-foreground-700">{rec.reason}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-foreground-600">{rec.time}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-foreground-600">{rec.duration}</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={rec.status}
                        variant={rec.urgency === 'Urgent' ? 'urgent' : rec.urgency === 'Warning' ? 'warning' : 'neutral'}
                        size="sm"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-foreground-500">
          Call transcripts, recordings and detailed staff notes are available per call record and are accessible to authorised garage staff only.
        </p>
      </div>
    </section>
  );
}