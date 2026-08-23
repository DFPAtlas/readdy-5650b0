import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const faqs = [
  {
    q: 'How does GarageFlow control access?',
    a: 'Access is based on verified authentication and active garage membership. Role-based controls are designed to limit what each authorised user can see and do within their garage workspace.',
  },
  {
    q: 'Can staff have different permissions?',
    a: 'Yes. GarageFlow is designed to support different roles such as owner, service adviser, workshop manager, technician and finance user. Available roles and permissions depend on the GarageFlow configuration in use.',
  },
  {
    q: 'Is information separated between garages?',
    a: 'Yes. Records belonging to one garage are designed to remain separate from other garages. Access controls should prevent cross-garage information exposure.',
  },
  {
    q: 'Does GarageFlow store card details?',
    a: 'No. Card payments are handled through the configured payment provider. GarageFlow should not store raw card numbers, card security codes or full payment-card details.',
  },
  {
    q: 'What information should not be placed in workshop notes?',
    a: 'Garages should avoid placing unnecessary sensitive personal information in free-text fields. Workshop notes are intended for vehicle and job-related information needed for operational purposes.',
  },
  {
    q: 'What happens when a staff member leaves?',
    a: 'The garage owner or authorised administrator should remove the staff member&apos;s access promptly. GarageFlow is designed to support review of access when staff responsibilities change.',
  },
  {
    q: 'How should I report suspicious account activity?',
    a: 'Contact GarageFlow support by selecting &ldquo;Security concern&rdquo; as the enquiry type. Provide a clear description and the approximate date and time of the activity you noticed.',
  },
  {
    q: 'How do I report a possible vulnerability?',
    a: 'Contact GarageFlow support, select &ldquo;Security concern&rdquo; and describe what you found. Include the affected page or feature and approximate date and time. Do not perform destructive testing or publicly disclose unresolved issues.',
  },
  {
    q: 'Where can I read the Privacy Notice?',
    a: 'The GarageFlow Privacy Notice is available at /privacy. It explains how personal information is collected, used and protected.',
  },
  {
    q: 'Is GarageFlow certified or independently audited?',
    a: 'GarageFlow does not currently hold formal security certifications such as ISO 27001, Cyber Essentials or PCI DSS. Security controls are designed into the product foundation, and garages with specific compliance questions should contact support.',
  },
  {
    q: 'Does GarageFlow guarantee uninterrupted availability?',
    a: 'No. GarageFlow aims to provide reliable service, but does not guarantee uninterrupted availability. Check the Service Status page for current incidents, planned maintenance and recent updates.',
  },
  {
    q: 'Can GarageFlow provide legal or GDPR advice?',
    a: 'No. GarageFlow provides software and product information, not legal or regulatory advice. Garages should consult their own legal or data-protection advisers for questions about their specific obligations.',
  },
];

export function SecurityFAQ() {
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

export function SecurityFinalCTA() {
  return (
    <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Have a security or privacy question?
        </h2>
        <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
          Contact GarageFlow support if you need help with account access, personal information or a possible security concern.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/support">
            <Button variant="secondary" size="lg">
              Contact Support
            </Button>
          </Link>
          <Link
            to="/privacy"
            className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            Read the Privacy Notice
          </Link>
        </div>
      </div>
    </section>
  );
}