import { Link } from 'react-router-dom';

interface FeatureItem {
  icon: string;
  title: string;
  description: string;
  href?: string;
}

export function TrustStrip() {
  const items = [
    { icon: 'ri-building-4-line', text: 'Built for independent garages' },
    { icon: 'ri-device-line', text: 'Works on desktop, tablet and mobile' },
    { icon: 'ri-team-line', text: 'Keeps staff and customers connected' },
    { icon: 'ri-map-pin-line', text: 'UK-focused workflow and language' },
  ];

  return (
    <section className="py-10 md:py-14 bg-background-100 border-y border-background-200">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8">
          {items.map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-2.5">
              <div className="w-11 h-11 flex items-center justify-center rounded-full bg-accent-50 text-accent-600">
                <i className={`${item.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <span className="text-sm font-medium text-foreground-800">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductOverview() {
  const features: FeatureItem[] = [
    {
      icon: 'ri-phone-line',
      title: 'Calls and bookings',
      description: 'Let the AI receptionist collect customer details, vehicle registration and booking requests.',
      href: '/ai-receptionist',
    },
    {
      icon: 'ri-tools-line',
      title: 'Workshop jobs',
      description: 'Create job cards, assign technicians and see every vehicle&apos;s progress at a glance.',
      href: '/workshop',
    },
    {
      icon: 'ri-store-2-line',
      title: 'Parts and stock',
      description: 'Compare suppliers, order parts, scan deliveries and track stock levels across the garage.',
      href: '/parts-stock',
    },
    {
      icon: 'ri-user-heart-line',
      title: 'Customers and vehicles',
      description: 'Keep customer details, repair history, MOT dates and service records together in one place.',
      href: '/customer-portal',
    },
    {
      icon: 'ri-bank-card-line',
      title: 'Payments',
      description: 'Take deposits, card payments and online payments securely through Stripe integration.',
      href: '/payments',
    },
    {
      icon: 'ri-bar-chart-line',
      title: 'Staff and finance',
      description: 'Manage daily staff workloads and prepare simple exports for your accountant.',
      href: '/payments',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Everything your garage needs in one place
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Replace scattered diaries, paper job cards, message threads and separate payment tools with one connected system.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {features.map((f, i) => (
            <div
              key={i}
              className="group flex gap-4 p-5 md:p-6 bg-background-50 border border-background-200 rounded-lg hover:border-background-300 transition-all"
            >
              <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 flex-shrink-0 group-hover:bg-primary-100 transition-colors">
                <i className={`${f.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <div className="flex flex-col min-w-0">
                <h3 className="font-heading text-base font-semibold text-foreground-900 mb-1">
                  {f.href ? (
                    <Link to={f.href} className="hover:text-primary-600 transition-colors">
                      {f.title}
                    </Link>
                  ) : (
                    f.title
                  )}
                </h3>
                <p className="text-sm text-foreground-600 leading-relaxed">{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    { number: 1, title: 'Customer contacts the garage', description: 'A customer calls or submits an online enquiry about a repair or service.', icon: 'ri-phone-line' },
    { number: 2, title: 'Booking is created', description: 'The AI or a staff member books the vehicle into the workshop diary.', icon: 'ri-calendar-check-line' },
    { number: 3, title: 'Vehicle arrives', description: 'The customer drops off the vehicle and a digital job card is opened.', icon: 'ri-car-line' },
    { number: 4, title: 'Technician checks the fault', description: 'A technician inspects the vehicle, adds notes, photos and a diagnosis.', icon: 'ri-search-eye-line' },
    { number: 5, title: 'Quote is approved', description: 'The customer reviews and approves the quote online or by phone.', icon: 'ri-file-text-line' },
    { number: 6, title: 'Repair is completed', description: 'The technician completes the work, updates the job card and marks it ready.', icon: 'ri-check-double-line' },
    { number: 7, title: 'Customer pays and receives their updated record', description: 'Payment is taken and the customer&apos;s repair history is automatically updated.', icon: 'ri-bank-card-line' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            From first call to completed repair
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            A straightforward process that keeps every step visible to staff and customers.
          </p>
        </div>

        <div className="hidden lg:block relative">
          <div className="absolute top-12 left-[calc(8.33%+24px)] right-[calc(8.33%+24px)] h-0.5 bg-background-300" />
          <div className="grid grid-cols-7 gap-4">
            {steps.map((step) => (
              <div key={step.number} className="relative flex flex-col items-center text-center">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary-500 text-background-50 font-bold text-lg mb-4 font-heading z-10">
                  {step.number}
                </div>
                <h4 className="font-heading text-sm font-semibold text-foreground-900 mb-1.5">{step.title}</h4>
                <p className="text-xs text-foreground-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:hidden space-y-5">
          {steps.map((step, i) => (
            <div key={step.number} className="flex gap-4 items-start">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="w-11 h-11 flex items-center justify-center rounded-full bg-primary-500 text-background-50 font-bold text-lg font-heading">
                  {step.number}
                </div>
                {i < steps.length - 1 && (
                  <div className="w-0.5 h-full bg-background-300 mt-2" />
                )}
              </div>
              <div className="pb-6">
                <h4 className="font-heading text-sm font-semibold text-foreground-900 mb-1">{step.title}</h4>
                <p className="text-sm text-foreground-600 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}