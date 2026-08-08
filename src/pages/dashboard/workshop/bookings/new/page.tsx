import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listCustomers, createCustomer, listVehicles, createVehicle, createWorkshopBooking, listGarageMembers } from '@/lib/dataClient';
import type { Customer, Vehicle, GarageMember, ServiceType, BookingPriority } from '@/types';
import { SERVICE_TYPES, SERVICE_TYPE_LABELS, BOOKING_PRIORITIES, PRIORITY_LABELS, DURATION_OPTIONS } from '@/types';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Textarea from '@/components/base/Textarea';
import Select from '@/components/base/Select';

type Step = 1 | 2 | 3 | 4 | 5;

export default function QuickBookWizard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [members, setMembers] = useState<GarageMember[]>([]);

  // Step 1: Customer
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');

  // Step 2: Vehicle
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [vehicleToConfirm, setVehicleToConfirm] = useState(false);
  const [showNewVehicle, setShowNewVehicle] = useState(false);
  const [newReg, setNewReg] = useState('');
  const [newMake, setNewMake] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newYear, setNewYear] = useState('');
  const [newFuelType, setNewFuelType] = useState('');
  const [newMileage, setNewMileage] = useState('');

  // Step 3: Work
  const [title, setTitle] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType | ''>('');
  const [customerDescription, setCustomerDescription] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [priority, setPriority] = useState<BookingPriority>('normal');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [customDuration, setCustomDuration] = useState('');
  const [waitingCustomer, setWaitingCustomer] = useState(false);
  const [courtesyCar, setCourtesyCar] = useState(false);
  const [collectionRequired, setCollectionRequired] = useState(false);
  const [diagnosisAuthorised, setDiagnosisAuthorised] = useState(false);

  // Step 4: Date and Resources
  const [bookingDate, setBookingDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [bayId, setBayId] = useState<number | null>(null);
  const [leadTechId, setLeadTechId] = useState<string | null>(null);
  const [bookingStatus, setBookingStatus] = useState<'provisional' | 'confirmed'>('confirmed');

  useEffect(() => {
    if (user?.garageId) {
      Promise.all([
        listCustomers(user.garageId),
        listGarageMembers(user.garageId),
      ]).then(([c, m]) => {
        setCustomers(c);
        setMembers(m.filter(x => x.status === 'active' && ['owner', 'manager', 'service_advisor', 'technician'].includes(x.role)));
      });
    }
  }, [user?.garageId]);

  useEffect(() => {
    if (selectedCustomerId && user?.garageId) {
      listVehicles(user.garageId).then(v => setVehicles(v.filter(x => x.customerId === selectedCustomerId)));
    } else {
      setVehicles([]);
    }
  }, [selectedCustomerId, user?.garageId]);

  const filteredCustomers = customerSearch
    ? customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()) || (c.phone && c.phone.includes(customerSearch)) || (c.email && c.email.toLowerCase().includes(customerSearch.toLowerCase())))
    : customers;

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  function normReg(v: string) { return v.toUpperCase().replace(/\s+/g, ' ').trim(); }

  async function handleCreateCustomer() {
    if (!user?.garageId || !newFirstName.trim() || !newLastName.trim()) return;
    if (!newPhone.trim() && !newEmail.trim()) { setError('Please provide a phone number or email.'); return; }
    try {
      const c = await createCustomer(user.garageId, { name: `${newFirstName.trim()} ${newLastName.trim()}`, phone: newPhone.trim() || undefined, email: newEmail.trim() || undefined });
      setCustomers(prev => [...prev, c]);
      setSelectedCustomerId(c.id);
      setShowNewCustomer(false);
      setNewFirstName(''); setNewLastName(''); setNewPhone(''); setNewEmail('');
      setError(null);
    } catch (e: any) { setError(e.message); }
  }

  async function handleCreateVehicle() {
    if (!user?.garageId || !selectedCustomerId || !newReg.trim() || !newMake.trim() || !newModel.trim()) return;
    try {
      const v = await createVehicle(user.garageId, { customerId: selectedCustomerId, registration: normReg(newReg), make: newMake.trim(), model: newModel.trim() });
      setVehicles(prev => [...prev, v]);
      setSelectedVehicleId(v.id);
      setShowNewVehicle(false);
      setError(null);
    } catch (e: any) { setError(e.message); }
  }

  function handleDurationChange(minutes: number) {
    if (minutes === 0) { setDurationMinutes(parseInt(customDuration) || 60); return; }
    setDurationMinutes(minutes);
    setCustomDuration('');
  }

  function getEndTime() {
    const [h, m] = startTime.split(':').map(Number);
    const totalMins = h * 60 + m + durationMinutes;
    const eh = Math.floor(totalMins / 60) % 24;
    const em = totalMins % 60;
    return `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`;
  }

  async function handleSubmit() {
    if (!user?.garageId || !selectedCustomerId || !title.trim() || !serviceType || !bookingDate) return;
    if (bookingStatus === 'confirmed' && !selectedVehicleId && !vehicleToConfirm) {
      setError('A confirmed booking requires a vehicle.'); return;
    }
    try {
      setSubmitting(true); setError(null);
      const startsAt = `${bookingDate}T${startTime}:00`;
      const endTime = getEndTime();
      const endsAt = endTime < startTime ? `${bookingDate}T23:59:00` : `${bookingDate}T${endTime}:00`;
      await createWorkshopBooking({
        customerId: selectedCustomerId,
        vehicleId: vehicleToConfirm ? undefined : (selectedVehicleId ?? undefined),
        title: title.trim(), serviceType,
        startsAt, endsAt, durationMinutes,
        status: bookingStatus, priority,
        bayId: bayId ?? undefined,
        leadTechnicianMemberId: leadTechId ?? undefined,
        customerDescription: customerDescription.trim() || undefined,
        internalNotes: internalNotes.trim() || undefined,
        waitingCustomer, courtesyCarRequested: courtesyCar,
        collectionRequired, diagnosisAuthorised,
      });
      navigate('/dashboard/workshop');
    } catch (e: any) {
      setError(e.message);
    } finally { setSubmitting(false); }
  }

  const steps: { num: Step; label: string }[] = [
    { num: 1, label: 'Customer' }, { num: 2, label: 'Vehicle' },
    { num: 3, label: 'Work Required' }, { num: 4, label: 'Date & Resources' }, { num: 5, label: 'Review' },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Quick Book</h1>

      {/* Step indicators */}
      <div className="flex items-center gap-2 mb-8">
        {steps.map((s, i) => (
          <div key={s.num} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step === s.num ? 'bg-primary-500 text-white' : step > s.num ? 'bg-emerald-500 text-white' : 'bg-background-200 text-foreground-500'}`}>
              {step > s.num ? <i className="ri-check-line"></i> : s.num}
            </div>
            <span className={`text-xs font-medium hidden sm:inline ${step >= s.num ? 'text-foreground-800' : 'text-foreground-400'}`}>{s.label}</span>
            {i < steps.length - 1 && <div className={`w-6 h-0.5 ${step > s.num ? 'bg-emerald-400' : 'bg-background-200'}`} />}
          </div>
        ))}
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}

      {/* Step 1: Customer */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading">Select Customer</h2>
          <Input value={customerSearch} onChange={e => setCustomerSearch(e.target.value)} placeholder="Search by name, phone, email..." leadingIcon="ri-search-line" />
          <div className="max-h-60 overflow-y-auto space-y-1 border border-background-200 rounded-lg p-1">
            {filteredCustomers.map(c => (
              <button key={c.id} onClick={() => { setSelectedCustomerId(c.id); setCustomerSearch(''); }}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${selectedCustomerId === c.id ? 'bg-primary-50 text-primary-700' : 'hover:bg-background-100 text-foreground-700'}`}>
                <span className="font-medium">{c.name}</span>
                {(c.phone || c.email) && <span className="text-xs text-foreground-500 ml-2">{c.phone || c.email}</span>}
              </button>
            ))}
            {filteredCustomers.length === 0 && !showNewCustomer && (
              <p className="text-sm text-foreground-500 px-3 py-4 text-center">No customers found. <button onClick={() => setShowNewCustomer(true)} className="text-primary-600 hover:underline">Create new</button></p>
            )}
          </div>
          <button onClick={() => setShowNewCustomer(!showNewCustomer)} className="text-sm text-primary-600 hover:underline">
            <i className={`ri-${showNewCustomer ? 'subtract' : 'add'}-line mr-1`}></i>
            {showNewCustomer ? 'Cancel' : 'New Customer'}
          </button>

          {showNewCustomer && (
            <div className="space-y-3 p-4 border border-background-200 rounded-lg bg-background-50">
              <div className="grid grid-cols-2 gap-3">
                <Input value={newFirstName} onChange={e => setNewFirstName(e.target.value)} placeholder="First name *" />
                <Input value={newLastName} onChange={e => setNewLastName(e.target.value)} placeholder="Last name *" />
              </div>
              <Input value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="Phone" />
              <Input value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="Email" type="email" />
              <Button variant="primary" size="sm" onClick={handleCreateCustomer}>Create Customer</Button>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => navigate('/dashboard/workshop')}>Cancel</Button>
            <Button variant="primary" onClick={() => setStep(2)} disabled={!selectedCustomerId}>Next: Vehicle</Button>
          </div>
        </div>
      )}

      {/* Step 2: Vehicle */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading">Select Vehicle</h2>
          <p className="text-sm text-foreground-500">Customer: <strong>{selectedCustomer?.name}</strong></p>

          {vehicles.length > 0 && (
            <div className="space-y-1 border border-background-200 rounded-lg p-1">
              {vehicles.map(v => (
                <button key={v.id} onClick={() => { setSelectedVehicleId(v.id); setVehicleToConfirm(false); }}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${selectedVehicleId === v.id ? 'bg-primary-50 text-primary-700' : 'hover:bg-background-100 text-foreground-700'}`}>
                  <span className="font-medium">{v.registration}</span>
                  {v.make && v.model && <span className="text-xs text-foreground-500 ml-2">{v.make} {v.model}</span>}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-foreground-700 cursor-pointer">
              <input type="checkbox" checked={vehicleToConfirm} onChange={e => { setVehicleToConfirm(e.target.checked); if (e.target.checked) setSelectedVehicleId(null); }} className="rounded" />
              Vehicle details to be confirmed
            </label>
          </div>

          <button onClick={() => setShowNewVehicle(!showNewVehicle)} className="text-sm text-primary-600 hover:underline">
            <i className={`ri-${showNewVehicle ? 'subtract' : 'add'}-line mr-1`}></i>New Vehicle
          </button>

          {showNewVehicle && (
            <div className="space-y-3 p-4 border border-background-200 rounded-lg bg-background-50">
              <div className="grid grid-cols-2 gap-3">
                <Input value={newReg} onChange={e => setNewReg(e.target.value)} placeholder="Registration *" />
                <Input value={newMake} onChange={e => setNewMake(e.target.value)} placeholder="Make *" />
                <Input value={newModel} onChange={e => setNewModel(e.target.value)} placeholder="Model *" />
                <Input value={newYear} onChange={e => setNewYear(e.target.value)} placeholder="Year" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input value={newFuelType} onChange={e => setNewFuelType(e.target.value)} placeholder="Fuel type" />
                <Input value={newMileage} onChange={e => setNewMileage(e.target.value)} placeholder="Mileage" type="number" />
              </div>
              <Button variant="primary" size="sm" onClick={handleCreateVehicle}>Create Vehicle</Button>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
            <Button variant="primary" onClick={() => setStep(3)} disabled={!selectedVehicleId && !vehicleToConfirm}>Next: Work Required</Button>
          </div>
        </div>
      )}

      {/* Step 3: Work Required */}
      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading">Work Required</h2>
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Booking title *" />
          <Select value={serviceType} onChange={e => setServiceType(e.target.value as ServiceType)} options={SERVICE_TYPES.map(s => ({ value: s, label: SERVICE_TYPE_LABELS[s] }))} placeholder="Service type *" />
          <div>
            <label className="block text-xs text-foreground-500 mb-1">Priority</label>
            <div className="flex gap-1 bg-background-100 rounded-lg p-1">
              {BOOKING_PRIORITIES.map(p => (
                <button key={p} onClick={() => setPriority(p)} className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${priority === p ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-600 hover:bg-background-200'}`}>{PRIORITY_LABELS[p]}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-foreground-500 mb-1">Duration</label>
            <div className="flex flex-wrap gap-1 bg-background-100 rounded-lg p-1">
              {DURATION_OPTIONS.map(d => (
                <button key={d.minutes} onClick={() => handleDurationChange(d.minutes)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${(d.minutes === 0 ? customDuration !== '' : durationMinutes === d.minutes) ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-600 hover:bg-background-200'}`}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          {DURATION_OPTIONS.find(d => d.minutes === durationMinutes)?.minutes === 0 && (
            <Input value={customDuration} onChange={e => { setCustomDuration(e.target.value); setDurationMinutes(parseInt(e.target.value) || 60); }} placeholder="Custom duration (minutes)" type="number" />
          )}
          <Textarea value={customerDescription} onChange={e => setCustomerDescription(e.target.value)} placeholder="Customer description of work..." rows={2} />
          <Textarea value={internalNotes} onChange={e => setInternalNotes(e.target.value)} placeholder="Internal notes (garage only)..." rows={2} />
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Waiting customer', value: waitingCustomer, set: setWaitingCustomer },
              { label: 'Courtesy car requested', value: courtesyCar, set: setCourtesyCar },
              { label: 'Collection required', value: collectionRequired, set: setCollectionRequired },
              { label: 'Diagnosis authorised', value: diagnosisAuthorised, set: setDiagnosisAuthorised },
            ].map(f => (
              <label key={f.label} className="flex items-center gap-2 text-sm text-foreground-700 cursor-pointer">
                <input type="checkbox" checked={f.value} onChange={e => f.set(e.target.checked)} className="rounded" />{f.label}
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setStep(2)}>Back</Button>
            <Button variant="primary" onClick={() => setStep(4)} disabled={!title.trim() || !serviceType}>Next: Date & Resources</Button>
          </div>
        </div>
      )}

      {/* Step 4: Date and Resources */}
      {step === 4 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading">Date & Resources</h2>
          <div className="grid grid-cols-2 gap-3">
            <Input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)} placeholder="Date *" />
            <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} placeholder="Start time *" />
          </div>
          <p className="text-xs text-foreground-500">End time: {getEndTime()} ({durationMinutes} min)</p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-foreground-500 mb-1">Bay (optional)</label>
              <select value={bayId ?? ''} onChange={e => setBayId(e.target.value ? parseInt(e.target.value) : null)} className="w-full text-sm border border-background-200 rounded-md px-3 py-2 bg-background-50 text-foreground-700">
                <option value="">Unassigned</option>
                {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Bay {n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-foreground-500 mb-1">Lead Technician (optional)</label>
              <select value={leadTechId ?? ''} onChange={e => setLeadTechId(e.target.value || null)} className="w-full text-sm border border-background-200 rounded-md px-3 py-2 bg-background-50 text-foreground-700">
                <option value="">Unassigned</option>
                {members.filter(m => ['owner','manager','service_advisor','technician'].includes(m.role)).map(m => <option key={m.id} value={m.id}>{m.displayName}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-foreground-500 mb-1">Status</label>
            <div className="flex gap-1 bg-background-100 rounded-lg p-1 w-fit">
              {(['provisional', 'confirmed'] as const).map(s => (
                <button key={s} onClick={() => setBookingStatus(s)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${bookingStatus === s ? 'bg-background-50 text-foreground-900 shadow-sm' : 'text-foreground-600 hover:bg-background-200'}`}>
                  {s === 'provisional' ? 'Provisional' : 'Confirmed'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setStep(3)}>Back</Button>
            <Button variant="primary" onClick={() => setStep(5)} disabled={!bookingDate}>Next: Review</Button>
          </div>
        </div>
      )}

      {/* Step 5: Review */}
      {step === 5 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground-900 font-heading">Review Booking</h2>
          <div className="bg-background-50 border border-background-200 rounded-lg p-4 space-y-2 text-sm">
            <div><span className="text-xs text-foreground-500">Customer:</span> <span className="text-foreground-800 font-medium">{selectedCustomer?.name}</span></div>
            <div><span className="text-xs text-foreground-500">Vehicle:</span> <span className="text-foreground-800">{vehicleToConfirm ? 'To be confirmed' : `${selectedVehicle?.registration} — ${selectedVehicle?.make} ${selectedVehicle?.model}`}</span></div>
            <div><span className="text-xs text-foreground-500">Work:</span> <span className="text-foreground-800 font-medium">{title} ({SERVICE_TYPE_LABELS[serviceType as ServiceType]})</span></div>
            <div><span className="text-xs text-foreground-500">Date:</span> <span className="text-foreground-800">{bookingDate} at {startTime}</span></div>
            <div><span className="text-xs text-foreground-500">Duration:</span> <span className="text-foreground-800">{Math.floor(durationMinutes / 60)}h {durationMinutes % 60}m</span></div>
            <div><span className="text-xs text-foreground-500">Status:</span> <span className="text-foreground-800 font-medium capitalize">{bookingStatus}</span></div>
            <div><span className="text-xs text-foreground-500">Bay:</span> <span className="text-foreground-800">{bayId ? `Bay ${bayId}` : 'Unassigned'}</span></div>
            <div><span className="text-xs text-foreground-500">Technician:</span> <span className="text-foreground-800">{members.find(m => m.id === leadTechId)?.displayName || 'Unassigned'}</span></div>
            {customerDescription && <div><span className="text-xs text-foreground-500">Description:</span> <span className="text-foreground-700">{customerDescription}</span></div>}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="secondary" onClick={() => setStep(4)}>Back</Button>
            <Button variant="primary" onClick={handleSubmit} loading={submitting} disabled={submitting}>Create Booking</Button>
          </div>
        </div>
      )}
    </div>
  );
}