import { Link } from 'react-router-dom';

const productAreas = [
  {
    icon: 'ri-dashboard-line',
    title: 'Garage Management',
    desc: 'Bring customers, vehicles, bookings and operational records together.',
    link: '/garage-management',
  },
  {
    icon: 'ri-tools-line',
    title: 'Workshop & Job Cards',
    desc: 'Plan work, assign technicians and follow job progress.',
    link: '/workshop',
  },
  {
    icon: 'ri-archive-line',
    title: 'Parts & Stock',
    desc: 'Connect parts usage and stock activity to workshop work.',
    link: '/parts-stock',
  },
  {
    icon: 'ri-user-heart-line',
    title: 'Customer Portal',
    desc: 'Give customers a clearer route to review updates and approvals.',
    link: '/customer-portal',
  },
  {
    icon: 'ri-bank-card-line',
    title: 'Invoicing & Payments',
    desc: 'Move completed work into clear invoices and tracked payments.',
    link: '/payments',
  },
];

export default function ProductAreasSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Explore the product areas
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5 max-w-6xl mx-auto">
          {productAreas.map((area, i) => (
            <Link
              key={i}
              to={area.link}
              className="group bg-background-50 border border-background-200 rounded-xl p-5 flex flex-col items-center text-center gap-3 hover:border-primary-300 hover:bg-primary-50/30 transition-all cursor-pointer"
            >
              <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-accent-50 text-accent-600 group-hover:bg-accent-100 transition-colors">
                <i className={`${area.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 group-hover:text-primary-700 transition-colors">
                {area.title}
              </h3>
              <p className="text-sm text-foreground-600 leading-relaxed">{area.desc}</p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 group-hover:gap-1.5 transition-all">
                Learn more
                <i className="ri-arrow-right-line text-xs" aria-hidden="true"></i>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}