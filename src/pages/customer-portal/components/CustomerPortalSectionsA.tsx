import { useState } from 'react';
import StatusBadge from '@/components/feature/StatusBadge';

const tabs = [
  { id: 'overview', label: 'Overview', icon: 'ri-dashboard-line' },
  { id: 'vehicles', label: 'Vehicles', icon: 'ri-car-line' },
  { id: 'bookings', label: 'Bookings', icon: 'ri-calendar-check-line' },
  { id: 'quotes', label: 'Quotes', icon: 'ri-file-list-3-line' },
  { id: 'invoices', label: 'Invoices', icon: 'ri-bank-card-line' },
  { id: 'preferences', label: 'Preferences', icon: 'ri-settings-3-line' },
];

const vehicles = [
  { reg: 'AE67 JKY', make: 'Ford Focus', year: '2020', mileage: '48,200', motDue: '14 Oct 2026', serviceDue: '3,200 miles', colour: 'Silver' },
  { reg: 'BD19 PTR', make: 'Vauxhall Corsa', year: '2019', mileage: '62,800', motDue: '3 Jan 2027', serviceDue: '5,800 miles', colour: 'Blue' },
];

const historyItems = [
  { date: '12 Jul 2026', work: 'Full service + MOT', type: 'Completed', reg: 'AE67 JKY' },
  { date: '3 Mar 2026', work: 'Brake pads and discs — front', type: 'Completed', reg: 'AE67 JKY' },
  { date: '18 Nov 2025', work: 'Air conditioning service', type: 'Completed', reg: 'BD19 PTR' },
  { date: '5 Sep 2025', work: 'MOT with advisory — rear tyres', type: 'Completed', reg: 'BD19 PTR' },
  { date: '22 Jun 2025', work: 'Clutch replacement', type: 'Completed', reg: 'AE67 JKY' },
];

const bookingsList = [
  { ref: 'BKG-1082', vehicle: 'AE67 JKY', service: 'MOT + interim service', date: '22 Aug 2026, 09:00', status: 'Confirmed', courtesy: false },
  { ref: 'BKG-1045', vehicle: 'BD19 PTR', service: 'Air conditioning check', date: '3 Jul 2026, 14:30', status: 'Completed', courtesy: true },
  { ref: 'BKG-0982', vehicle: 'AE67 JKY', service: 'Brake inspection &amp; pads', date: '12 Feb 2026, 10:00', status: 'Completed', courtesy: false },
];

const quotesList = [
  { ref: 'QT-0341', vehicle: 'AE67 JKY', work: 'Front brake pads and discs replacement', labour: '£72', parts: '£118', vat: '£38', total: '£228', status: 'Awaiting Approval', urgency: 'Recommended' },
  { ref: 'QT-0312', vehicle: 'BD19 PTR', work: 'Air conditioning regas and system check', labour: '£45', parts: '£34', vat: '£15.80', total: '£94.80', status: 'Approved', urgency: 'Optional' },
  { ref: 'QT-0289', vehicle: 'AE67 JKY', work: 'Clutch kit replacement', labour: '£180', parts: '£345', vat: '£105', total: '£630', status: 'Declined', urgency: 'Recommended' },
];

const invoicesList = [
  { ref: 'INV-1047', vehicle: 'BD19 PTR', date: '3 Jul 2026', total: '£340', paid: '£200', due: '£140', status: 'Part Paid', dueDate: '17 Jul 2026' },
  { ref: 'INV-1021', vehicle: 'AE67 JKY', date: '12 Feb 2026', total: '£218', paid: '£218', due: '£0', status: 'Paid', dueDate: '26 Feb 2026' },
  { ref: 'INV-0998', vehicle: 'AE67 JKY', date: '22 Jun 2025', total: '£630', paid: '£630', due: '£0', status: 'Paid', dueDate: '6 Jul 2025' },
];

const preferences = [
  { label: 'Email notifications', description: 'Booking confirmations, quote notifications and invoice reminders', enabled: true },
  { label: 'SMS notifications', description: 'Text messages for booking reminders and urgent updates', enabled: false },
  { label: 'Service reminders', description: 'Notified when a service is due based on time or mileage', enabled: true },
  { label: 'MOT reminders', description: 'Notified before your MOT expiry date', enabled: true },
  { label: 'Booking updates', description: 'Status changes for your bookings', enabled: true },
  { label: 'Marketing email', description: 'Offers, seasonal promotions and garage news', enabled: false },
  { label: 'Marketing SMS', description: 'Promotional messages via text', enabled: false },
];

const accessSteps = [
  { step: 1, title: 'Garage adds or confirms the customer', desc: 'Authorised garage staff record the customer and link them to their vehicles in GarageFlow.' },
  { step: 2, title: 'Customer receives a secure invitation or access link', desc: 'A secure invitation is sent inviting the customer to activate their portal access.' },
  { step: 3, title: 'Customer verifies their identity', desc: 'The customer confirms their identity through a secure verification process.' },
  { step: 4, title: 'Customer accesses only their own permitted information', desc: 'Once verified, the customer sees only their vehicles, bookings and records that the garage has authorised them to view.' },
  { step: 5, title: 'Customer views vehicles and bookings', desc: 'The customer can review their vehicle details, upcoming and past bookings, and service history.' },
  { step: 6, title: 'Customer completes actions such as quote approval', desc: 'Customers can approve or decline quoted work, view invoices and manage preferences.' },
  { step: 7, title: 'Decisions are recorded against the relevant garage record', desc: 'Every customer action is timestamped and linked to the relevant job, quote or invoice.' },
  { step: 8, title: 'Access can be removed or suspended when required', desc: 'Authorised garage staff can suspend or remove portal access while retaining business records.' },
];

function ToggleSwitch({ enabled, label }: { enabled: boolean; label: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-background-100 last:border-0">
      <span className="text-xs font-medium text-foreground-800">{label}</span>
      <span className={`inline-block w-9 h-5 rounded-full relative transition-colors ${enabled ? 'bg-primary-500' : 'bg-background-300'}`} role="presentation">
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-background-50 transition-transform ${enabled ? 'translate-x-4' : 'translate-x-0'}`} aria-hidden="true"></span>
      </span>
    </div>
  );
}

export function CustomerPortalPreviewSection() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Explore the customer experience
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            See what your customers would see — a simple, focused portal connected to your garage records.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-foreground-900 px-3 py-2.5 flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-accent-100 flex items-center justify-center text-accent-600 text-xs font-bold">
                WA
              </div>
              <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                Williams Automotive — Customer Portal
              </span>
            </div>

            <div className="border-b border-background-200 overflow-x-auto">
              <div className="flex px-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-4 py-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer border-b-2 ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 bg-primary-50/30'
                        : 'border-transparent text-foreground-500 hover:text-foreground-700 hover:bg-background-100'
                    }`}
                    aria-pressed={activeTab === tab.id}
                  >
                    <i className={`${tab.icon} text-xs`} aria-hidden="true"></i>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 md:p-5">
              {activeTab === 'overview' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-background-200">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-bold">
                      SJ
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground-900">Sarah Jennings</p>
                      <p className="text-xs text-foreground-500">sarah.johnson@greenlanegarage.co.uk</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {[
                      { icon: 'ri-calendar-check-line', label: 'Next booking', value: 'MOT + interim service — 22 Aug 2026, 09:00', variant: 'info' as const },
                      { icon: 'ri-tools-line', label: 'Current job status', value: 'No vehicle currently in the workshop', variant: 'neutral' as const },
                      { icon: 'ri-alert-line', label: 'Action required', value: 'Quote awaiting approval — brake pads AE67 JKY', variant: 'warning' as const },
                      { icon: 'ri-bank-card-line', label: 'Recent invoice', value: 'INV-1047 — £340 (£140 due)', variant: 'urgent' as const },
                      { icon: 'ri-file-warning-line', label: 'Reminder', value: 'MOT due 14 Oct 2026 for AE67 JKY', variant: 'info' as const },
                      { icon: 'ri-phone-line', label: 'Garage contact', value: '01234 567890 — reception@williamsauto.example', variant: 'neutral' as const },
                    ].map((item) => (
                      <div key={item.label} className="bg-background-100 rounded-lg p-3.5">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-6 h-6 flex items-center justify-center rounded-md bg-accent-50 text-accent-500">
                            <i className={`${item.icon} text-xs`} aria-hidden="true"></i>
                          </div>
                          <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider">{item.label}</p>
                        </div>
                        <div className="ml-8 flex items-center gap-2">
                          <p className="text-xs text-foreground-800">{item.value}</p>
                          {item.variant !== 'neutral' && (
                            <StatusBadge label={item.variant === 'warning' ? 'Action' : item.variant === 'urgent' ? 'Overdue' : 'Info'} size="sm" variant={item.variant} />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'vehicles' && (
                <div className="space-y-4">
                  {vehicles.map((v) => (
                    <div key={v.reg} className="bg-background-100 rounded-lg p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
                            <i className="ri-car-line text-lg" aria-hidden="true"></i>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-bold text-foreground-800 bg-background-200 px-2 py-0.5 rounded">{v.reg}</span>
                              <span className="text-sm font-semibold text-foreground-900">{v.make}</span>
                            </div>
                            <p className="text-xs text-foreground-500">{v.year} &middot; {v.colour} &middot; {v.mileage} miles</p>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div className="bg-background-50 rounded-md p-2 text-center">
                          <p className="text-foreground-500">MOT due</p>
                          <p className="font-semibold text-foreground-900">{v.motDue}</p>
                        </div>
                        <div className="bg-background-50 rounded-md p-2 text-center">
                          <p className="text-foreground-500">Service due</p>
                          <p className="font-semibold text-foreground-900">{v.serviceDue}</p>
                        </div>
                        <div className="bg-background-50 rounded-md p-2 text-center">
                          <p className="text-foreground-500">Mileage</p>
                          <p className="font-semibold text-foreground-900">{v.mileage}</p>
                        </div>
                        <div className="bg-background-50 rounded-md p-2 text-center">
                          <p className="text-foreground-500">Year</p>
                          <p className="font-semibold text-foreground-900">{v.year}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-background-200 pt-3">
                    <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider mb-2">Service history</p>
                    <div className="space-y-1.5">
                      {historyItems.map((item, i) => (
                        <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between text-xs py-1.5 border-b border-background-100 last:border-0 gap-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-foreground-400 bg-background-200 px-1.5 py-0.5 rounded">{item.reg}</span>
                            <span className="text-foreground-700">{item.work}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-foreground-400">{item.date}</span>
                            <StatusBadge label={item.type} size="sm" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'bookings' && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider">Upcoming &amp; past bookings</p>
                  {bookingsList.map((b) => (
                    <div key={b.ref} className="bg-background-100 rounded-lg p-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center rounded-md bg-primary-50 text-primary-600">
                            <i className="ri-calendar-event-line text-sm" aria-hidden="true"></i>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-semibold text-foreground-900">{b.service}</span>
                              <span className="font-mono text-[10px] text-foreground-500 bg-background-200 px-1.5 py-0.5 rounded">{b.vehicle}</span>
                              {b.courtesy && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-accent-600 bg-accent-50 px-1.5 py-0.5 rounded-full">
                                  <i className="ri-car-line" aria-hidden="true"></i>
                                  Courtesy car
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-foreground-500 mt-0.5">{b.ref} &middot; {b.date}</p>
                          </div>
                        </div>
                        <StatusBadge label={b.status} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'quotes' && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider">Quotes requiring attention</p>
                  {quotesList.map((q) => (
                    <div key={q.ref} className="bg-background-100 rounded-lg p-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-xs font-semibold text-foreground-900">{q.work}</span>
                            <span className="font-mono text-[10px] text-foreground-500 bg-background-200 px-1.5 py-0.5 rounded">{q.vehicle}</span>
                          </div>
                          <div className="flex items-center gap-3 flex-wrap text-xs text-foreground-600 mb-2">
                            <span>{q.ref}</span>
                            <span>Labour: {q.labour}</span>
                            <span>Parts: {q.parts}</span>
                            <span>VAT: {q.vat}</span>
                            <span className="font-semibold text-foreground-900">Total: {q.total}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusBadge label={q.status} size="sm" variant={q.status === 'Awaiting Approval' ? 'warning' : q.status === 'Approved' ? 'positive' : 'neutral'} />
                            <span className="text-[10px] text-foreground-400">{q.urgency}</span>
                          </div>
                        </div>
                        {q.status === 'Awaiting Approval' && (
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="px-3 py-1.5 text-xs font-semibold text-background-50 bg-primary-500 rounded-md cursor-pointer whitespace-nowrap">Approve</span>
                            <span className="px-3 py-1.5 text-xs font-semibold text-foreground-600 bg-background-200 rounded-md cursor-pointer whitespace-nowrap">Decline</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'invoices' && (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider">Invoice history</p>
                  {invoicesList.map((inv) => (
                    <div key={inv.ref} className="bg-background-100 rounded-lg p-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 flex items-center justify-center rounded-md bg-accent-50 text-accent-600">
                            <i className="ri-bank-card-line text-sm" aria-hidden="true"></i>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-semibold text-foreground-900">{inv.ref}</span>
                              <span className="font-mono text-[10px] text-foreground-500 bg-background-200 px-1.5 py-0.5 rounded">{inv.vehicle}</span>
                            </div>
                            <p className="text-[10px] text-foreground-500 mt-0.5">{inv.date} &middot; Due {inv.dueDate}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="text-right">
                            <p className="text-sm font-bold text-foreground-950 font-heading">{inv.total}</p>
                            <p className="text-[10px] text-foreground-500">Paid: {inv.paid} &middot; Due: {inv.due}</p>
                          </div>
                          <StatusBadge label={inv.status} size="sm" variant={inv.status === 'Paid' ? 'positive' : inv.status === 'Part Paid' ? 'warning' : 'neutral'} />
                          {inv.status !== 'Paid' && (
                            <span className="px-2.5 py-1 text-[10px] font-semibold text-background-50 bg-primary-500 rounded-md cursor-pointer whitespace-nowrap">Pay now</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'preferences' && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider mb-3">Communication preferences</p>
                  <div className="bg-background-100 rounded-lg divide-y divide-background-200">
                    {preferences.map((pref) => (
                      <div key={pref.label} className="px-4 py-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1 pr-4">
                            <p className="text-sm font-medium text-foreground-900">{pref.label}</p>
                            <p className="text-xs text-foreground-500 mt-0.5">{pref.description}</p>
                          </div>
                          <ToggleSwitch enabled={pref.enabled} label={pref.label} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-foreground-500 mt-3 flex items-center gap-1.5">
                    <i className="ri-information-line text-accent-500" aria-hidden="true"></i>
                    Essential service communications must be distinguished from optional marketing. Marketing consent is optional and can be withdrawn at any time.
                  </p>
                </div>
              )}
            </div>
          </div>

          <p className="mt-3 text-center">
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
              <i className="ri-information-line"></i>
              Interactive product preview — illustrative data only
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

export function CustomerAccessJourneySection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Simple access without exposing the garage dashboard
          </h2>
        </div>

        <div className="hidden lg:block">
          <div className="relative">
            <div className="absolute top-8 left-[3%] right-[3%] h-0.5 bg-background-200" aria-hidden="true" />
            <div className="grid grid-cols-8 gap-2 relative">
              {accessSteps.map((step) => (
                <div key={step.step} className="flex flex-col items-center text-center relative z-10">
                  <div className="w-14 h-14 flex items-center justify-center rounded-full bg-accent-500 text-background-50 mb-3 shadow-sm">
                    <span className="text-lg font-bold font-heading">{step.step}</span>
                  </div>
                  <div className="bg-background-50 border border-background-200 rounded-lg px-2 py-2.5 w-full">
                    <p className="text-[10px] font-bold text-foreground-400 uppercase tracking-wider mb-0.5">
                      Step {step.step}
                    </p>
                    <p className="text-xs font-semibold text-foreground-900 leading-tight mb-1">
                      {step.title}
                    </p>
                    <p className="text-[10px] text-foreground-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:hidden space-y-4">
          {accessSteps.map((step) => (
            <div key={step.step} className="flex gap-4 p-4 bg-background-50 border border-background-200 rounded-lg">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-accent-500 text-background-50 flex-shrink-0 shadow-sm">
                <span className="text-lg font-bold font-heading">{step.step}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground-900 mb-0.5">{step.title}</p>
                <p className="text-xs text-foreground-600 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 max-w-2xl mx-auto bg-background-50 border border-background-200 rounded-lg px-5 py-3">
          <p className="text-sm text-foreground-600 text-center">
            <i className="ri-information-line text-accent-500 mr-1.5" aria-hidden="true"></i>
            Customers never receive access to internal workshop notes, staff controls, supplier costs,
            other customers or the garage administration area.
          </p>
        </div>
      </div>
    </section>
  );
}