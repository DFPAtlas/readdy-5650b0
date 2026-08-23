import { Link } from 'react-router-dom';

const foundingSteps = [
  {
    step: 1,
    title: 'Apply',
    desc: 'Tell us about your garage and current workflow.',
  },
  {
    step: 2,
    title: 'Review',
    desc: 'We assess whether the founding programme is suitable for your business.',
  },
  {
    step: 3,
    title: 'Onboarding',
    desc: 'Approved garages receive guided setup and access instructions.',
  },
];

const outcomeItems = [
  {
    icon: 'ri-calendar-check-line',
    text: 'Clearer daily workshop planning, designed to help the front desk and workshop manager coordinate the diary.',
  },
  {
    icon: 'ri-user-search-line',
    text: 'Faster access to customer and vehicle information, with records that aim to reduce time spent searching across separate systems.',
  },
  {
    icon: 'ri-eye-line',
    text: 'Better visibility of job progress so the team can see current status without repeated interruptions.',
  },
  {
    icon: 'ri-customer-service-2-line',
    text: 'More consistent customer updates through secure status sharing and recorded approval decisions.',
  },
  {
    icon: 'ri-history-line',
    text: 'Traceable approval history that makes clear what was quoted, approved, declined or revised.',
  },
  {
    icon: 'ri-file-list-3-line',
    text: 'Clearer parts and labour records connected to the job they were used for.',
  },
  {
    icon: 'ri-arrow-right-circle-line',
    text: 'Smoother movement from completed work to invoice, reducing the gap between the workshop and the office.',
  },
  {
    icon: 'ri-bank-card-line',
    text: 'Better understanding of outstanding payments, helping the garage track what has and has not been settled.',
  },
];

const responsibleItems = [
  { icon: 'ri-test-tube-line', title: 'Testing before release', desc: 'Features are tested before they reach founding garages. Changes that could affect live operations are handled carefully.' },
  { icon: 'ri-shield-user-line', title: 'Role-based access', desc: 'Each team member sees only what their role requires. Workshop staff, office staff and administrators have appropriate permissions.' },
  { icon: 'ri-history-line', title: 'Recorded operational changes', desc: 'Important actions are timestamped and attributed. You can review who changed a status, sent a quote or recorded a payment.' },
  { icon: 'ri-error-warning-line', title: 'Clear error states', desc: 'When something does not work as expected, the interface should explain what happened rather than leaving staff guessing.' },
  { icon: 'ri-database-2-line', title: 'Data minimisation', desc: 'GarageFlow collects and stores the information needed to run the workshop, not everything technically possible to collect.' },
  { icon: 'ri-smartphone-line', title: 'Accessible interface design', desc: 'Desktop and mobile interfaces are designed for readability and practical daily use, including for users with accessibility needs.' },
  { icon: 'ri-cloud-line', title: 'Backup and recovery planning', desc: 'Operational data is backed up with recovery procedures in place so a technical problem does not mean losing workshop records.' },
  { icon: 'ri-feedback-line', title: 'Feedback-led improvement', desc: 'Founding garage feedback directly influences what gets built next. Real workshop experience shapes the product direction.' },
];

export function FoundingProgrammeSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Help shape GarageFlow from the workshop floor.
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              The founding programme is intended for selected UK garages willing to test developing
              features, share practical workflow feedback, report unclear or unreliable behaviour,
              help prioritise improvements and participate in structured product reviews.
            </p>
          </div>

          <div className="bg-background-50 border border-background-200 rounded-xl p-6 md:p-8 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              {foundingSteps.map((s) => (
                <div key={s.step} className="text-center">
                  <div className="w-14 h-14 flex items-center justify-center rounded-full bg-primary-500 text-background-50 mx-auto mb-4">
                    <span className="text-xl font-bold font-heading">{s.step}</span>
                  </div>
                  <h3 className="text-base font-semibold text-foreground-900 mb-2">{s.title}</h3>
                  <p className="text-sm text-foreground-600 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-secondary-50/50 border border-secondary-200 rounded-xl p-5 md:p-6 mb-8">
            <h3 className="text-sm font-semibold text-secondary-800 mb-3 flex items-center gap-2">
              <i className="ri-information-line text-secondary-600" aria-hidden="true"></i>
              Important information about the founding programme
            </h3>
            <ul className="space-y-2 text-sm text-foreground-700 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-secondary-500 mt-0.5 flex-shrink-0">•</span>
                <span>Applying does not guarantee acceptance.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-secondary-500 mt-0.5 flex-shrink-0">•</span>
                <span>Access may be limited during testing.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-secondary-500 mt-0.5 flex-shrink-0">•</span>
                <span>Features may change before general release.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-secondary-500 mt-0.5 flex-shrink-0">•</span>
                <span>Test data and production data must be treated appropriately.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-secondary-500 mt-0.5 flex-shrink-0">•</span>
                <span>Founding garages should receive clear information about pricing and terms before committing.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-secondary-500 mt-0.5 flex-shrink-0">•</span>
                <span>Feedback may influence development but does not guarantee a requested feature will be built.</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/founding-application">
              <button className="inline-flex items-center justify-center px-6 py-3 text-base font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer">
                Apply for Founding Access
              </button>
            </Link>
            <Link to="/pricing">
              <button className="inline-flex items-center justify-center px-6 py-3 text-base font-semibold text-foreground-800 bg-transparent border border-background-300 hover:bg-background-100 hover:border-background-400 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer">
                View Founding Pricing
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function OutcomesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            What GarageFlow aims to improve
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 max-w-4xl mx-auto">
          {outcomeItems.map((item, i) => (
            <div key={i} className="flex items-start gap-4 p-4 bg-background-50 border border-background-200 rounded-xl">
              <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-accent-50 text-accent-600 flex-shrink-0 mt-0.5">
                <i className={`${item.icon} text-base`} aria-hidden="true"></i>
              </div>
              <p className="text-sm text-foreground-700 leading-relaxed pt-1">{item.text}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-foreground-500 max-w-xl mx-auto">
          GarageFlow is designed to help and aims to reduce friction. It does not promise guaranteed
          time savings, revenue increases or specific business outcomes.
        </p>
      </div>
    </section>
  );
}

export function ResponsibleDevelopmentSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Responsible product development
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            GarageFlow is built with care—focused on reliability, transparency and respect for the
            garages that depend on it.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-5xl mx-auto">
          {responsibleItems.map((item, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5 flex flex-col gap-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 flex-shrink-0">
                <i className={`${item.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900">{item.title}</h3>
              <p className="text-sm text-foreground-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/privacy"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
          >
            <i className="ri-file-text-line" aria-hidden="true"></i>
            Read our Privacy Notice
          </Link>
          <Link
            to="/status"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
          >
            <i className="ri-checkbox-circle-line" aria-hidden="true"></i>
            View Service Status
          </Link>
          <Link
            to="/support"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
          >
            <i className="ri-customer-service-line" aria-hidden="true"></i>
            Contact GarageFlow
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-foreground-500 max-w-xl mx-auto">
          GarageFlow does not conduct destructive security testing on customer systems.
        </p>
      </div>
    </section>
  );
}