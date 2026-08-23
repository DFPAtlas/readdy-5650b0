import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

export default function PaymentsHero() {
  return (
    <>
      <section className="relative w-full overflow-hidden bg-background-50">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-50/30 via-background-50 to-primary-50/20" />
        <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 max-w-xl lg:max-w-none">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600 bg-accent-50 px-3 py-1 rounded-full mb-5">
                Quotes, invoices and payments
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
                Turn completed work into clear invoices and faster payment.
              </h1>
              <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-lg leading-relaxed">
                Create quotes, record customer approval, issue VAT-ready invoices, send secure
                payment links and track what has been paid — all connected to the workshop job.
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
                Online payments require the garage to complete payment-provider setup. No card
                required to apply for founding access.
              </p>
            </div>

            <div className="flex-1 w-full max-w-lg">
              <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-foreground-900 px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <i className="ri-file-text-line text-accent-400" aria-hidden="true"></i>
                    <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                      Invoice INV-2094
                    </span>
                  </div>
                  <span className="text-xs text-background-400">Issued 7 Aug 2026</span>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-background-200">
                    <div>
                      <p className="text-sm font-semibold text-foreground-900">Williams Automotive</p>
                      <p className="text-xs text-foreground-500">12 Bridge Street, Leicester LE4 5NP</p>
                    </div>
                    <StatusBadge label="Part-paid" variant="warning" size="sm" />
                  </div>

                  <div className="mb-4 pb-4 border-b border-background-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-foreground-500">Customer</span>
                      <span className="text-xs font-medium text-foreground-800">Sarah Jennings</span>
                    </div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-foreground-500">Vehicle</span>
                      <span className="text-xs font-medium text-foreground-800">AE67 JKY — Ford Focus</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-foreground-500">Job reference</span>
                      <span className="text-xs font-medium text-foreground-800">J-1033</span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4 pb-4 border-b border-background-200">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground-600">Brake pads &amp; discs — front (parts)</span>
                      <span className="font-medium text-foreground-900">£190.00</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground-600">Brake pads &amp; discs — front (labour)</span>
                      <span className="font-medium text-foreground-900">£72.00</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground-600">Brake fluid — flush and replace</span>
                      <span className="font-medium text-foreground-900">£38.00</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-foreground-500">
                      <span>Subtotal</span>
                      <span>£300.00</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-foreground-500">
                      <span>VAT (20%)</span>
                      <span>£60.00</span>
                    </div>
                  </div>

                  <div className="mb-4 pb-4 border-b border-background-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-foreground-950">Total</span>
                      <span className="text-sm font-bold text-foreground-950">£360.00</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-foreground-500">Amount paid</span>
                      <span className="font-medium text-accent-600">£120.00</span>
                    </div>
                    <div className="flex items-center justify-between text-xs mt-0.5">
                      <span className="text-foreground-500">Remaining balance</span>
                      <span className="font-semibold text-red-600">£240.00</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-foreground-500">Due 21 Aug 2026</span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-700 text-xs font-semibold rounded-md cursor-pointer hover:bg-primary-100 transition-colors">
                      <i className="ri-send-plane-line" aria-hidden="true"></i>
                      Send payment link
                    </span>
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

      <section className="py-14 md:py-18 bg-background-100/60">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              One connected financial workflow
            </h2>
            <p className="mt-3 text-base text-foreground-600 leading-relaxed">
              The quote, job card, invoice and payment record stay linked. When the workshop
              completes the work, the garage has everything it needs to issue an accurate invoice
              without re-entering information.
            </p>
          </div>

          <div className="relative max-w-5xl mx-auto">
            <div className="hidden lg:block absolute top-8 left-[calc(7.14%+1rem)] right-[calc(7.14%+1rem)] h-0.5 bg-background-300" aria-hidden="true" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4 md:gap-3">
              {[
                { step: 1, title: 'Build quote', icon: 'ri-file-list-3-line', desc: 'Create a quote with labour, parts, VAT and optional discounts.' },
                { step: 2, title: 'Send to customer', icon: 'ri-send-plane-line', desc: 'Share a secure quote link for the customer to review.' },
                { step: 3, title: 'Record approval', icon: 'ri-check-double-line', desc: 'Capture the customer decision with a timestamp and audit record.' },
                { step: 4, title: 'Complete work', icon: 'ri-tools-line', desc: 'Workshop finishes the approved jobs and records labour and parts.' },
                { step: 5, title: 'Create invoice', icon: 'ri-file-text-line', desc: 'Convert the approved quote and completed work into an itemised invoice.' },
                { step: 6, title: 'Send payment request', icon: 'ri-bank-card-line', desc: 'Issue a secure payment link referencing the invoice.' },
                { step: 7, title: 'Record &amp; reconcile', icon: 'ri-checkbox-circle-line', desc: 'Match the provider-confirmed payment to the invoice.' },
              ].map((item) => (
                <div key={item.step} className="relative flex flex-col items-center text-center group">
                  <div className="relative z-10 w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-full bg-background-50 border-2 border-primary-500 text-primary-600 mb-3 group-hover:bg-primary-500 group-hover:text-background-50 transition-colors">
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center rounded-full bg-primary-500 text-background-50 text-[10px] font-bold">
                      {item.step}
                    </span>
                    <i className={`${item.icon} text-lg`} aria-hidden="true"></i>
                  </div>
                  <h3 className="text-xs font-semibold text-foreground-900 mb-1 whitespace-nowrap">{item.title}</h3>
                  <p className="text-[11px] text-foreground-500 leading-relaxed max-w-[140px]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}