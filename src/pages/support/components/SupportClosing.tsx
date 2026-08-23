import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';

interface SupportClosingProps {
  searchQuery: string;
}

const faqs = [
  {
    q: 'How do I apply for GarageFlow?',
    a: 'You can apply through the Founding Garage Programme application page. Each application is reviewed to assess whether the programme is suitable for your garage.',
    link: { label: 'Apply now', href: '/founding-application' },
    keywords: ['apply', 'application', 'sign up', 'register', 'join'],
  },
  {
    q: 'Does applying guarantee access?',
    a: 'No. Each application is reviewed individually. GarageFlow aims to respond with clear information about next steps.',
    keywords: ['guarantee', 'access', 'accept', 'approve', 'eligibility'],
  },
  {
    q: 'How do I reset my password?',
    a: 'Use the password reset page. Enter your account email address and follow the instructions sent to you. Check your junk folder if the message does not arrive within a few minutes.',
    link: { label: 'Reset password', href: '/forgot-password' },
    keywords: ['password', 'reset', 'forgot', 'login', 'sign in'],
  },
  {
    q: 'Why has my invitation expired?',
    a: 'GarageFlow invitations are time-limited for security. If your invitation has expired, ask the garage owner or authorised administrator to send a new one from the team management area.',
    keywords: ['invitation', 'expired', 'invite', 'link', 'expired'],
  },
  {
    q: 'How do I add another member of staff?',
    a: 'Authorised garage users can invite new team members from the team management section within the GarageFlow dashboard. Each invitation is sent to the individual\u2019s work email address.',
    keywords: ['staff', 'member', 'add', 'team', 'invite', 'user'],
  },
  {
    q: 'How do I report a technical problem?',
    a: 'Use the contact form on this page and select \u201cTechnical problem\u201d as the enquiry type. Including details about what you were doing, the page involved and the approximate time helps the team investigate more quickly.',
    keywords: ['report', 'technical', 'problem', 'bug', 'error', 'issue', 'fault'],
  },
  {
    q: 'Where can I check for a service incident?',
    a: 'Visit the GarageFlow service status page for information about current incidents, planned maintenance and recent updates.',
    link: { label: 'View service status', href: '/status' },
    keywords: ['status', 'incident', 'down', 'outage', 'maintenance', 'service'],
  },
  {
    q: 'How do I ask a billing question?',
    a: 'Use the contact form and select \u201cBilling or subscription\u201d as the enquiry type. Include your garage name and, if you are an existing customer, your account email address.',
    keywords: ['billing', 'invoice', 'subscription', 'payment', 'charge', 'price'],
  },
  {
    q: 'How do I make a privacy request?',
    a: 'Use the contact form and select \u201cPrivacy or data request\u201d as the enquiry type. GarageFlow will respond in accordance with the Privacy Notice.',
    link: { label: 'Read Privacy Notice', href: '/privacy' },
    keywords: ['privacy', 'data', 'request', 'gdpr', 'personal', 'information'],
  },
  {
    q: 'How do I report a security concern?',
    a: 'Use the contact form and select \u201cSecurity concern\u201d as the enquiry type. If the concern involves possible unauthorised account access, please include the approximate date and time of the activity.',
    keywords: ['security', 'concern', 'report', 'unauthorised', 'hack', 'breach'],
  },
  {
    q: 'Can support staff ask for my password?',
    a: 'No. GarageFlow support will never need your password, one-time authentication code or full payment-card details. If someone claiming to be from GarageFlow asks for this information, do not share it and report it as a security concern.',
    keywords: ['password', 'support', 'ask', 'card', 'code', 'phishing', 'scam'],
  },
  {
    q: 'Where can I find the legal terms?',
    a: 'The Privacy Notice, Terms of Service and Cookie Policy are available from the footer of every GarageFlow page and from these links:',
    links: [
      { label: 'Privacy Notice', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
    ],
    keywords: ['legal', 'terms', 'privacy', 'cookies', 'policy', 'notice'],
  },
];

const contactOptions = [
  {
    icon: 'ri-question-answer-line',
    title: 'General support',
    description: 'Product questions, technical problems, account access and general enquiries.',
    action: { label: 'Contact support', href: '#contact-form' },
  },
  {
    icon: 'ri-presentation-line',
    title: 'Sales and demos',
    description: 'Book a walkthrough, ask about the founding programme or discuss GarageFlow for your garage.',
    action: { label: 'Book a demo', href: '/demo' },
  },
  {
    icon: 'ri-shield-check-line',
    title: 'Privacy enquiries',
    description: 'Questions about how GarageFlow handles personal data or requests relating to your information.',
    action: { label: 'Contact support', href: '#contact-form' },
  },
  {
    icon: 'ri-alert-line',
    title: 'Security concerns',
    description: 'Report suspicious activity, possible unauthorised access or other security matters.',
    action: { label: 'Report a concern', href: '#contact-form' },
  },
];

export default function SupportClosing({ searchQuery }: SupportClosingProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredFaqs = useMemo(() => {
    if (!searchQuery.trim()) return faqs;
    const q = searchQuery.toLowerCase();
    return faqs.filter(
      (faq) =>
        faq.q.toLowerCase().includes(q) ||
        faq.a.toLowerCase().includes(q) ||
        faq.keywords.some((kw) => kw.includes(q))
    );
  }, [searchQuery]);

  useEffect(() => {
    if (searchQuery.trim()) {
      setOpenIndex(filteredFaqs.length > 0 ? 0 : null);
    }
  }, [searchQuery, filteredFaqs.length]);

  return (
    <>
      <section className="py-16 md:py-20 lg:py-24" id="faqs">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Frequently asked questions
            </h2>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="max-w-md mx-auto text-center py-8">
              <div className="w-14 h-14 mx-auto flex items-center justify-center bg-background-100 rounded-full mb-3">
                <i className="ri-question-line text-foreground-400 text-xl"></i>
              </div>
              <p className="text-sm text-foreground-500">
                No FAQs match your search. Try a different term or{' '}
                <a href="#contact-form" className="text-primary-500 font-medium hover:text-primary-600 transition-colors">
                  contact support
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-3">
              {filteredFaqs.map((faq, i) => {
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
                        isOpen ? 'max-h-[500px]' : 'max-h-0'
                      }`}
                    >
                      <div className="px-5 pb-4">
                        <p className="text-sm text-foreground-600 leading-relaxed">
                          {faq.a}
                        </p>
                        {(faq.link || faq.links) && (
                          <div className="mt-3 flex flex-wrap items-center gap-3">
                            {faq.link && (
                              <Link
                                to={faq.link.href}
                                className="inline-flex items-center gap-1 text-sm font-medium text-primary-500 hover:text-primary-600 transition-colors"
                              >
                                {faq.link.label}
                                <i className="ri-arrow-right-line text-base" aria-hidden="true"></i>
                              </Link>
                            )}
                            {faq.links?.map((l) => (
                              <Link
                                key={l.href}
                                to={l.href}
                                className="inline-flex items-center gap-1 text-sm font-medium text-primary-500 hover:text-primary-600 transition-colors"
                              >
                                {l.label}
                                <i className="ri-arrow-right-line text-base" aria-hidden="true"></i>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 md:py-20 bg-background-100/70">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Contact options
            </h2>
            <p className="mt-3 text-base text-foreground-600 leading-relaxed">
              Select the option that best matches your enquiry.
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5">
            {contactOptions.map((option) => (
              <div
                key={option.title}
                className="bg-background-50 border border-background-200 rounded-xl p-6 flex flex-col"
              >
                <div className="w-11 h-11 flex items-center justify-center bg-accent-50 rounded-lg mb-4">
                  <i className={`${option.icon} text-accent-600 text-xl`} aria-hidden="true"></i>
                </div>
                <h3 className="text-base font-semibold text-foreground-950 font-heading mb-2">
                  {option.title}
                </h3>
                <p className="text-sm text-foreground-600 leading-relaxed flex-1 mb-4">
                  {option.description}
                </p>
                <a
                  href={option.action.href}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-500 hover:text-primary-600 transition-colors"
                >
                  {option.action.label}
                  <i className="ri-arrow-right-line text-base" aria-hidden="true"></i>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
            Want to see GarageFlow in action?
          </h2>
          <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
            Book a demonstration or apply to join the founding programme for independent UK garages.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/demo">
              <button className="inline-flex items-center justify-center px-6 py-3 text-base font-semibold text-foreground-950 bg-secondary-500 hover:bg-secondary-600 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-400 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer">
                Book a Demo
              </button>
            </Link>
            <Link
              to="/founding-application"
              className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap"
            >
              Apply for Founding Access
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}