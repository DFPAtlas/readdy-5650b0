import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const faqs = [
  {
    q: 'Can I track parts across multiple stock locations?',
    a: 'Yes. GarageFlow supports stock bins, shelves and zones so staff can record where each part is held. The garage is responsible for keeping physical stock locations accurate.',
  },
  {
    q: 'Does GarageFlow update stock automatically?',
    a: 'Stock levels are updated when staff record deliveries, allocate parts to jobs or make adjustments. GarageFlow does not physically count stock or detect what is on the shelf without staff input.',
  },
  {
    q: 'Can I set reorder levels?',
    a: 'Yes. Each part can have a minimum stock threshold. When stock falls below that level, the part appears in low-stock views and can be added to a purchase order.',
  },
  {
    q: 'Can I create a purchase order from a job card?',
    a: 'Yes. If a job requires a part that is out of stock or below the reorder level, a purchase order can be raised directly from the job or the parts catalogue.',
  },
  {
    q: 'Does GarageFlow place orders with suppliers automatically?',
    a: 'No. GarageFlow helps staff create and track purchase orders, but the garage remains responsible for placing the order with the supplier and agreeing terms.',
  },
  {
    q: 'Can I import my existing parts list?',
    a: 'Requirements for data import will be reviewed during founding-programme onboarding. The garage remains responsible for the accuracy of imported information.',
  },
  {
    q: 'Can I record parts returns?',
    a: 'Yes. Parts can be returned from a job and added back into stock with a recorded reason. Supplier returns should follow the supplier\'s own returns process.',
  },
  {
    q: 'Can I see which parts a supplier provides?',
    a: 'Yes. Supplier records can be linked to parts in the catalogue, and the system can show which parts are associated with each supplier.',
  },
  {
    q: 'Does GarageFlow integrate with motor-factor catalogues?',
    a: 'Supplier catalogue integration is not confirmed for the initial release. Founding garages can discuss integration requirements during onboarding.',
  },
  {
    q: 'Can GarageFlow replace my parts supplier\'s ordering system?',
    a: 'GarageFlow provides purchase-order tracking within the workshop workflow. The garage remains responsible for maintaining supplier relationships and following each supplier\'s ordering process.',
  },
];

export function PartsStockFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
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

export function PartsStockFinalCTA() {
  return (
    <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Connect your parts and stock to every workshop job.
        </h2>
        <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
          Apply for the GarageFlow Founding Garage Programme or book a walkthrough of the parts and stock workflow.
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
            Book a Parts &amp; Stock Demo
          </Link>
        </div>
        <p className="mt-5 text-sm text-primary-200">
          No payment card required to apply.
        </p>
      </div>
    </section>
  );
}