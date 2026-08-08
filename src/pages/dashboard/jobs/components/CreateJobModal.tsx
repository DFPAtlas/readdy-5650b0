import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createJobCard } from '@/lib/dataClient';
import type { WorkshopBooking } from '@/types';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Select from '@/components/base/Select';

interface Props {
  open: boolean;
  onClose: () => void;
  bookings?: WorkshopBooking[];
  onCreated: () => void;
}

export default function CreateJobModal({ open, onClose, bookings, onCreated }: Props) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [customerReportedIssue, setCustomerReportedIssue] = useState('');
  const [currentMileage, setCurrentMileage] = useState('');
  const [priority, setPriority] = useState('normal');
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const selectedBooking = bookings?.find((b) => b.id === selectedBookingId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim() && !selectedBooking) { setError('Title is required for manual jobs.'); return; }
    setLoading(true);
    try {
      const input: any = { 
        customerId: selectedBooking?.customerId ?? '', 
        title: selectedBooking ? selectedBooking.title : title,
        priority, 
        initialTasks: [{ title: 'Initial inspection' }, { title: 'Perform work as described' }, { title: 'Quality check' }],
      };
      if (selectedBooking) {
        input.bookingId = selectedBooking.id;
        if (selectedBooking.vehicleId) input.vehicleId = selectedBooking.vehicleId;
        if (selectedBooking.bayId) input.bayId = selectedBooking.bayId;
        if (selectedBooking.leadTechnicianMemberId) input.leadTechnicianMemberId = selectedBooking.leadTechnicianMemberId;
      }
      if (customerReportedIssue.trim()) input.customerReportedIssue = customerReportedIssue;
      if (currentMileage.trim()) input.currentMileage = parseInt(currentMileage);
      await createJobCard(input);
      onCreated();
      reset();
    } catch (err: any) {
      setError(err.message || 'Failed to create job card');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setTitle(''); setCustomerReportedIssue(''); setCurrentMileage(''); setPriority('normal'); setSelectedBookingId(''); setError('');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-background-50 rounded-2xl shadow-lg w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-foreground-950 font-heading">Create Job Card</h2>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-background-100 cursor-pointer" aria-label="Close">
              <i className="ri-close-line text-lg text-foreground-500" aria-hidden="true"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {(bookings && bookings.length > 0) && (
              <div>
                <label className="block text-sm font-medium text-foreground-700 mb-1.5">Create from booking</label>
                <select value={selectedBookingId} onChange={(e) => setSelectedBookingId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-background-50 border border-background-200 rounded-lg text-sm text-foreground-800 focus:outline-none focus:border-primary-400">
                  <option value="">Manual walk-in job</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>{b.vehicleRegistration} — {b.title} ({b.customerName})</option>
                  ))}
                </select>
              </div>
            )}

            {!selectedBookingId && (
              <Input label="Job title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Brake pad replacement" required />
            )}

            {selectedBooking && (
              <div className="p-3 bg-background-100 rounded-lg text-sm text-foreground-600">
                <div><strong className="text-foreground-800">Customer:</strong> {selectedBooking.customerName}</div>
                {selectedBooking.vehicleRegistration && <div><strong className="text-foreground-800">Vehicle:</strong> {selectedBooking.vehicleRegistration} {selectedBooking.vehicleMake}</div>}
                <div><strong className="text-foreground-800">Work:</strong> {selectedBooking.title}</div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-1.5">Customer-reported issue</label>
              <textarea value={customerReportedIssue} onChange={(e) => setCustomerReportedIssue(e.target.value)} rows={2}
                className="w-full px-3 py-2.5 bg-background-50 border border-background-200 rounded-lg text-sm text-foreground-800 placeholder:text-foreground-400 focus:outline-none focus:border-primary-400 resize-none"
                placeholder="What did the customer report?" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input label="Current mileage" type="number" value={currentMileage} onChange={(e) => setCurrentMileage(e.target.value)} placeholder="e.g. 45000" />
              <Select label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}
                options={[{ value: 'normal', label: 'Normal' }, { value: 'urgent', label: 'Urgent' }, { value: 'vehicle_off_road', label: 'Vehicle Off Road' }]} />
            </div>

            {error && <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</div>}

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" type="button" onClick={() => { onClose(); reset(); }}>Cancel</Button>
              <Button variant="primary" type="submit" loading={loading}>Create Job Card</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}