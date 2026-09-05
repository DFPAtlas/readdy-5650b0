import { Link } from 'react-router-dom';

const features = [
  {
    icon: 'ri-kanban-view',
    title: 'Live Workshop Kanban',
    desc: 'Track every job card through the workshop with technician time timers and real-time status.',
    href: '/workshop',
    accent: 'text-primary-400 bg-primary-500/10',
  },
  {
    icon: 'ri-archive-drawer-line',
    title: 'Inventory & Parts Control',
    desc: 'Purchase orders, stock counts and a full supplier catalogue — with automatic low-stock alerts.',
    href: '/parts-stock',
    accent: 'text-accent-400 bg-accent-500/10',
  },
  {
    icon: 'ri-building-4-line',
    title: 'Multi-Branch & Fleet Portals',
    desc: 'Automated invoicing, customer authorisation approvals and real-time fleet account visibility.',
    href: '/customer-portal',
    accent: 'text-primary-400 bg-primary-500/10',
  },
  {
    icon: 'ri-exchange-funds-line',
    title: 'Accounting Sync',
    desc: 'Direct Xero integration and instant payment links that close the loop from job to paid.',
    href: '/integrations',
    accent: 'text-accent-400 bg-accent-500/10',
  },
];

export default function FeatureGrid() {
  return (
    <section className="py-20 md:py-28 bg-background-100/40 border-y border-background-200">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-400">Core Platform</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
            Everything your garage runs on, in one place
          </h2>
          <p className="mt-4 text-base text-foreground-500 leading-relaxed">
            Four tightly-integrated capabilities that replace the patchwork of spreadsheets, paper
            job cards and missed calls.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => (
            <Link
              key={f.title}
              to={f.href}
              className="group relative rounded-lg border border-background-200 bg-background-100 p-6 transition-colors duration-200 hover:border-primary-500/40"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${f.accent}`}>
                <i className={`${f.icon} text-xl`} aria-hidden="true"></i>
              </span>
              <h3 className="mt-4 text-base font-semibold text-foreground-200 font-heading">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-foreground-500 leading-relaxed">{f.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Learn more <i className="ri-arrow-right-line" aria-hidden="true"></i>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}