import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

export function PartsStockSection() {
  const suppliers = [
    { name: 'Supplier A', price: '£86.40', delivery: 'Delivery today', warranty: '2-year warranty', recommended: true },
    { name: 'Supplier B', price: '£79.20', delivery: 'Delivery tomorrow', warranty: '1-year warranty', recommended: false },
    { name: 'Supplier C', price: '£91.50', delivery: 'Collection available', warranty: '2-year warranty', recommended: false },
  ];

  const features = [
    'Request supplier prices',
    'Compare cost and delivery',
    'Create purchase orders',
    'Scan delivered parts',
    'Match parts to jobs',
    'Track returns and credits',
    'Receive low-stock alerts',
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none order-2 lg:order-1">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Find, receive and track parts more easily
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              Compare supplier prices and delivery times, then scan parts when they arrive and match them to the correct job.
            </p>

            <div className="mt-6 bg-background-50 border border-background-200 rounded-lg overflow-hidden">
              <div className="grid grid-cols-4 gap-2 p-3 bg-background-100 text-[11px] font-semibold text-foreground-700 uppercase tracking-wider">
                <span>Supplier</span>
                <span>Price</span>
                <span>Delivery</span>
                <span>Warranty</span>
              </div>
              {suppliers.map((s, i) => (
                <div key={i} className={`grid grid-cols-4 gap-2 p-3 border-b border-background-100 text-xs ${s.recommended ? 'bg-accent-50/50' : 'bg-background-50'}`}>
                  <span className="font-medium text-foreground-900 flex items-center gap-1.5">
                    {s.name}
                    {s.recommended && <StatusBadge label="Recommended" variant="positive" size="sm" />}
                  </span>
                  <span className="text-foreground-800">{s.price}</span>
                  <span className="text-foreground-600">{s.delivery}</span>
                  <span className="text-foreground-600">{s.warranty}</span>
                </div>
              ))}
            </div>

            <div className="mt-3 p-3 bg-primary-50/60 border border-primary-200 rounded-lg">
              <p className="text-xs text-foreground-700">
                <span className="font-semibold text-primary-700">AI recommendation:</span> Supplier A is recommended because it can deliver today and includes the longer warranty.
              </p>
            </div>

            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-xs text-foreground-600">
                  <i className="ri-check-line text-accent-500 text-sm flex-shrink-0"></i>
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <Link to="/parts-stock">
                <Button variant="primary">Explore Parts and Stock</Button>
              </Link>
            </div>
          </div>

          <div className="flex-1 w-full max-w-md order-1 lg:order-2">
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <i className="ri-store-2-line text-lg" aria-hidden="true"></i>
                </div>
                <div>
                  <h4 className="font-heading text-sm font-semibold text-foreground-900">Part Request</h4>
                  <p className="text-xs text-foreground-500">Front brake pads — Ford Focus AB18 XYZ</p>
                </div>
              </div>

              <div className="space-y-2">
                {suppliers.map((s, i) => (
                  <div key={i} className={`flex items-center justify-between p-3 rounded-lg border ${s.recommended ? 'bg-accent-50/50 border-accent-200' : 'bg-background-100 border-background-200'}`}>
                    <div>
                      <p className="text-sm font-medium text-foreground-900">{s.name}</p>
                      <p className="text-[11px] text-foreground-500">{s.delivery} &middot; {s.warranty}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground-950">{s.price}</p>
                      <button type="button" className="text-[10px] font-medium text-primary-600 hover:text-primary-700 whitespace-nowrap">Order</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CustomerPortalSection() {
  const history = [
    { date: '14 March 2026', work: 'Full service completed' },
    { date: '8 January 2026', work: 'Front brake pads replaced' },
    { date: '20 September 2025', work: 'MOT passed — no advisories' },
  ];

  const actions = [
    { icon: 'ri-check-double-line', label: 'Approve quote' },
    { icon: 'ri-bank-card-line', label: 'Pay deposit' },
    { icon: 'ri-file-text-line', label: 'View invoice' },
    { icon: 'ri-chat-3-line', label: 'Send a message' },
    { icon: 'ri-calendar-line', label: 'Book next service' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 w-full max-w-md">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3">
                <p className="text-xs font-medium text-background-50">Customer Portal</p>
              </div>

              <div className="p-4">
                <div className="bg-background-100 rounded-lg p-3 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-bold text-foreground-900">AB18 XYZ</span>
                    <StatusBadge label="Repair in progress" size="sm" />
                  </div>
                  <p className="text-sm text-foreground-700">Ford Focus</p>
                </div>

                <div className="mb-4">
                  <p className="text-xs font-semibold text-foreground-700 mb-2">Progress</p>
                  <div className="space-y-1.5">
                    {['Checked in', 'Diagnosed', 'Approved', 'Repairing', 'Quality check', 'Ready'].map((step, i) => {
                      const done = i < 3;
                      const current = i === 3;
                      return (
                        <div key={step} className="flex items-center gap-2.5 text-xs">
                          <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${done ? 'bg-accent-500' : current ? 'bg-primary-500 ring-2 ring-primary-200' : 'bg-background-300'}`} />
                          <span className={done ? 'text-foreground-700' : current ? 'text-foreground-900 font-medium' : 'text-foreground-400'}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-foreground-700 mb-2">Repair History</p>
                  <div className="space-y-2">
                    {history.map((h, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs">
                        <i className="ri-check-line text-accent-500 mt-0.5 flex-shrink-0"></i>
                        <div>
                          <p className="text-foreground-800">{h.work}</p>
                          <p className="text-foreground-400">{h.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {actions.map((a, i) => (
                    <button
                      key={i}
                      type="button"
                      className="flex items-center justify-center gap-1.5 px-3 py-2 bg-background-100 hover:bg-background-200 border border-background-200 rounded-md text-xs font-medium text-foreground-700 transition-colors whitespace-nowrap"
                    >
                      <i className={`${a.icon} text-sm`}></i>
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Give customers a clear record of their vehicle
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              Customers can log in to see repairs, quotes, invoices, inspections and upcoming MOT or service dates — all in one place.
            </p>
            <ul className="mt-5 space-y-2.5">
              {[
                'View current repair status and progress',
                'See complete repair and service history',
                'Approve quotes and pay deposits online',
                'Receive MOT and service reminders automatically',
              ].map((f, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-foreground-700">
                  <i className="ri-check-line text-accent-500 mt-0.5 flex-shrink-0"></i>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-foreground-500 bg-background-50 border border-background-200 rounded-lg p-3 inline-block">
              Customers can also use secure one-time links for simple approvals without creating a full account.
            </p>
            <div className="mt-5">
              <Link to="/customer-portal">
                <Button variant="primary">View Customer Portal</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}