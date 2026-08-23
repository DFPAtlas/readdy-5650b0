import { Link } from 'react-router-dom';

const workflowNodes = [
  { label: 'Booking', icon: 'ri-calendar-check-line', desc: 'Customer booking captured' },
  { label: 'Vehicle', icon: 'ri-car-line', desc: 'Vehicle checked in' },
  { label: 'Job Card', icon: 'ri-clipboard-line', desc: 'Digital job card opened' },
  { label: 'Parts', icon: 'ri-tools-line', desc: 'Parts allocated to job' },
  { label: 'Approval', icon: 'ri-shield-check-line', desc: 'Customer approves work' },
  { label: 'Invoice', icon: 'ri-file-list-3-line', desc: 'Work converted to invoice' },
  { label: 'Payment', icon: 'ri-bank-card-line', desc: 'Payment recorded and reconciled' },
];

export default function AboutHero() {
  return (
    <section className="relative w-full overflow-hidden bg-background-50">
      <div className="absolute inset-0 bg-gradient-to-br from-accent-50/40 via-background-50 to-primary-50/20" />
      <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600 bg-accent-50 px-3 py-1 rounded-full mb-5">
              About GarageFlow
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
              Garage software shaped around the way independent workshops actually work.
            </h1>
            <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-lg leading-relaxed">
              GarageFlow brings bookings, customers, vehicles, workshop jobs, parts, invoices and
              payments into one connected workspace—helping independent garages spend less time
              chasing information and more time running the workshop.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Link to="/founding-application">
                <button className="inline-flex items-center justify-center px-6 py-3 text-base font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer">
                  Apply for Founding Access
                </button>
              </Link>
              <Link to="/garage-management">
                <button className="inline-flex items-center justify-center px-6 py-3 text-base font-semibold text-foreground-800 bg-transparent border border-background-300 hover:bg-background-100 hover:border-background-400 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer">
                  Explore GarageFlow
                </button>
              </Link>
            </div>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                  Connected workflow
                </span>
                <span className="text-[10px] text-background-400">
                  Booking to payment
                </span>
              </div>

              <div className="p-5">
                <div className="space-y-0">
                  {workflowNodes.map((node, i) => (
                    <div key={node.label} className="flex items-center gap-3 relative">
                      <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${
                          i === 0 ? 'bg-primary-100 text-primary-600' :
                          i === workflowNodes.length - 1 ? 'bg-accent-100 text-accent-600' :
                          'bg-background-100 text-foreground-500'
                        }`}>
                          <i className={`${node.icon} text-base`} aria-hidden="true"></i>
                        </div>
                        {i < workflowNodes.length - 1 && (
                          <div className="w-0.5 h-5 bg-background-200" aria-hidden="true" />
                        )}
                      </div>
                      <div className="flex-1 bg-background-100 rounded-lg px-3 py-2.5">
                        <p className="text-sm font-semibold text-foreground-900">{node.label}</p>
                        <p className="text-xs text-foreground-500 leading-relaxed">{node.desc}</p>
                      </div>
                      {i < workflowNodes.length - 1 && (
                        <div className="absolute left-[19px] top-10 w-5 h-0 flex items-center justify-center" aria-hidden="true">
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 text-center">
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
  );
}