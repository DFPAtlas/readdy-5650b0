import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const protectedLayers = [
  { icon: 'ri-user-3-line', label: 'User accounts' },
  { icon: 'ri-car-line', label: 'Vehicle records' },
  { icon: 'ri-file-list-3-line', label: 'Workshop jobs' },
  { icon: 'ri-shield-check-line', label: 'Customer records' },
  { icon: 'ri-file-text-line', label: 'Documents' },
  { icon: 'ri-bill-line', label: 'Invoices' },
];

export default function SecurityHero() {
  return (
    <section className="relative w-full overflow-hidden bg-background-50">
      <div className="absolute inset-0 bg-gradient-to-br from-secondary-50/40 via-background-50 to-accent-50/20" />
      <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary-600 bg-secondary-50 px-3 py-1 rounded-full mb-5">
              Security and data protection
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
              Protecting the information that keeps your garage moving.
            </h1>
            <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-lg leading-relaxed">
              GarageFlow is designed to help garages manage customer, vehicle and workshop information with controlled access, clear records and responsible data handling.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Link to="/privacy">
                <Button variant="primary" size="lg">
                  Read our Privacy Notice
                </Button>
              </Link>
              <Link to="/support">
                <Button variant="outline" size="lg">
                  Report a Security Concern
                </Button>
              </Link>
            </div>
            <p className="mt-5 text-xs text-foreground-500">
              Security, access control and responsible data handling are part of the product foundation.
            </p>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <i className="ri-shield-check-line text-secondary-400" aria-hidden="true"></i>
                  <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                    Layered protection
                  </span>
                </div>
                <span className="text-[10px] text-background-400 bg-background-700 px-1.5 py-0.5 rounded">
                  Product illustration
                </span>
              </div>

              <div className="p-5">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-secondary-50 border-2 border-secondary-200 flex items-center justify-center">
                      <i className="ri-shield-keyhole-line text-secondary-500 text-2xl" aria-hidden="true"></i>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-4 pb-4">
                    {protectedLayers.slice(0, 3).map((layer) => (
                      <div
                        key={layer.label}
                        className="bg-background-100 rounded-lg border border-background-200 p-3 flex flex-col items-center gap-1.5 text-center mt-4"
                      >
                        <div className="w-9 h-9 flex items-center justify-center rounded-full bg-secondary-50">
                          <i className={`${layer.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                        </div>
                        <span className="text-[11px] font-medium text-foreground-700 leading-tight">
                          {layer.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {protectedLayers.slice(3).map((layer) => (
                      <div
                        key={layer.label}
                        className="bg-background-100 rounded-lg border border-background-200 p-3 flex flex-col items-center gap-1.5 text-center"
                      >
                        <div className="w-9 h-9 flex items-center justify-center rounded-full bg-secondary-50">
                          <i className={`${layer.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                        </div>
                        <span className="text-[11px] font-medium text-foreground-700 leading-tight">
                          {layer.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-0.5" aria-hidden="true">
                    <div className="absolute left-0 top-1/2 w-[22%] h-px bg-secondary-300/50" />
                    <div className="absolute right-0 top-1/2 w-[22%] h-px bg-secondary-300/50" />
                    <div className="absolute top-[30%] left-[14%] w-px h-6 bg-secondary-300/50" />
                    <div className="absolute top-[30%] right-[14%] w-px h-6 bg-secondary-300/50" />
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Product illustration — conceptual representation only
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