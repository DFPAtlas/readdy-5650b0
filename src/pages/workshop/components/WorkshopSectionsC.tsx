import { Link } from 'react-router-dom';
import StatusBadge from '@/components/feature/StatusBadge';

const partsJobItems = [
  { part: 'Front brake pads — Brembo P85123', stock: 'In stock', supplier: 'FPS Distribution', poStatus: 'N/A', delivery: '—', cost: '£42.60', sale: '£68.00', qty: 1 },
  { part: 'Front brake discs — Brembo 09.C569.11', stock: 'In stock', supplier: 'FPS Distribution', poStatus: 'N/A', delivery: '—', cost: '£57.80', sale: '£98.00', qty: 2 },
  { part: 'Turbocharger — J-1034', stock: 'Ordered', supplier: 'Turbo Technics', poStatus: 'PO-0892', delivery: 'Expected 11:30', cost: '£420.00', sale: '£650.00', qty: 1 },
  { part: 'Oil filter — J-1034', stock: 'In stock', supplier: 'FPS Distribution', poStatus: 'N/A', delivery: '—', cost: '£8.50', sale: '£15.00', qty: 1 },
];

const managerCards = [
  { icon: 'ri-alert-line', label: 'Jobs running behind', value: '1', sub: 'J-1038 — 45 min over' },
  { icon: 'ri-hourglass-line', label: 'Awaiting approval', value: '2', sub: 'J-1035, J-1037' },
  { icon: 'ri-truck-line', label: 'Parts not delivered', value: '1', sub: 'PO-0892 — Turbo' },
  { icon: 'ri-user-unfollow-line', label: 'Unassigned work', value: '1', sub: 'J-1044 — No tech yet' },
  { icon: 'ri-user-settings-line', label: 'Techs at capacity', value: '2', sub: 'Dave M., Ali K.' },
  { icon: 'ri-search-eye-line', label: 'Missing inspection', value: '1', sub: 'J-1041' },
  { icon: 'ri-check-double-line', label: 'Awaiting QC', value: '2', sub: 'J-1033, J-1040' },
  { icon: 'ri-car-line', label: 'Ready for collection', value: '2', sub: 'J-1030, J-1032' },
];

const managerActions = [
  { icon: 'ri-user-add-line', text: 'Reassign work to a different technician' },
  { icon: 'ri-parking-box-line', text: 'Change bay allocation' },
  { icon: 'ri-arrow-up-circle-line', text: 'Update job priority' },
  { icon: 'ri-search-eye-line', text: 'Review inspection findings' },
  { icon: 'ri-shield-check-line', text: 'Check customer approval status' },
  { icon: 'ri-check-double-line', text: 'Confirm job completion' },
  { icon: 'ri-sticky-note-line', text: 'Record delay reason' },
];

const safeguardItems = [
  { icon: 'ri-shield-user-line', title: 'Role-based workshop access', desc: 'Technicians, service advisers, managers and owners see different information according to their responsibilities.' },
  { icon: 'ri-stack-line', title: 'Garage-level tenant separation', desc: 'Your workshop data, job cards and customer records are separated from other garages using the platform.' },
  { icon: 'ri-folder-lock-line', title: 'Private job attachments', desc: 'Photos, documents and internal notes are stored with the job and accessible only to authorised staff.' },
  { icon: 'ri-history-line', title: 'Timestamped job history', desc: 'Every status change, inspection result and customer decision is recorded with a timestamp and responsible user.' },
  { icon: 'ri-eye-line', title: 'Manager review controls', desc: 'Findings and quotes can be reviewed before they reach the customer, giving the garage control over what is communicated.' },
  { icon: 'ri-shield-check-line', title: 'Customer decisions recorded', desc: 'Every approval, decline and variation is stored against the job with a clear audit trail.' },
  { icon: 'ri-robot-line', title: 'No AI mechanical diagnosis', desc: 'GarageFlow records findings and workshop decisions. It does not diagnose faults or determine roadworthiness.' },
  { icon: 'ri-user-voice-line', title: 'No replacement for qualified staff', desc: 'The platform supports workshop processes. Mechanical and safety decisions remain with qualified garage staff.' },
  { icon: 'ri-close-circle-line', title: 'Clear cancelled and declined records', desc: 'Cancelled jobs and declined work are clearly recorded so nothing is ambiguous later.' },
  { icon: 'ri-file-shield-line', title: 'Audit events for sensitive actions', desc: 'Important operations such as approval overrides and record deletions generate audit events.' },
];

export function PartsJobsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Keep parts connected to the work that needs them
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Technicians can request parts from the job card. Stock availability, supplier details
            and delivery status stay visible so everyone knows where things stand.
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-background-200 px-4 py-3">
              <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">Parts Allocated to Today&apos;s Jobs</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-background-200">
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Part</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Stock</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Supplier</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">PO</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Delivery</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Cost</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Sale</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {partsJobItems.map((item, i) => (
                    <tr key={i} className="border-b border-background-100 hover:bg-background-100/50 transition-colors">
                      <td className="px-4 py-2.5 text-foreground-800">{item.part}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge
                          label={item.stock}
                          size="sm"
                          variant={item.stock === 'In stock' ? 'positive' : 'warning'}
                        />
                      </td>
                      <td className="px-4 py-2.5 text-foreground-600">{item.supplier}</td>
                      <td className="px-4 py-2.5 text-foreground-600">{item.poStatus}</td>
                      <td className="px-4 py-2.5 text-foreground-600">{item.delivery}</td>
                      <td className="px-4 py-2.5 font-mono text-foreground-700">{item.cost}</td>
                      <td className="px-4 py-2.5 font-mono font-semibold text-foreground-800">{item.sale}</td>
                      <td className="px-4 py-2.5 text-foreground-600">{item.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 text-center border-t border-background-200">
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                <i className="ri-information-line"></i>
                Illustrative parts view — not real stock or pricing data
              </span>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/parts-stock"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors cursor-pointer group"
            >
              <i className="ri-store-2-line" aria-hidden="true"></i>
              Explore Parts & Stock
              <i className="ri-arrow-right-line transition-transform group-hover:translate-x-0.5" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ManagerVisibilitySection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 w-full max-w-lg order-2 lg:order-1">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">
                  Workshop Manager — Thu 8 Aug
                </span>
                <span className="text-[10px] text-foreground-500">16 jobs active</span>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-4">
                  {managerCards.map((card) => (
                    <div key={card.label} className="bg-background-100 rounded-lg p-3 text-center">
                      <div className="w-8 h-8 flex items-center justify-center rounded-md bg-secondary-50 text-secondary-600 mx-auto mb-1.5">
                        <i className={`${card.icon} text-sm`} aria-hidden="true"></i>
                      </div>
                      <p className="text-lg font-bold text-foreground-950 font-heading">{card.value}</p>
                      <p className="text-[10px] text-foreground-500 mt-0.5 leading-tight">{card.sub}</p>
                    </div>
                  ))}
                </div>
                <div className="text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative manager view — not live workshop data
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-xl lg:max-w-none order-1 lg:order-2">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Spot delays before they disrupt the day
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              See jobs running behind, vehicles waiting for approval, parts not yet delivered and
              technicians at capacity — all in one view.
            </p>

            <div className="mt-6">
              <p className="text-xs font-semibold text-foreground-500 uppercase tracking-wider mb-3">
                Manager actions
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {managerActions.map((action, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-sm text-foreground-700 bg-background-100 rounded-lg px-3 py-2">
                    <div className="w-7 h-7 flex items-center justify-center rounded-md bg-primary-50 text-primary-600 flex-shrink-0">
                      <i className={`${action.icon} text-sm`} aria-hidden="true"></i>
                    </div>
                    <span>{action.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-5 text-xs text-foreground-500 flex items-start gap-1.5">
              <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
              <span>Manager tools help identify issues for action. They do not automatically resolve delays.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WorkshopSafeguardsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Workshop safeguards built in
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            GarageFlow includes controls designed to help garages work safely, responsibly and transparently.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-5xl mx-auto">
          {safeguardItems.map((item, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-lg p-5">
              <div className="w-9 h-9 flex items-center justify-center rounded-md bg-secondary-50 text-secondary-600 mb-3">
                <i className={`${item.icon} text-base`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{item.title}</h3>
              <p className="text-xs text-foreground-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WorkshopRelatedSection() {
  const features = [
    {
      icon: 'ri-dashboard-line',
      title: 'Garage Management',
      desc: 'Connect workshop work with customers, vehicles, staff and financial records.',
      href: '/garage-management',
    },
    {
      icon: 'ri-store-2-line',
      title: 'Parts & Stock',
      desc: 'Track stock, suppliers, purchase orders and parts allocated to jobs.',
      href: '/parts-stock',
    },
    {
      icon: 'ri-user-heart-line',
      title: 'Customer Portal',
      desc: 'Let customers review bookings, approve quotes and access vehicle history.',
      href: '/customer-portal',
    },
    {
      icon: 'ri-bank-card-line',
      title: 'Payments',
      desc: 'Turn completed work into invoices and track payment status.',
      href: '/payments',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Explore more GarageFlow features
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 max-w-5xl mx-auto">
          {features.map((feature) => (
            <Link
              key={feature.href}
              to={feature.href}
              className="bg-background-50 border border-background-200 rounded-xl p-6 hover:border-primary-300 hover:bg-primary-50/30 transition-all group cursor-pointer"
            >
              <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-4 group-hover:bg-primary-100 transition-colors">
                <i className={`${feature.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground-900 mb-1.5 group-hover:text-primary-700 transition-colors">
                {feature.title}
              </h3>
              <p className="text-sm text-foreground-600 leading-relaxed">
                {feature.desc}
              </p>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary-600">
                <span>Learn more</span>
                <i className="ri-arrow-right-line text-base transition-transform group-hover:translate-x-0.5" aria-hidden="true"></i>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}