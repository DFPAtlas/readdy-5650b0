import { Link } from 'react-router-dom';

const beforeItems = [
  { icon: 'ri-sticky-note-line', text: 'Customer details entered more than once' },
  { icon: 'ri-chat-3-line', text: 'Workshop updates difficult to follow' },
  { icon: 'ri-history-line', text: 'Approval history spread across channels' },
  { icon: 'ri-calculator-line', text: 'Parts and labour totals checked manually' },
  { icon: 'ri-user-voice-line', text: 'Staff must ask each other for job status' },
];

const afterItems = [
  { icon: 'ri-links-line', text: 'Customer, vehicle and job records linked' },
  { icon: 'ri-eye-line', text: 'Job progress visible to authorised staff' },
  { icon: 'ri-shield-check-line', text: 'Approval activity recorded' },
  { icon: 'ri-file-list-3-line', text: 'Parts, labour and invoice information connected' },
  { icon: 'ri-check-double-line', text: 'Clear status from booking to payment' },
];

const garageTypes = [
  { icon: 'ri-tools-line', title: 'Independent repair garages', desc: 'General mechanical repair and servicing for private and light commercial vehicles.' },
  { icon: 'ri-car-line', title: 'MOT and service centres', desc: 'Annual MOT testing combined with routine servicing and maintenance work.' },
  { icon: 'ri-settings-3-line', title: 'Specialist workshops', desc: 'Gearbox, engine, diagnostics, air conditioning, tyres, bodywork and other specialist trades.' },
  { icon: 'ri-smartphone-line', title: 'Mobile mechanics', desc: 'Technicians working across multiple locations who still need clear job records and customer history.' },
  { icon: 'ri-building-line', title: 'Small multi-site garage groups', desc: 'Businesses operating two or more locations that want consistent operational visibility.' },
];

const operatingFlowSteps = [
  { step: 1, label: 'Customer books', desc: 'Booking created with customer, vehicle and reported issue.', link: '/garage-management' },
  { step: 2, label: 'Vehicle is checked in', desc: 'Vehicle arrives and the booking is confirmed on the workshop diary.', link: '/garage-management' },
  { step: 3, label: 'Work is assigned', desc: 'Job card opened and allocated to the appropriate technician.', link: '/workshop' },
  { step: 4, label: 'Technician updates the job', desc: 'Tasks, notes, photos and inspection results recorded as work progresses.', link: '/workshop' },
  { step: 5, label: 'Additional work is approved', desc: 'Findings are reviewed, quoted and sent to the customer for secure approval.', link: '/customer-portal' },
  { step: 6, label: 'Parts and labour are confirmed', desc: 'Parts usage and labour time are recorded against the job.', link: '/parts-stock' },
  { step: 7, label: 'Invoice is issued', desc: 'Completed work is converted into a VAT-ready invoice.', link: '/payments' },
  { step: 8, label: 'Payment is recorded', desc: 'Payment is taken and reconciled against the invoice.', link: '/payments' },
];

const principles = [
  {
    icon: 'ri-focus-2-line',
    title: 'Clear before clever',
    desc: 'Important information should be easy to find and understand during a busy working day.',
  },
  {
    icon: 'ri-tools-line',
    title: 'Designed for the workshop',
    desc: 'Workflows should reflect real garage activity rather than forcing teams into generic office processes.',
  },
  {
    icon: 'ri-links-line',
    title: 'Connected records',
    desc: 'Bookings, vehicles, job cards, approvals, parts, invoices and payments should form one traceable workflow.',
  },
  {
    icon: 'ri-user-settings-line',
    title: 'Human control',
    desc: 'Automation should assist staff without hiding important actions or making irreversible decisions on their behalf.',
  },
  {
    icon: 'ri-error-warning-line',
    title: 'Honest status',
    desc: 'Pending, failed, incomplete and unverified actions should never be presented as successfully completed.',
  },
  {
    icon: 'ri-lock-line',
    title: 'Privacy and security by design',
    desc: 'Access controls, audit history and careful handling of customer information should be part of the product foundation.',
  },
];

export function WhyGarageFlowSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Garage work is connected. Garage software should be too.
          </h2>
          <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-xl mx-auto">
            Independent garages often rely on a mixture of paper job cards, spreadsheets, messaging
            apps, separate booking calendars, standalone invoicing tools, verbal updates and
            information held by individual members of staff.
          </p>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed max-w-xl mx-auto">
            GarageFlow is intended to give the team one clearer operational record from the first
            booking through to completed work and payment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          <div className="bg-background-50 border border-background-200 rounded-xl p-6 md:p-8">
            <h3 className="text-base font-semibold text-foreground-700 mb-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-foreground-400" aria-hidden="true"></span>
              Disconnected workflow
            </h3>
            <ul className="space-y-3.5">
              {beforeItems.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-md bg-foreground-100 text-foreground-400 flex-shrink-0 mt-0.5">
                    <i className={`${item.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <span className="text-sm text-foreground-600 leading-relaxed pt-0.5">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-primary-50/50 border border-primary-200 rounded-xl p-6 md:p-8">
            <h3 className="text-base font-semibold text-primary-700 mb-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary-500" aria-hidden="true"></span>
              Connected GarageFlow workflow
            </h3>
            <ul className="space-y-3.5">
              {afterItems.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-md bg-primary-100 text-primary-600 flex-shrink-0 mt-0.5">
                    <i className={`${item.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <span className="text-sm text-foreground-800 leading-relaxed pt-0.5">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BuiltForGaragesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Built for independent UK garages
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            GarageFlow is being designed for practical workshop teams that need useful software
            without unnecessary complexity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-5xl mx-auto">
          {garageTypes.map((item, i) => (
            <div
              key={i}
              className="bg-background-50 border border-background-200 rounded-xl p-5 flex gap-4 hover:border-background-300 transition-colors"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-accent-50 text-accent-600 flex-shrink-0">
                <i className={`${item.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-1">{item.title}</h3>
                <p className="text-sm text-foreground-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-foreground-500 max-w-xl mx-auto">
          Not every feature is generally available yet. Founding garages receive early access to
          capabilities that are being actively developed and refined.
        </p>
      </div>
    </section>
  );
}

export function OperatingFlowSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            One connected operating flow
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            GarageFlow&rsquo;s purpose is not simply to create more admin screens. Its purpose is to
            maintain a reliable operational trail as work moves through the garage.
          </p>
        </div>

        <div className="hidden lg:block">
          <div className="relative">
            <div className="absolute top-8 left-[6%] right-[6%] h-0.5 bg-background-200" aria-hidden="true" />

            <div className="grid grid-cols-8 gap-2 relative">
              {operatingFlowSteps.map((step) => (
                <div key={step.step} className="flex flex-col items-center text-center relative z-10">
                  <div className="w-16 h-16 flex items-center justify-center rounded-full bg-primary-500 text-background-50 mb-3">
                    <span className="text-lg font-bold font-heading">{step.step}</span>
                  </div>
                  <div className="bg-background-50 border border-background-200 rounded-lg px-2 py-2.5 w-full">
                    <p className="text-xs font-semibold text-foreground-900 leading-tight mb-1">
                      {step.label}
                    </p>
                    <p className="text-[10px] text-foreground-600 leading-relaxed">
                      {step.desc}
                    </p>
                    <Link
                      to={step.link}
                      className="inline-block mt-1.5 text-[10px] font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                    >
                      Learn more
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:hidden space-y-4">
          {operatingFlowSteps.map((step) => (
            <div key={step.step} className="flex gap-4 p-4 bg-background-50 border border-background-200 rounded-lg">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary-500 text-background-50 flex-shrink-0">
                <span className="text-lg font-bold font-heading">{step.step}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground-900 mb-0.5">{step.label}</p>
                <p className="text-xs text-foreground-600 leading-relaxed">{step.desc}</p>
                <Link
                  to={step.link}
                  className="inline-block mt-1 text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                >
                  Learn more
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductPrinciplesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Product principles
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            The design and development of GarageFlow are guided by clear values that put the
            workshop team at the centre.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-5xl mx-auto">
          {principles.map((principle, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5 flex flex-col gap-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-accent-50 text-accent-600 flex-shrink-0">
                <i className={`${principle.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900">{principle.title}</h3>
              <p className="text-sm text-foreground-600 leading-relaxed">{principle.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}