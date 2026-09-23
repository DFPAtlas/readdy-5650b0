import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const integrationCategories = [
  { icon: 'ri-bank-card-line', label: 'Payments', position: 'top-right' },
  { icon: 'ri-calculator-line', label: 'Accounting', position: 'right' },
  { icon: 'ri-mail-line', label: 'Email', position: 'bottom-right' },
  { icon: 'ri-chat-3-line', label: 'Messaging', position: 'bottom-left' },
  { icon: 'ri-phone-line', label: 'Telephony', position: 'left' },
  { icon: 'ri-car-line', label: 'Vehicle data', position: 'top-left' },
];

export default function IntegrationsHero() {
  return (
    <section className="relative w-full overflow-hidden bg-background-50">
      <div className="absolute inset-0 bg-gradient-to-br from-accent-50/30 via-background-50 to-secondary-50/20" />
      <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600 bg-accent-50 px-3 py-1 rounded-full mb-5">
              GarageFlow Integrations
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
              Connect the tools around your garage workflow.
            </h1>
            <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-lg leading-relaxed">
              Bring selected payment, accounting and communication services into a more connected journey&mdash;from customer booking and workshop updates to invoices and payment.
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
              Every integration shown reflects verified implementation or confirmed product planning.
            </p>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
              <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <i className="ri-node-tree text-accent-400" aria-hidden="true"></i>
                  <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">
                    Integration overview
                  </span>
                </div>
                <span className="text-[10px] text-foreground-500 bg-background-300 px-1.5 py-0.5 rounded">
                  Product illustration
                </span>
              </div>

              <div className="p-5">
                <div className="relative h-[300px] flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-28 h-28 rounded-full bg-accent-50 border-2 border-accent-200 flex flex-col items-center justify-center">
                      <div className="w-9 h-9 flex items-center justify-center bg-primary-500 rounded-lg mb-1">
                        <i className="ri-tools-fill text-background-50 text-base"></i>
                      </div>
                      <span className="text-[10px] font-bold text-foreground-900">GarageFlow</span>
                    </div>
                  </div>

                  <div className="absolute inset-0">
                    <div className="absolute top-4 right-12 flex items-center gap-2 bg-background-100 border border-background-200 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50">
                        <i className="ri-bank-card-line text-secondary-600 text-sm" aria-hidden="true"></i>
                      </div>
                      <span className="text-xs font-medium text-foreground-700">Payments</span>
                    </div>

                    <div className="absolute top-20 right-0 flex items-center gap-2 bg-background-100 border border-background-200 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50">
                        <i className="ri-calculator-line text-secondary-600 text-sm" aria-hidden="true"></i>
                      </div>
                      <span className="text-xs font-medium text-foreground-700">Accounting</span>
                    </div>

                    <div className="absolute bottom-10 right-12 flex items-center gap-2 bg-background-100 border border-background-200 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50">
                        <i className="ri-mail-line text-secondary-600 text-sm" aria-hidden="true"></i>
                      </div>
                      <span className="text-xs font-medium text-foreground-700">Email</span>
                    </div>

                    <div className="absolute bottom-10 left-12 flex items-center gap-2 bg-background-100 border border-background-200 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50">
                        <i className="ri-chat-3-line text-secondary-600 text-sm" aria-hidden="true"></i>
                      </div>
                      <span className="text-xs font-medium text-foreground-700">Messaging</span>
                    </div>

                    <div className="absolute top-20 left-0 flex items-center gap-2 bg-background-100 border border-background-200 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50">
                        <i className="ri-phone-line text-secondary-600 text-sm" aria-hidden="true"></i>
                      </div>
                      <span className="text-xs font-medium text-foreground-700">Telephony</span>
                    </div>

                    <div className="absolute top-4 left-12 flex items-center gap-2 bg-background-100 border border-background-200 rounded-lg px-3 py-2">
                      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50">
                        <i className="ri-car-line text-secondary-600 text-sm" aria-hidden="true"></i>
                      </div>
                      <span className="text-xs font-medium text-foreground-700">Vehicle data</span>
                    </div>
                  </div>

                  <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                    <line x1="50%" y1="50%" x2="220" y2="52" stroke="currentColor" strokeWidth="1" className="text-secondary-200/60" />
                    <line x1="50%" y1="50%" x2="340" y2="128" stroke="currentColor" strokeWidth="1" className="text-secondary-200/60" />
                    <line x1="50%" y1="50%" x2="220" y2="230" stroke="currentColor" strokeWidth="1" className="text-secondary-200/60" />
                    <line x1="50%" y1="50%" x2="120" y2="230" stroke="currentColor" strokeWidth="1" className="text-secondary-200/60" />
                    <line x1="50%" y1="50%" x2="0" y2="128" stroke="currentColor" strokeWidth="1" className="text-secondary-200/60" />
                    <line x1="50%" y1="50%" x2="120" y2="52" stroke="currentColor" strokeWidth="1" className="text-secondary-200/60" />
                  </svg>
                </div>

                <div className="mt-2 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Product illustration — categories shown, not specific providers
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