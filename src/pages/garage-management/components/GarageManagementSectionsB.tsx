import StatusBadge from '@/components/feature/StatusBadge';

const customerHistoryItems = [
  { date: '12 Jul 2026', work: 'Brake pads and discs — front', type: 'Completed' },
  { date: '3 Mar 2026', work: 'Full service + MOT', type: 'Completed' },
  { date: '18 Nov 2025', work: 'Clutch replacement', type: 'Completed' },
  { date: '5 Aug 2025', work: 'MOT passed with advisory', type: 'Completed' },
  { date: '14 Apr 2025', work: 'Air conditioning service', type: 'Completed' },
];

export function CustomerVehicleSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              A complete history for every customer and vehicle
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              Authorised garage staff can find customer contact details, vehicle records, service
              history, previous quotes and invoices quickly — without searching through paper files
              or separate systems.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                { icon: 'ri-contacts-line', text: 'Customer contact details and communication preferences' },
                { icon: 'ri-car-line', text: 'Vehicle registration, make, model, MOT and service dates' },
                { icon: 'ri-history-line', text: 'Previous bookings, completed work and quote history' },
                { icon: 'ri-bank-card-line', text: 'Invoice history and outstanding recommendations' },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-foreground-700">
                  <div className="w-7 h-7 flex items-center justify-center rounded-md bg-primary-50 text-primary-600 flex-shrink-0">
                    <i className={`${item.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  {item.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-accent-100 flex items-center justify-center text-accent-600 text-sm font-bold">
                    MT
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-background-50">Michael Thompson</p>
                    <p className="text-[11px] text-background-400">Customer since Jun 2022</p>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-background-100 rounded-lg p-3">
                    <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">Vehicle</p>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-foreground-800 bg-background-200 px-2 py-0.5 rounded">
                        SG19 HYT
                      </span>
                      <span className="text-xs text-foreground-600">Transit Custom</span>
                    </div>
                    <p className="text-[10px] text-foreground-400 mt-1">2019 — Diesel — Manual</p>
                  </div>
                  <div className="bg-background-100 rounded-lg p-3">
                    <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">Key dates</p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-foreground-600">MOT due</span>
                        <span className="font-semibold text-foreground-900">15 Sep 2026</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-foreground-600">Last service</span>
                        <span className="font-semibold text-foreground-900">3,200 mi ago</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider mb-2">Service history</p>
                  <div className="space-y-1.5">
                    {customerHistoryItems.map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-background-100 last:border-0">
                        <span className="text-foreground-700">{item.work}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-foreground-400">{item.date}</span>
                          <StatusBadge label={item.type} size="sm" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative customer record — not live data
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

export function WorkshopOfficeSection() {
  const blocks = [
    {
      icon: 'ri-clipboard-line',
      title: 'Digital job cards',
      desc: 'Create structured job cards with the reported issue, assigned technician, required work, inspections, notes and attachments.',
    },
    {
      icon: 'ri-route-line',
      title: 'Live job statuses',
      desc: 'Follow work through booked, arrived, diagnosing, awaiting approval, waiting for parts, repairing, ready and completed stages.',
    },
    {
      icon: 'ri-smartphone-line',
      title: 'Technician workspace',
      desc: 'Give technicians a mobile-friendly view of assigned work without exposing owner-only financial or business settings.',
    },
    {
      icon: 'ri-eye-line',
      title: 'Office visibility',
      desc: 'Help service advisers see progress, customer decisions and collection readiness without interrupting technicians.',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Keep the office and workshop on the same page
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 max-w-5xl mx-auto">
          {blocks.map((block, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-6 flex gap-4">
              <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-accent-50 text-accent-600 flex-shrink-0">
                <i className={`${block.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <div>
                <h3 className="text-base font-semibold text-foreground-900 mb-1.5">{block.title}</h3>
                <p className="text-sm text-foreground-600 leading-relaxed">{block.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ManagerControlSection() {
  const managerStats = [
    { value: '4 / 6', label: 'Bay utilisation', icon: 'ri-parking-box-line' },
    { value: '2', label: 'Jobs running behind', icon: 'ri-alert-line' },
    { value: '3', label: 'Quotes awaiting approval', icon: 'ri-file-list-3-line' },
    { value: '£4,820', label: 'Daily revenue summary', icon: 'ri-money-pound-circle-line' },
    { value: '2', label: 'Vehicles waiting for parts', icon: 'ri-tools-line' },
    { value: '£6,240', label: 'Unpaid invoices', icon: 'ri-bank-card-line' },
  ];

  const managerFeatures = [
    'Assign and reassign work across your team',
    'Set job priorities for same-day completion',
    'Review inspection findings before they reach the customer',
    'Approve controlled actions where manager sign-off is required',
    'Monitor workshop capacity and adjust the diary',
    'Compare estimated and recorded labour time',
    'Identify incomplete records before invoicing',
    'Export business information for reporting and analysis',
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 w-full max-w-lg order-2 lg:order-1">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                  Manager Overview
                </span>
                <span className="text-xs text-background-400">Thu 8 Aug 2026</span>
              </div>

              <div className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 mb-4">
                  {managerStats.map((stat) => (
                    <div key={stat.label} className="bg-background-100 rounded-lg p-3 text-center">
                      <div className="w-8 h-8 flex items-center justify-center rounded-md bg-primary-50 text-primary-600 mx-auto mb-1.5">
                        <i className={`${stat.icon} text-sm`} aria-hidden="true"></i>
                      </div>
                      <p className="text-lg font-bold text-foreground-950 font-heading">{stat.value}</p>
                      <p className="text-[10px] text-foreground-500 mt-0.5 leading-tight">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-background-200 pt-3">
                  <p className="text-xs font-semibold text-foreground-700 uppercase tracking-wider mb-2">
                    Technician workload
                  </p>
                  <div className="space-y-2">
                    {[
                      { name: 'Dave Mitchell', jobs: 3, utilisation: '85%', variant: 'warning' as const },
                      { name: 'Pete Williams', jobs: 2, utilisation: '60%', variant: 'info' as const },
                      { name: 'Ali Khan', jobs: 2, utilisation: '55%', variant: 'info' as const },
                      { name: 'Tom Evans', jobs: 0, utilisation: 'Off', variant: 'neutral' as const },
                    ].map((tech) => (
                      <div key={tech.name} className="flex items-center justify-between text-xs bg-background-100 rounded-md px-3 py-2">
                        <span className="font-medium text-foreground-800">{tech.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-foreground-500">{tech.jobs} jobs</span>
                          <StatusBadge label={tech.utilisation} size="sm" variant={tech.variant} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative manager overview — not live data
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-xl lg:max-w-none order-1 lg:order-2">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Control the day without micromanaging every job
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              See bay utilisation, technician workloads, jobs running behind and financial
              summaries at a glance — with the detail available when you need it.
            </p>
            <ul className="mt-6 space-y-2.5">
              {managerFeatures.map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-foreground-700">
                  <i className="ri-check-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs text-foreground-500 flex items-center gap-1.5">
              <i className="ri-information-line text-accent-500"></i>
              GarageFlow supports operational decisions. It does not make mechanical, safety, employment or financial decisions on behalf of the garage.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}