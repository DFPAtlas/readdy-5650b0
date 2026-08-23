import { Link } from 'react-router-dom';

const beforeItems = [
  { icon: 'ri-sticky-note-line', text: 'Paper diaries and whiteboards' },
  { icon: 'ri-folder-open-line', text: 'Customer details stored in different places' },
  { icon: 'ri-phone-line', text: 'Technicians asking the office for updates' },
  { icon: 'ri-hourglass-line', text: 'Quotes waiting for phone approval' },
  { icon: 'ri-separator', text: 'Parts information separated from jobs' },
  { icon: 'ri-pencil-line', text: 'Invoices created from handwritten notes' },
  { icon: 'ri-eye-off-line', text: 'No clear view of workshop performance' },
];

const afterItems = [
  { icon: 'ri-calendar-check-line', text: 'One shared workshop diary' },
  { icon: 'ri-links-line', text: 'Connected customer and vehicle histories' },
  { icon: 'ri-smartphone-line', text: 'Digital job cards for the workshop floor' },
  { icon: 'ri-shield-check-line', text: 'Secure digital quote approval' },
  { icon: 'ri-tools-line', text: 'Parts allocated directly to jobs' },
  { icon: 'ri-file-copy-line', text: 'Quotes converted into invoices' },
  { icon: 'ri-line-chart-line', text: 'Real-time operational and financial visibility' },
];

const workflowSteps = [
  { step: 1, icon: 'ri-phone-line', title: 'Enquiry received', desc: 'Customer contacts the garage by phone, online, or in person with a vehicle concern.' },
  { step: 2, icon: 'ri-user-search-line', title: 'Customer and vehicle found or created', desc: 'Existing records are pulled up or a new customer and vehicle record is created.' },
  { step: 3, icon: 'ri-calendar-event-line', title: 'Booking added to the diary', desc: 'A workshop booking is created with the reported issue, customer and vehicle attached.' },
  { step: 4, icon: 'ri-clipboard-line', title: 'Job card assigned', desc: 'A digital job card is created and assigned to the appropriate technician.' },
  { step: 5, icon: 'ri-search-eye-line', title: 'Inspection and findings recorded', desc: 'The technician inspects the vehicle and records findings, photos and recommendations.' },
  { step: 6, icon: 'ri-file-list-3-line', title: 'Quote sent for approval', desc: 'Required work is quoted and sent to the customer for digital approval.' },
  { step: 7, icon: 'ri-check-double-line', title: 'Work completed', desc: 'The approved work is carried out and the job card is marked as complete.' },
  { step: 8, icon: 'ri-bank-card-line', title: 'Invoice issued and payment recorded', desc: 'The quote is converted to an invoice and payment is taken at the counter or online.' },
  { step: 9, icon: 'ri-history-line', title: 'Service history updated', desc: 'The vehicle service record is updated with the completed work for future reference.' },
  { step: 10, icon: 'ri-notification-3-line', title: 'Reminder scheduled where permission exists', desc: 'A future MOT or service reminder is created where the customer has given appropriate consent.' },
];

export function ProblemsComparisonSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Replace disconnected tools and repeated admin
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          <div className="bg-background-50 border border-background-200 rounded-xl p-6 md:p-8">
            <h3 className="text-base font-semibold text-foreground-700 mb-5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-foreground-400" aria-hidden="true"></span>
              Before GarageFlow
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
              With GarageFlow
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

        <p className="mt-6 text-center text-sm text-foreground-500 max-w-xl mx-auto">
          GarageFlow connects the information your team already has, rather than asking you to
          replace all your existing processes at once.
        </p>
      </div>
    </section>
  );
}

export function ConnectedWorkflowSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            From the first call to the final payment
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            See how a customer enquiry moves through the workshop with GarageFlow.
          </p>
        </div>

        <div className="hidden lg:block">
          <div className="relative">
            <div className="absolute top-8 left-[5%] right-[5%] h-0.5 bg-background-200" aria-hidden="true" />

            <div className="grid grid-cols-10 gap-2 relative">
              {workflowSteps.map((step) => (
                <div key={step.step} className="flex flex-col items-center text-center relative z-10">
                  <div className="w-16 h-16 flex items-center justify-center rounded-full bg-primary-500 text-background-50 mb-3 shadow-sm">
                    <i className={`${step.icon} text-xl`} aria-hidden="true"></i>
                  </div>
                  <div className="bg-background-50 border border-background-200 rounded-lg px-2 py-2.5 w-full">
                    <p className="text-[10px] font-bold text-foreground-400 uppercase tracking-wider mb-0.5">
                      Step {step.step}
                    </p>
                    <p className="text-xs font-semibold text-foreground-900 leading-tight mb-1">
                      {step.title}
                    </p>
                    <p className="text-[10px] text-foreground-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:hidden space-y-4">
          {workflowSteps.map((step) => (
            <div key={step.step} className="flex gap-4 p-4 bg-background-50 border border-background-200 rounded-lg">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary-500 text-background-50 flex-shrink-0 shadow-sm">
                <span className="text-lg font-bold font-heading">{step.step}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground-900 mb-0.5">{step.title}</p>
                <p className="text-xs text-foreground-600 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-foreground-500 flex items-center justify-center gap-1.5">
          <i className="ri-information-line text-accent-500" aria-hidden="true"></i>
          Reminders are only sent where customer consent and a lawful basis exist.
        </p>
      </div>
    </section>
  );
}