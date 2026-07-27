import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

export function PaymentsFinanceSection() {
  const paymentMethods = [
    { icon: 'ri-bank-card-line', label: 'Card payment', active: true },
    { icon: 'ri-money-pound-box-line', label: 'Cash', active: false },
    { icon: 'ri-bank-line', label: 'Bank transfer', active: false },
    { icon: 'ri-send-plane-line', label: 'Send payment link', active: false },
    { icon: 'ri-funds-line', label: 'Split payment', active: false },
  ];

  const financeItems = [
    { label: 'Monthly sales', value: '£18,450', trend: '+12%' },
    { label: 'Parts spending', value: '£5,240', trend: '' },
    { label: 'Labour income', value: '£11,860', trend: '+8%' },
    { label: 'Outstanding invoices', value: '£1,240', trend: '' },
    { label: 'VAT estimate', value: '£3,075', trend: '' },
    { label: 'Gross profit estimate', value: '£11,960', trend: '+15%' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <div className="flex-1">
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h3 className="font-heading text-lg font-semibold text-foreground-900 mb-4">
                Take payment at the counter or online
              </h3>

              <div className="bg-background-100 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-foreground-600">Labour</span>
                  <span className="text-sm font-medium text-foreground-800">£220.00</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-foreground-600">Parts</span>
                  <span className="text-sm font-medium text-foreground-800">£86.40</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-foreground-600">VAT</span>
                  <span className="text-sm font-medium text-foreground-800">£61.28</span>
                </div>
                <div className="border-t border-background-200 pt-2 mb-2 flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground-800">Invoice total</span>
                  <span className="text-base font-bold text-foreground-950 font-heading">£367.68</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-foreground-500">Deposit paid</span>
                  <span className="text-sm text-accent-600">-£50.00</span>
                </div>
                <div className="border-t border-background-200 pt-2 flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground-800">Remaining balance</span>
                  <span className="text-lg font-bold text-foreground-950 font-heading">£317.68</span>
                </div>
              </div>

              <p className="text-xs font-semibold text-foreground-700 mb-2">Payment options</p>

              <div className="space-y-2">
                {paymentMethods.map((m, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap ${
                      m.active
                        ? 'bg-primary-500 text-background-50 font-medium'
                        : 'bg-background-100 text-foreground-700 hover:bg-background-200 border border-background-200'
                    }`}
                  >
                    <i className={`${m.icon} text-base`}></i>
                    {m.label}
                    {m.active && <i className="ri-arrow-right-s-line ml-auto"></i>}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-background-50 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap">
                  Take payment
                </button>
                <button type="button" className="px-4 py-2 bg-background-100 hover:bg-background-200 border border-background-200 rounded-lg text-xs font-medium text-foreground-700 transition-colors whitespace-nowrap">
                  Send payment link
                </button>
                <button type="button" className="px-4 py-2 bg-background-100 hover:bg-background-200 border border-background-200 rounded-lg text-xs font-medium text-foreground-700 transition-colors whitespace-nowrap">
                  Print receipt
                </button>
              </div>

              <p className="mt-4 text-[11px] text-foreground-400 text-center">
                Payments processed securely via Stripe
              </p>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h3 className="font-heading text-lg font-semibold text-foreground-900 mb-4">
                Keep cleaner records for your accountant
              </h3>

              <div className="space-y-3 mb-5">
                {financeItems.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-background-100 rounded-lg">
                    <span className="text-sm text-foreground-600">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground-900">{item.value}</span>
                      {item.trend && (
                        <span className="text-[11px] font-medium text-accent-600">{item.trend}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" className="px-4 py-2 bg-background-100 hover:bg-background-200 border border-background-200 rounded-md text-xs font-medium text-foreground-700 transition-colors whitespace-nowrap">
                  Export CSV
                </button>
                <button type="button" className="px-4 py-2 bg-background-100 hover:bg-background-200 border border-background-200 rounded-md text-xs font-medium text-foreground-700 transition-colors whitespace-nowrap">
                  Export Excel
                </button>
                <button type="button" className="px-4 py-2 bg-background-100 hover:bg-background-200 border border-background-200 rounded-md text-xs font-medium text-foreground-700 transition-colors whitespace-nowrap">
                  Create accountant pack
                </button>
              </div>

              <p className="mt-4 text-sm text-foreground-600">
                The platform keeps basic income, expense, invoice and payment records together so the garage can export them for an accountant or accounting application.
              </p>

              <div className="mt-3 p-3 bg-secondary-50/60 border border-secondary-200 rounded-lg">
                <p className="text-xs text-foreground-600">
                  Financial summaries are management information and should be reviewed by a qualified accountant.
                </p>
              </div>
            </div>

            <div className="mt-4 text-center">
              <Link to="/payments">
                <Button variant="outline">Explore Payments</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function KeyBenefitsSection() {
  const benefits = [
    { icon: 'ri-phone-line', title: 'Fewer missed calls', description: 'Capture enquiries even when everyone is working in the workshop.' },
    { icon: 'ri-file-reduce-line', title: 'Less paperwork', description: 'Keep bookings, jobs, parts, payments and records in one system.' },
    { icon: 'ri-notification-3-line', title: 'Better customer updates', description: 'Send clear progress messages, approvals and reminders automatically.' },
    { icon: 'ri-truck-line', title: 'Faster parts handling', description: 'Compare suppliers and scan parts when they arrive at the garage.' },
    { icon: 'ri-list-check-2', title: 'Clearer staff workload', description: 'Give each technician a simple daily job list they can follow.' },
    { icon: 'ri-line-chart-line', title: 'Better business visibility', description: 'See jobs, payments, delays and daily performance from one page.' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Built to make a small garage easier to run
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {benefits.map((b, i) => (
            <div key={i} className="flex gap-4 p-5 bg-background-50 border border-background-200 rounded-lg">
              <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-accent-50 text-accent-600 flex-shrink-0">
                <i className={`${b.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <div>
                <h4 className="font-heading text-base font-semibold text-foreground-900 mb-1.5">{b.title}</h4>
                <p className="text-sm text-foreground-600 leading-relaxed">{b.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}