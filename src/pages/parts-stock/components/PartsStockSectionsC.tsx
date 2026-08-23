import { Link } from 'react-router-dom';

const reportingCards = [
  { icon: 'ri-bar-chart-2-line', title: 'Parts usage by job', desc: 'See which parts are used most frequently and which jobs consume the most stock.' },
  { icon: 'ri-funds-line', title: 'Stock value summary', desc: 'Understand the total value of parts held across all stock locations.' },
  { icon: 'ri-file-list-3-line', title: 'Purchase order history', desc: 'Review past orders by supplier, date range or part to plan future purchasing.' },
  { icon: 'ri-truck-line', title: 'Supplier lead times', desc: 'Track how long each supplier typically takes to help staff choose where to order.' },
  { icon: 'ri-exchange-line', title: 'Stock movement log', desc: 'See every addition, allocation, return and adjustment with timestamps and user details.' },
  { icon: 'ri-download-line', title: 'Export-ready records', desc: 'Download parts, stock and supplier data for offline review or external analysis.' },
  { icon: 'ri-line-chart-line', title: 'Consumption trends', desc: 'Review parts usage over time to identify seasonal demand patterns.' },
  { icon: 'ri-alert-line', title: 'Reorder recommendations', desc: 'See parts approaching or below reorder levels with suggested order quantities.' },
];

const safeguardsCards = [
  { icon: 'ri-shield-user-line', title: 'Role-based access', desc: 'Control which staff can view stock levels, create purchase orders, receive deliveries or adjust stock.' },
  { icon: 'ri-history-line', title: 'Recorded stock movements', desc: 'Every stock addition, allocation, return and adjustment is logged with the user identity and timestamp.' },
  { icon: 'ri-check-double-line', title: 'Delivery verification', desc: 'Received deliveries must be checked against the purchase order before stock levels update.' },
  { icon: 'ri-error-warning-line', title: 'Clear error states', desc: 'Failed stock movements and incomplete deliveries should be clearly indicated, not silently applied.' },
  { icon: 'ri-file-copy-line', title: 'Audit trail', desc: 'Purchase order creation, delivery receipt, allocation to jobs and stock adjustments form a traceable record.' },
  { icon: 'ri-price-tag-3-line', title: 'Pricing controls', desc: 'Cost and selling prices are stored with each part. Changes can be reviewed as part of the audit record.' },
];

const relatedPages = [
  {
    title: 'Workshop & Job Cards',
    desc: 'Plan work, assign technicians and follow job progress from booking to completion.',
    link: '/workshop',
    icon: 'ri-tools-line',
  },
  {
    title: 'Garage Management',
    desc: 'Bring customers, vehicles, bookings and operational records together.',
    link: '/garage-management',
    icon: 'ri-dashboard-line',
  },
  {
    title: 'Invoicing & Payments',
    desc: 'Move completed work into clear invoices with parts and labour that flow from the job.',
    link: '/payments',
    icon: 'ri-bank-card-line',
  },
  {
    title: 'View Pricing',
    desc: 'See which GarageFlow plans include parts and stock management features.',
    link: '/pricing',
    icon: 'ri-price-tag-3-line',
  },
];

export function ReportingSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Understand what your parts stock is doing
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Reporting that helps garage staff review parts usage, stock value, supplier
            performance and reorder needs — without spreadsheets.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-5xl mx-auto">
          {reportingCards.map((card, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5 hover:border-background-300 transition-colors">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-accent-50 text-accent-600 mb-3">
                <i className={`${card.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{card.title}</h3>
              <p className="text-xs text-foreground-600 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-accent-50 border border-accent-200 rounded-xl p-5 max-w-3xl mx-auto">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-accent-100 text-accent-600 flex-shrink-0">
              <i className="ri-information-line text-base" aria-hidden="true"></i>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground-900 mb-1">Important</p>
              <p className="text-xs text-foreground-600 leading-relaxed">
                GarageFlow can help organise parts and stock records, but it does not provide accounting,
                tax or business advice. Cost, selling-price and VAT configuration depend on each
                garage&apos;s circumstances. The garage and its accountant remain responsible for
                accurate financial records and tax treatment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SafeguardsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Built around control and traceability
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Parts and stock management should give the team confidence that records are
            accurate and changes are tracked.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-5xl mx-auto">
          {safeguardsCards.map((card, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5 hover:border-background-300 transition-colors">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50 text-secondary-600 mb-3">
                <i className={`${card.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{card.title}</h3>
              <p className="text-xs text-foreground-600 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-foreground-500 max-w-xl mx-auto">
          GarageFlow provides workflow software. Garages remain responsible for physical stock
          management, supplier relationships and accurate record-keeping.
        </p>
      </div>
    </section>
  );
}

export function RelatedPartsPagesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Explore more GarageFlow
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-5xl mx-auto">
          {relatedPages.map((page) => (
            <Link
              key={page.link}
              to={page.link}
              className="group bg-background-50 border border-background-200 rounded-xl p-5 hover:border-primary-300 hover:bg-primary-50/30 transition-colors"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-3 group-hover:bg-primary-100 transition-colors">
                <i className={`${page.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1.5 group-hover:text-primary-700 transition-colors">
                {page.title}
              </h3>
              <p className="text-xs text-foreground-600 leading-relaxed mb-3">{page.desc}</p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 group-hover:text-primary-700 transition-colors">
                Learn more
                <i className="ri-arrow-right-line text-[10px]" aria-hidden="true"></i>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}