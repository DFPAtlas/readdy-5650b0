import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const faqs = [
  {
    q: 'Which integrations are available now?',
    a: 'Stripe payments is available to all garages. Xero accounting is available to approved founding garages. The AI Receptionist is available as a paid add-on. Email notifications are in development. QuickBooks Online, Sage, SMS messaging and vehicle data services are planned.',
  },
  {
    q: 'What does "Founding beta" mean?',
    a: 'Founding beta means the integration has been built and is actively being tested with a limited set of approved founding garages. It is not yet available to all users. Feedback from founding garages helps refine the integration before wider release.',
  },
  {
    q: 'Do I need my own provider account?',
    a: 'Yes. For integrations that connect to external services — such as Stripe for payments or Xero for accounting — you need your own account with that provider. GarageFlow guides you through authorisation or configuration, but the provider relationship is between your garage and the provider.',
  },
  {
    q: 'Will provider fees be included in GarageFlow pricing?',
    a: 'No. GarageFlow subscription pricing covers access to the GarageFlow platform. Provider fees — such as Stripe transaction fees or Xero subscription costs — are separate and are charged directly by the provider according to their own pricing.',
  },
  {
    q: 'Does GarageFlow store card details?',
    a: 'No. Card payments are handled by Stripe. GarageFlow does not store raw card numbers, card security codes or full payment-card details. Payment status is tracked using provider-confirmed events and references.',
  },
  {
    q: 'Can GarageFlow connect to my accounting software?',
    a: 'Xero integration is available to founding garages. QuickBooks Online and Sage are planned. If you use a different accounting package, you can export data from GarageFlow as CSV through the Reports area and import it into your accounting software.',
  },
  {
    q: 'Can I import data from another garage system?',
    a: 'GarageFlow does not currently offer a general-purpose data import tool. Founding garages with specific migration needs should discuss them during onboarding. CSV export from your current system may help with manual data transfer.',
  },
  {
    q: 'Are integrations updated in real time?',
    a: 'Some integrations process events near real-time — such as payment confirmations. Others, such as accounting sync, may run on scheduled intervals or be triggered manually. Check the specific integration details for expected timing. GarageFlow does not guarantee real-time synchronisation for all integrations.',
  },
  {
    q: 'What happens if an integration fails?',
    a: 'Failed synchronisation or delivery attempts should be visible in the relevant GarageFlow dashboard area. You may be able to retry failed operations where supported. Persistent failures should be reported to GarageFlow support with details of the error and the affected records.',
  },
  {
    q: 'Can I disconnect a service?',
    a: 'Yes. GarageFlow is designed to allow garages to disconnect integrations. Before disconnecting, you should understand what will stop working — for example, active payment links or scheduled sync jobs. Disconnection controls are available in the dashboard settings area.',
  },
  {
    q: 'Does GarageFlow offer a public API?',
    a: 'No. GarageFlow does not currently offer a public API or public webhooks. Workflow automation and event-driven connections are planned for a future phase. Internal event processing is used for platform operations.',
  },
  {
    q: 'How can I request another integration?',
    a: 'Contact GarageFlow support, select &ldquo;Product question&rdquo; and include the provider name, how you currently use the service, the workflow you would like connected, your number of garage locations and whether the service offers an API or data export. Requests help inform the integration roadmap but do not guarantee development.',
  },
];

export function IntegrationsFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Frequently asked questions
          </h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i} className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer group"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-semibold text-foreground-900 pr-4 group-hover:text-primary-600 transition-colors">
                    {faq.q}
                  </span>
                  <i
                    className={`ri-arrow-down-s-line text-foreground-400 transition-transform flex-shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  ></i>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ${
                    isOpen ? 'max-h-96' : 'max-h-0'
                  }`}
                >
                  <p className="px-5 pb-4 text-sm text-foreground-600 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function IntegrationsFinalCTA() {
  return (
    <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Bring your garage workflow together.
        </h2>
        <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
          Apply for founding access and tell us which services GarageFlow needs to connect with for your workshop.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/founding-application">
            <Button variant="secondary" size="lg">
              Apply for Founding Access
            </Button>
          </Link>
          <Link
            to="/demo"
            className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            Book a Demo
          </Link>
        </div>
      </div>
    </section>
  );
}