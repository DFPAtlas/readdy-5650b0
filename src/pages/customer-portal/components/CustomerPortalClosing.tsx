import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const faqs = [
  {
    q: 'What can customers see in the portal?',
    a: 'Customers can see information their garage makes available, such as their vehicles, bookings, shared job progress, quotes, invoices and communication preferences.',
  },
  {
    q: 'Can a customer see another customer\'s information?',
    a: 'No. Access must be restricted to the authenticated customer and records linked to their permitted garage relationship.',
  },
  {
    q: 'Can customers approve additional work?',
    a: 'Yes. Customers can review a quote and approve or decline work through a secure portal or one-time link.',
  },
  {
    q: 'Can customers pay invoices online?',
    a: 'Yes, where the garage has completed the required payment-provider setup and the invoice is eligible for online payment.',
  },
  {
    q: 'Can customers change their vehicle history?',
    a: 'No. Authoritative workshop and invoice records remain controlled by the garage. Customers can contact the garage to request a correction.',
  },
  {
    q: 'Can customers request bookings?',
    a: 'Yes. Customers can submit a booking request. The garage remains responsible for confirming workshop availability.',
  },
  {
    q: 'Can customers manage reminders?',
    a: 'Yes. Customers can manage supported reminder and marketing preferences. Essential service messages must be distinguished from optional marketing.',
  },
  {
    q: 'Does every GarageFlow plan include the Customer Portal?',
    a: 'No. Customer Portal features are available on eligible plans. The pricing page shows current plan availability.',
  },
  {
    q: 'Can a garage remove a customer\'s portal access?',
    a: 'Yes. Authorised garage users can suspend or remove access while retaining records required for legitimate business or legal purposes.',
  },
  {
    q: 'Is the portal the same as the garage dashboard?',
    a: 'No. It is a separate customer-facing area that must not expose internal garage controls or unrelated records.',
  },
];

export function CustomerPortalFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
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
  );
}

export function CustomerPortalFinalCTA() {
  return (
    <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Give your customers a clearer, more professional experience.
        </h2>
        <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
          Apply for the GarageFlow Founding Garage Programme or book a walkthrough of the customer journey.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/founding-application">
            <Button variant="secondary" size="lg">
              Apply for Founding Access
            </Button>
          </Link>
          <Link
            to="/demo"
            className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap"
          >
            Book a Customer Portal Demo
          </Link>
        </div>
        <p className="mt-5 text-sm text-primary-200">
          No payment card required to apply.
        </p>
      </div>
    </section>
  );
}