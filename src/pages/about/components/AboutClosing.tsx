import { useState } from 'react';
import { Link } from 'react-router-dom';

const faqs = [
  {
    q: 'What is GarageFlow?',
    a: 'GarageFlow is software being developed to help independent UK garages connect bookings, customers, vehicles, workshop jobs, parts, invoices and payments in one workspace. It is designed for practical daily use by front-desk staff, workshop managers and technicians.',
  },
  {
    q: 'Who is GarageFlow designed for?',
    a: 'GarageFlow is designed for independent repair garages, MOT and service centres, specialist workshops, mobile mechanics and small multi-site garage groups operating in the UK.',
  },
  {
    q: 'Is GarageFlow available now?',
    a: 'GarageFlow is currently available through the Founding Garage Programme. Selected garages receive early access while the product is actively developed and refined. General availability has not yet been announced.',
  },
  {
    q: 'What is the founding programme?',
    a: 'The founding programme is a structured early-access programme for selected UK garages. Founding garages test developing features, share practical workflow feedback, report unclear behaviour and help prioritise improvements. The programme is not a free trial or open beta.',
  },
  {
    q: 'Does applying guarantee access?',
    a: 'No. Each application is reviewed to assess whether the founding programme is suitable for the garage. GarageFlow aims to respond with clear information about next steps.',
  },
  {
    q: 'Can I move existing customer and vehicle records into GarageFlow?',
    a: 'Data import requirements are reviewed during onboarding. The feasibility depends on the format, completeness and condition of the source data. Not every dataset can be imported automatically.',
  },
  {
    q: 'Is GarageFlow suitable for more than one workshop location?',
    a: 'Multi-location capabilities are available through GarageFlow Network on eligible plans. Requirements for multi-site operations are reviewed during onboarding to confirm whether the current feature set is appropriate.',
  },
  {
    q: 'How does GarageFlow protect customer information?',
    a: 'Access is controlled through role-based permissions. Each garage is a separate tenant. Customer data is not shared between garages. Important actions are timestamped and recorded. GarageFlow does not use customer data for purposes unrelated to the garage service.',
  },
  {
    q: 'Where can I see pricing?',
    a: 'Pricing and plan information is available on the GarageFlow pricing page.',
  },
  {
    q: 'How can I request a demo?',
    a: 'You can book a practical walkthrough tailored to your workshop by visiting the demo page.',
  },
];

export default function AboutClosing() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <section className="py-16 md:py-20 lg:py-24">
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

      <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
            Build a clearer garage workflow with us.
          </h2>
          <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
            If you run an independent UK garage and want to help shape practical workshop software,
            apply to join the GarageFlow founding programme.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/founding-application">
              <button className="inline-flex items-center justify-center px-6 py-3 text-base font-semibold text-foreground-950 bg-secondary-500 hover:bg-secondary-600 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer">
                Apply for Founding Access
              </button>
            </Link>
            <Link
              to="/demo"
              className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap"
            >
              Book a Demo
            </Link>
          </div>
          <p className="mt-5 text-sm text-primary-200">
            No payment card required to apply.
          </p>
        </div>
      </section>
    </>
  );
}