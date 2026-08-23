import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

const portalOverview = [
  { label: 'Garage', value: 'Williams Automotive', icon: 'ri-building-line' },
  { label: 'Customer', value: 'Sarah Jennings', icon: 'ri-user-line' },
  { label: 'Vehicles', value: '2 registered', icon: 'ri-car-line' },
  { label: 'Next booking', value: '22 Aug 2026', icon: 'ri-calendar-check-line' },
  { label: 'Quote awaiting', value: 'Brake pads — £218', icon: 'ri-file-list-3-line' },
  { label: 'Outstanding invoice', value: 'INV-1047 — £340', icon: 'ri-bank-card-line' },
  { label: 'MOT due', value: 'AE67 JKY — 14 Oct', icon: 'ri-file-warning-line' },
  { label: 'Last service', value: '3,200 miles ago', icon: 'ri-history-line' },
];

export default function CustomerPortalHero() {
  return (
    <>
      <section className="relative w-full overflow-hidden bg-background-50">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-50/30 via-background-50 to-primary-50/20" />
        <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 max-w-xl lg:max-w-none">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600 bg-accent-50 px-3 py-1 rounded-full mb-5">
                Customer self-service
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
                Give customers a clearer view of their vehicle and your work.
              </h1>
              <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-lg leading-relaxed">
                Let customers access bookings, vehicle history, quotes, approvals and invoices
                through a simple portal connected to your GarageFlow records.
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
                Customer Portal access is available on eligible GarageFlow plans.
              </p>
            </div>

            <div className="flex-1 w-full max-w-lg">
              <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-accent-100 flex items-center justify-center text-accent-600 text-xs font-bold">
                      WA
                    </div>
                    <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                      Customer Portal
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="ri-more-line text-background-400 text-sm" aria-hidden="true"></i>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-background-200">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-bold">
                      SJ
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground-900">Welcome back, Sarah</p>
                      <p className="text-xs text-foreground-500">Last signed in 5 Aug 2026</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {portalOverview.map((item) => (
                      <div
                        key={item.label}
                        className="bg-background-100 rounded-lg p-3"
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <div className="w-5 h-5 flex items-center justify-center rounded-md bg-accent-50 text-accent-500">
                            <i className={`${item.icon} text-[10px]`} aria-hidden="true"></i>
                          </div>
                          <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider">
                            {item.label}
                          </p>
                        </div>
                        <p className="text-xs font-medium text-foreground-800 ml-6.5">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 bg-accent-50 border border-accent-200 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 flex items-center justify-center rounded-full bg-accent-100 text-accent-600 flex-shrink-0">
                        <i className="ri-settings-3-line text-xs" aria-hidden="true"></i>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-foreground-900">Communication preferences</p>
                        <p className="text-[10px] text-foreground-500">Email, SMS &amp; reminders — manage settings</p>
                      </div>
                      <i className="ri-arrow-right-s-line text-accent-500 text-sm" aria-hidden="true"></i>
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
              Better visibility for customers. Less repeated admin for the garage.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
            <div className="bg-background-50 border border-background-200 rounded-xl p-6 md:p-8">
              <h3 className="text-base font-semibold text-accent-700 mb-5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent-500" aria-hidden="true"></span>
                For customers
              </h3>
              <ul className="space-y-3">
                {[
                  'View their vehicles in one place',
                  'See upcoming bookings',
                  'Review recorded service history',
                  'Follow permitted job-status updates',
                  'Approve or decline quoted work',
                  'View invoices and payment status',
                  'Manage communication preferences',
                  'Find garage contact details',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-7 h-7 flex items-center justify-center rounded-md bg-accent-50 text-accent-600 flex-shrink-0 mt-0.5">
                      <i className="ri-check-line text-sm" aria-hidden="true"></i>
                    </div>
                    <span className="text-sm text-foreground-700 leading-relaxed pt-0.5">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-primary-50/50 border border-primary-200 rounded-xl p-6 md:p-8">
              <h3 className="text-base font-semibold text-primary-700 mb-5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-500" aria-hidden="true"></span>
                For garages
              </h3>
              <ul className="space-y-3">
                {[
                  'Keep customer actions connected to the job',
                  'Reduce repeated status enquiries',
                  'Record quote decisions clearly',
                  'Make invoice information easier to access',
                  'Keep vehicle history organised',
                  'Maintain communication preferences',
                  'Provide a consistent customer experience',
                  'Retain control over what information is shared',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-7 h-7 flex items-center justify-center rounded-md bg-primary-100 text-primary-600 flex-shrink-0 mt-0.5">
                      <i className="ri-check-line text-sm" aria-hidden="true"></i>
                    </div>
                    <span className="text-sm text-foreground-800 leading-relaxed pt-0.5">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-foreground-500 max-w-xl mx-auto">
            Customer Portal gives garages a professional self-service experience without
            guaranteeing a specific reduction in phone enquiries or admin time.
          </p>
        </div>
      </section>
    </>
  );
}