import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

const dashboardStats = [
  { value: '12', label: 'Jobs booked today', icon: 'ri-calendar-check-line', variant: 'info' as const },
  { value: '5', label: 'Vehicles in progress', icon: 'ri-tools-line', variant: 'warning' as const },
  { value: '3', label: 'Quotes awaiting approval', icon: 'ri-file-list-3-line', variant: 'warning' as const },
  { value: '2', label: 'Vehicles ready for collection', icon: 'ri-car-line', variant: 'positive' as const },
  { value: '£1,860', label: "Today's sales", icon: 'ri-money-pound-circle-line', variant: 'positive' as const },
  { value: '£3,420', label: 'Outstanding invoices', icon: 'ri-bank-card-line', variant: 'urgent' as const },
  { value: '4', label: 'Staff currently active', icon: 'ri-team-line', variant: 'info' as const },
  { value: '67%', label: 'Workshop capacity', icon: 'ri-dashboard-line', variant: 'neutral' as const },
];

const variantColors: Record<string, string> = {
  info: 'bg-primary-50 text-primary-600',
  warning: 'bg-secondary-50 text-secondary-600',
  positive: 'bg-accent-50 text-accent-600',
  urgent: 'bg-accent-50 text-accent-600',
  neutral: 'bg-background-100 text-foreground-500',
};

export default function GarageManagementHero() {
  return (
    <>
      <section className="relative w-full overflow-hidden bg-background-50">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50/30 via-background-50 to-accent-50/20" />
        <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 max-w-xl lg:max-w-none">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary-600 bg-primary-50 px-3 py-1 rounded-full mb-5">
                Garage management without the paperwork
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
                Run your whole garage from one clear dashboard.
              </h1>
              <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-lg leading-relaxed">
                Keep customers, vehicles, bookings, workshop jobs, quotes, invoices and staff
                activity connected in one straightforward system built for independent garages.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <Link to="/founding-application">
                  <Button variant="primary" size="lg">
                    Apply for Founding Access
                  </Button>
                </Link>
                <Link to="/demo">
                  <Button variant="outline" size="lg">
                    Book a Demo
                  </Button>
                </Link>
              </div>
              <p className="mt-5 text-xs text-foreground-500">
                60-day founding pilot. No card required to apply. Designed for independent UK garages.
              </p>
            </div>

            <div className="flex-1 w-full max-w-lg">
              <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                      Workshop Dashboard
                    </span>
                  </div>
                  <span className="text-xs text-background-400">
                    Thu 8 Aug, 14:32
                  </span>
                </div>

                <div className="p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                    {dashboardStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-background-100 rounded-lg p-3 text-center"
                      >
                        <div className={`w-8 h-8 flex items-center justify-center rounded-md ${variantColors[stat.variant]} mx-auto mb-2`}>
                          <i className={`${stat.icon} text-sm`} aria-hidden="true"></i>
                        </div>
                        <p className="text-lg md:text-xl font-bold text-foreground-950 font-heading">
                          {stat.value}
                        </p>
                        <p className="text-[10px] text-foreground-500 mt-0.5 leading-tight">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-background-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-foreground-700 uppercase tracking-wider">
                        Current job stages
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { col: 'Arrived', count: 2, variant: 'info' as const },
                        { col: 'Diagnosing', count: 1, variant: 'warning' as const },
                        { col: 'Repairing', count: 3, variant: 'warning' as const },
                        { col: 'Ready', count: 2, variant: 'positive' as const },
                      ].map((c) => (
                        <div key={c.col} className="bg-background-100 rounded-md p-2 text-center">
                          <StatusBadge label={c.col} size="sm" variant={c.variant} />
                          <p className="text-lg font-bold text-foreground-950 font-heading mt-1">
                            {c.count}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                      <i className="ri-information-line"></i>
                      Product interface preview — illustrative data only
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-18 bg-background-100/60">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Everything your team needs, connected
            </h2>
            <p className="mt-3 text-base text-foreground-600 leading-relaxed">
              GarageFlow keeps the front desk, workshop floor and business records working from the
              same information. Update a job once and the right status is available wherever your
              team needs it.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-4xl mx-auto">
            {[
              { icon: 'ri-user-heart-line', title: 'Customers and vehicles', desc: 'Keep contact details, vehicle records, MOT and service history, quotes and invoices together.', href: '/garage-management' },
              { icon: 'ri-calendar-check-line', title: 'Workshop diary', desc: 'Book, reschedule and manage your workshop calendar with clear visibility of available capacity.', href: '/garage-management' },
              { icon: 'ri-tools-line', title: 'Jobs and inspections', desc: 'Create structured digital job cards with assigned technicians, tasks and inspection records.', href: '/workshop' },
              { icon: 'ri-file-list-3-line', title: 'Quotes and approvals', desc: 'Send digital quotes for customer approval with clear cost breakdowns and recommended work.', href: '/garage-management' },
              { icon: 'ri-bank-card-line', title: 'Invoices and payments', desc: 'Convert quotes to invoices, accept card payments and track what has been paid.', href: '/payments' },
              { icon: 'ri-team-line', title: 'Staff and performance', desc: 'Assign work, track technician efficiency and monitor workshop output across your team.', href: '/garage-management' },
            ].map((card, i) => (
              <div
                key={i}
                className="bg-background-50 border border-background-200 rounded-lg p-5 flex gap-4 hover:border-background-300 transition-colors"
              >
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 flex-shrink-0">
                  <i className={`${card.icon} text-lg`} aria-hidden="true"></i>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground-900 mb-1">{card.title}</h3>
                  <p className="text-sm text-foreground-600 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}