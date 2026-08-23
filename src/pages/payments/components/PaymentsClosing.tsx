import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const faqs = [
  {
    q: 'Can I create a quote before opening a job?',
    a: 'Yes. Quotes can be created independently and linked to a customer and vehicle. If the quote is approved, a job can be opened from the approved work.',
  },
  {
    q: 'Can a customer approve additional work?',
    a: 'Yes. The garage can send a quote or variation for additional work found during inspection. The customer can approve or decline through a secure link or the customer portal, and the decision is recorded.',
  },
  {
    q: 'Can I take a deposit or part-payment?',
    a: 'Yes. GarageFlow supports booking deposits, parts deposits and part-payments. Multiple payments can be recorded against one invoice.',
  },
  {
    q: 'Can I record cash or bank-transfer payments?',
    a: 'Yes. Payments received outside the online payment system can be recorded manually so the invoice balance stays accurate.',
  },
  {
    q: 'How are card details handled?',
    a: 'Card details are handled by the configured payment provider. GarageFlow does not collect, store or transmit raw card numbers or security codes.',
  },
  {
    q: 'Can I refund a payment?',
    a: 'Refunds can be processed through the payment provider when authorised, and the refund is recorded against the invoice. Refunds should follow the garage&rsquo;s own authorisation process.',
  },
  {
    q: 'Can I issue a credit note?',
    a: 'Yes. Credit notes can be created and linked to invoices where the plan supports them.',
  },
  {
    q: 'Does GarageFlow replace my accountant?',
    a: 'No. GarageFlow provides operational financial records and export-ready data. Your accountant remains responsible for professional accounting, tax advice and statutory filings.',
  },
  {
    q: 'Can I export invoice and payment records?',
    a: 'Yes. Invoice and payment data can be exported on eligible plans to support your accountant, bookkeeper or internal processes.',
  },
];

export function PaymentsFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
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

export function PaymentsFinalCTA() {
  return (
    <section className="py-16 md:py-24 lg:py-28 bg-accent-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Connect the workshop job to the final payment.
        </h2>
        <p className="mt-4 text-base md:text-lg text-accent-100 max-w-xl mx-auto">
          Apply to join the GarageFlow founding programme and help shape a clearer way to manage
          quotes, invoices and garage payments.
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
        <p className="mt-5 text-sm text-accent-200">
          No payment card required to apply.
        </p>
      </div>
    </section>
  );
}