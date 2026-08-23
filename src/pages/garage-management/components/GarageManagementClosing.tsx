import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const faqs = [
  {
    q: 'Is GarageFlow suitable for a small independent garage?',
    a: 'Yes. GarageFlow is designed for owner-operated garages, MOT centres and independent workshop teams. The available staff, location and feature limits depend on the selected plan.',
  },
  {
    q: 'Can I import existing customer and vehicle records?',
    a: 'Basic customer and vehicle data import is included for accepted founding garages where the source data is suitable. Larger or more complex migrations may require an assessment.',
  },
  {
    q: 'Can technicians use GarageFlow on a phone or tablet?',
    a: 'Yes. The technician workspace is designed for mobile and tablet use with clear job information and workshop-friendly controls.',
  },
  {
    q: 'Can different staff members have different permissions?',
    a: 'Yes. GarageFlow uses role and membership controls so owners, managers, service advisers and technicians can receive appropriate access.',
  },
  {
    q: 'Does GarageFlow include invoicing and payments?',
    a: 'Yes. GarageFlow supports quotes, invoices and payment tracking. Online payment availability depends on the garage completing the required Stripe setup.',
  },
  {
    q: 'Can GarageFlow manage multiple locations?',
    a: 'Multi-location management is available through GarageFlow Network, including central oversight and location-based controls.',
  },
  {
    q: 'Does GarageFlow replace my accountant?',
    a: 'No. GarageFlow provides operational and financial records, reports and supported accounting integrations. Your accountant remains responsible for professional accounting and tax advice.',
  },
  {
    q: 'Can customers access their own information?',
    a: 'Eligible plans include a customer portal and secure customer links for actions such as quote approval and invoice payment.',
  },
];

export function GarageManagementFAQ() {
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

export function GarageManagementFinalCTA() {
  return (
    <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Ready to bring your garage into one connected system?
        </h2>
        <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
          Apply for the GarageFlow Founding Garage Programme or book a practical walkthrough
          tailored to your workshop.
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
            Book a Demo
          </Link>
        </div>
        <p className="mt-5 text-sm text-primary-200">
          No payment card required to apply.
        </p>
      </div>
    </section>
  );
}