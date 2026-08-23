import { Link } from 'react-router-dom';
import StatusBadge from '@/components/feature/StatusBadge';

const bookingStatuses = [
  { icon: 'ri-question-line', label: 'Requested', desc: 'Booking request submitted' },
  { icon: 'ri-hourglass-line', label: 'Awaiting Confirmation', desc: 'Garage reviewing availability' },
  { icon: 'ri-calendar-check-line', label: 'Confirmed', desc: 'Booking accepted by garage' },
  { icon: 'ri-roadster-line', label: 'Vehicle Arrived', desc: 'Vehicle checked in' },
  { icon: 'ri-tools-line', label: 'Work in Progress', desc: 'Technician working on vehicle' },
  { icon: 'ri-file-list-3-line', label: 'Awaiting Customer Approval', desc: 'Additional work quoted' },
  { icon: 'ri-store-2-line', label: 'Waiting for Parts', desc: 'Parts ordered and expected' },
  { icon: 'ri-check-line', label: 'Quality Check', desc: 'Final inspection in progress' },
  { icon: 'ri-car-line', label: 'Ready for Collection', desc: 'Vehicle ready to collect' },
  { icon: 'ri-flag-line', label: 'Completed', desc: 'Job finished and invoiced' },
  { icon: 'ri-close-circle-line', label: 'Cancelled', desc: 'Booking cancelled' },
];

const customerActions = [
  { icon: 'ri-calendar-event-line', label: 'Request a booking', desc: 'Submit a booking request with vehicle detail and preferred date' },
  { icon: 'ri-contacts-line', label: 'Confirm contact details', desc: 'Make sure your contact information is up to date' },
  { icon: 'ri-eye-line', label: 'View booking details', desc: 'See confirmed date, time and requested service' },
  { icon: 'ri-phone-line', label: 'Contact the garage', desc: 'Get in touch directly with any questions' },
  { icon: 'ri-file-list-3-line', label: 'Review requested approval', desc: 'Check and respond to additional-work quotes' },
  { icon: 'ri-map-pin-line', label: 'View collection instructions', desc: 'See when and where to collect your vehicle' },
];

const timelineItems = [
  { date: '12 Jul 2026', label: 'Full service + MOT', type: 'Completed', detail: 'Oil and filter change, full inspection, MOT passed — AE67 JKY' },
  { date: '3 Mar 2026', label: 'Brake pads and discs — front', type: 'Completed', detail: 'Replacement of front pads and discs, brake fluid change — AE67 JKY' },
  { date: '18 Nov 2025', label: 'Air conditioning service', type: 'Completed', detail: 'Regas and antimicrobial clean — BD19 PTR' },
  { date: '5 Sep 2025', label: 'MOT with advisory', type: 'Completed', detail: 'MOT passed with advisory: rear tyres approaching limit — BD19 PTR' },
  { date: '22 Jun 2025', label: 'Clutch replacement', type: 'Completed', detail: 'Clutch kit and slave cylinder replaced — AE67 JKY' },
];

export function VehicleHistorySection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Keep vehicle history easy to understand
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              Customers can see their vehicle details, MOT and service dates, completed work, past
              inspections and outstanding recommendations — all in one place, connected to your garage records.
            </p>
            <ul className="mt-6 space-y-2.5">
              {[
                'Registration, make, model and year where recorded',
                'Mileage history for each visit',
                'MOT and service due dates',
                'Completed work and previous inspections',
                'Declined and outstanding recommendations',
                'Related invoices for each visit',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-foreground-700">
                  <i className="ri-check-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 bg-background-100 border border-background-200 rounded-lg px-4 py-3">
              <p className="text-xs text-foreground-500 flex items-start gap-1.5">
                <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                <span>
                  The portal displays information recorded and approved for sharing by the garage.
                  Customers should contact the garage if information appears incorrect.
                </span>
              </p>
            </div>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-background-50 bg-background-800 px-2 py-0.5 rounded">
                    AE67 JKY
                  </span>
                  <span className="text-xs font-semibold text-background-50">Ford Focus — 2020</span>
                </div>
                <span className="text-xs text-background-400">48,200 miles</span>
              </div>

              <div className="p-4">
                <div className="grid grid-cols-3 gap-2.5 mb-4">
                  <div className="bg-background-100 rounded-md p-2.5 text-center">
                    <p className="text-[10px] font-semibold text-foreground-500 uppercase">MOT due</p>
                    <p className="text-sm font-bold text-foreground-950 font-heading mt-0.5">14 Oct 26</p>
                  </div>
                  <div className="bg-background-100 rounded-md p-2.5 text-center">
                    <p className="text-[10px] font-semibold text-foreground-500 uppercase">Service due</p>
                    <p className="text-sm font-bold text-foreground-950 font-heading mt-0.5">3,200 mi</p>
                  </div>
                  <div className="bg-background-100 rounded-md p-2.5 text-center">
                    <p className="text-[10px] font-semibold text-foreground-500 uppercase">Mileage</p>
                    <p className="text-sm font-bold text-foreground-950 font-heading mt-0.5">48,200</p>
                  </div>
                </div>

                <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider mb-3">Service and repair history</p>
                <div className="relative pl-5 border-l-2 border-background-200 space-y-4">
                  {timelineItems.map((item, i) => (
                    <div key={i} className="relative">
                      <div className="absolute -left-[calc(1.25rem+5px)] top-1 w-2.5 h-2.5 rounded-full bg-accent-500 border-2 border-background-50" aria-hidden="true"></div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-foreground-900">{item.label}</span>
                          <StatusBadge label={item.type} size="sm" />
                        </div>
                        <p className="text-[10px] text-foreground-500 mt-0.5">{item.date}</p>
                        <p className="text-xs text-foreground-600 mt-0.5 leading-relaxed">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-background-200">
                  <div className="flex items-center gap-2 text-sm text-primary-600 font-medium">
                    <i className="ri-phone-line" aria-hidden="true"></i>
                    <span>Contact garage about this vehicle</span>
                  </div>
                </div>

                <div className="mt-3 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative vehicle record — not live data
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BookingsAndJobProgressSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Help customers understand what happens next
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Share booking and job progress clearly so customers know the status of their vehicle
            without needing to call for an update.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          <div>
            <h3 className="text-sm font-semibold text-foreground-700 uppercase tracking-wider mb-4">
              Customer-safe booking &amp; job states
            </h3>
            <div className="space-y-2">
              {bookingStatuses.map((status) => (
                <div key={status.label} className="flex items-center gap-3 bg-background-50 border border-background-200 rounded-lg px-4 py-2.5">
                  <div className="w-8 h-8 flex items-center justify-center rounded-md bg-accent-50 text-accent-600 flex-shrink-0">
                    <i className={`${status.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground-900">{status.label}</p>
                    <p className="text-xs text-foreground-500 truncate">{status.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground-700 uppercase tracking-wider mb-4">
              What customers can do
            </h3>
            <div className="space-y-2">
              {customerActions.map((action) => (
                <div key={action.label} className="flex items-center gap-3 bg-primary-50/50 border border-primary-200 rounded-lg px-4 py-2.5">
                  <div className="w-8 h-8 flex items-center justify-center rounded-md bg-primary-100 text-primary-600 flex-shrink-0">
                    <i className={`${action.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground-900">{action.label}</p>
                    <p className="text-xs text-foreground-600 truncate">{action.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 max-w-2xl mx-auto bg-background-50 border border-background-200 rounded-lg px-5 py-3">
          <p className="text-sm text-foreground-600 text-center">
            <i className="ri-information-line text-accent-500 mr-1.5" aria-hidden="true"></i>
            Internal delay reasons, employee performance notes, supplier details and private workshop
            comments are not exposed to customers. A booking request is not confirmed until the garage accepts it.
          </p>
        </div>
      </div>
    </section>
  );
}

export function QuotesAndApprovalsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Make additional-work decisions clear and traceable
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              When a technician identifies additional required or recommended work, the garage can
              send a secure quote through the portal. The customer reviews the work and amount,
              then approves or declines with a recorded decision.
            </p>

            <div className="mt-6 space-y-3">
              {[
                { step: '1', icon: 'ri-search-eye-line', text: 'Garage reviews the technician\'s findings' },
                { step: '2', icon: 'ri-file-list-3-line', text: 'Garage prepares and sends the quote' },
                { step: '3', icon: 'ri-links-line', text: 'Customer opens the secure portal or one-time link' },
                { step: '4', icon: 'ri-eye-line', text: 'Customer reviews the work and amount' },
                { step: '5', icon: 'ri-check-double-line', text: 'Customer approves or declines' },
                { step: '6', icon: 'ri-history-line', text: 'Decision and timestamp are stored' },
                { step: '7', icon: 'ri-notification-3-line', text: 'Garage receives the updated status' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-primary-500 text-background-50 flex-shrink-0 text-xs font-bold font-heading">
                    {item.step}
                  </div>
                  <div className="flex items-center gap-2.5 text-sm text-foreground-700">
                    <div className="w-7 h-7 flex items-center justify-center rounded-md bg-primary-50 text-primary-600 flex-shrink-0">
                      <i className={`${item.icon} text-xs`} aria-hidden="true"></i>
                    </div>
                    <span>{item.text}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 bg-background-100 border border-background-200 rounded-lg px-4 py-3">
              <p className="text-xs text-foreground-500 flex items-start gap-1.5">
                <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                <span>
                  GarageFlow records the customer&apos;s decision. The garage remains responsible for
                  explaining work clearly and confirming any change in scope or price.
                </span>
              </p>
            </div>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-accent-100 flex items-center justify-center text-accent-600 text-xs font-bold">
                    WA
                  </div>
                  <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                    Quote QT-0341
                  </span>
                </div>
                <StatusBadge label="Awaiting Approval" size="sm" variant="warning" />
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-background-200">
                  <div>
                    <p className="text-sm font-semibold text-foreground-900">Sarah Jennings</p>
                    <p className="text-xs text-foreground-500">AE67 JKY — Ford Focus</p>
                  </div>
                  <span className="text-[10px] font-semibold text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    Expires 28 Aug
                  </span>
                </div>

                <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider mb-2">Work required</p>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm bg-background-100 rounded-md px-3 py-2">
                    <div>
                      <p className="font-medium text-foreground-900">Front brake pads and discs</p>
                      <p className="text-xs text-foreground-500">Replace worn components — recommended</p>
                    </div>
                    <span className="text-sm font-semibold text-foreground-950">£190</span>
                  </div>
                  <div className="flex items-center justify-between text-sm bg-background-100 rounded-md px-3 py-2">
                    <div>
                      <p className="font-medium text-foreground-900">Labour — 1.2 hrs</p>
                      <p className="text-xs text-foreground-500">Fitting and brake fluid check</p>
                    </div>
                    <span className="text-sm font-semibold text-foreground-950">£72</span>
                  </div>
                </div>

                <div className="border-t border-background-200 pt-3 mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground-600">Subtotal</span>
                    <span className="font-semibold text-foreground-950">£190</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground-600">Labour</span>
                    <span className="font-semibold text-foreground-950">£72</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground-600">VAT</span>
                    <span className="font-semibold text-foreground-950">£52.40</span>
                  </div>
                  <div className="flex justify-between text-base font-bold mt-2 pt-2 border-t border-background-200">
                    <span className="text-foreground-900">Total</span>
                    <span className="text-foreground-950 font-heading">£314.40</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="flex-1 text-center px-3 py-2 text-sm font-semibold text-background-50 bg-primary-500 rounded-lg cursor-pointer">
                    Approve work
                  </span>
                  <span className="flex-1 text-center px-3 py-2 text-sm font-semibold text-foreground-600 bg-background-200 rounded-lg cursor-pointer">
                    Decline
                  </span>
                </div>

                <div className="mt-3 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative quote — not live data
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function InvoicesAndPaymentsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 w-full max-w-lg order-2 lg:order-1">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-accent-100 flex items-center justify-center text-accent-600 text-xs font-bold">
                    WA
                  </div>
                  <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                    Invoice INV-1047
                  </span>
                </div>
                <StatusBadge label="Part Paid" size="sm" variant="warning" />
              </div>

              <div className="p-4">
                <div className="mb-3 pb-3 border-b border-background-200">
                  <p className="text-xs font-semibold text-foreground-900">Williams Automotive</p>
                  <p className="text-xs text-foreground-500">12 Bridge Street, Bedford MK40 1DS</p>
                  <p className="text-xs text-foreground-500">VAT Reg: GB 123 4567 89</p>
                </div>

                <div className="flex justify-between mb-3 text-xs">
                  <div>
                    <p className="font-semibold text-foreground-900">Sarah Jennings</p>
                    <p className="text-foreground-500">BD19 PTR — Vauxhall Corsa</p>
                  </div>
                  <div className="text-right">
                    <p className="text-foreground-500">3 Jul 2026</p>
                    <p className="text-foreground-500">Due 17 Jul 2026</p>
                  </div>
                </div>

                <div className="space-y-1.5 mb-4">
                  {[
                    { desc: 'Air conditioning regas and system check', qty: 1, unit: '£79', total: '£79' },
                    { desc: 'Antimicrobial clean', qty: 1, unit: '£34', total: '£34' },
                    { desc: 'Labour — 0.75 hrs', qty: 1, unit: '£45', total: '£45' },
                  ].map((line, i) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-background-100">
                      <span className="flex-1 text-foreground-800 pr-4">{line.desc}</span>
                      <span className="w-8 text-center text-foreground-500">{line.qty}</span>
                      <span className="w-16 text-right text-foreground-500">{line.unit}</span>
                      <span className="w-16 text-right font-medium text-foreground-900">{line.total}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-background-200 pt-3 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground-600">Net</span>
                    <span className="font-semibold text-foreground-950">£158</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground-600">VAT</span>
                    <span className="font-semibold text-foreground-950">£31.60</span>
                  </div>
                  <div className="flex justify-between text-base font-bold mt-2 pt-2 border-t border-background-200">
                    <span className="text-foreground-900">Total</span>
                    <span className="text-foreground-950 font-heading">£189.60</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-foreground-500">Paid</span>
                    <span className="font-semibold text-accent-600">£100</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground-500">Balance due</span>
                    <span className="font-semibold text-red-600">£89.60</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <span className="flex-1 text-center px-3 py-2 text-sm font-semibold text-background-50 bg-primary-500 rounded-lg cursor-pointer">
                    Pay £89.60
                  </span>
                  <span className="flex items-center gap-1 text-sm font-medium text-foreground-600 cursor-pointer px-2 py-2">
                    <i className="ri-download-line" aria-hidden="true"></i>
                  </span>
                  <span className="flex items-center gap-1 text-sm font-medium text-foreground-600 cursor-pointer px-2 py-2">
                    <i className="ri-printer-line" aria-hidden="true"></i>
                  </span>
                </div>

                <div className="mt-3 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative invoice — not live data
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-xl lg:max-w-none order-1 lg:order-2">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Let customers find invoices and payment information without searching through emails
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              Customers can view invoices with clear line items, payment status and remaining
              balances. Secure online payment is available where the garage has configured their
              Stripe integration.
            </p>

            <div className="mt-6 space-y-3">
              {[
                { icon: 'ri-file-list-3-line', text: 'Full invoice detail with line items, VAT and totals' },
                { icon: 'ri-bank-card-line', text: 'Secure payment button where the garage has set up Stripe' },
                { icon: 'ri-history-line', text: 'Payment status verified by Stripe events and GarageFlow reconciliation' },
                { icon: 'ri-download-line', text: 'Print or download for personal records' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 text-sm text-foreground-700">
                  <div className="w-7 h-7 flex items-center justify-center rounded-md bg-accent-50 text-accent-600 flex-shrink-0 mt-0.5">
                    <i className={`${item.icon} text-xs`} aria-hidden="true"></i>
                  </div>
                  <span className="pt-0.5">{item.text}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 text-xs text-foreground-500 bg-background-50 border border-background-200 rounded-lg px-4 py-3">
              <p className="flex items-start gap-1.5">
                <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                <span>Online payments require the garage to complete the required Stripe setup.</span>
              </p>
              <p className="flex items-start gap-1.5">
                <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                <span>The verified provider event and GarageFlow reconciliation record determine payment status.</span>
              </p>
              <p className="flex items-start gap-1.5">
                <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                <span>The portal must not collect or store raw card details.</span>
              </p>
            </div>

            <div className="mt-5">
              <Link to="/payments" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700">
                Explore Payments &amp; Invoicing
                <i className="ri-arrow-right-line" aria-hidden="true"></i>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}