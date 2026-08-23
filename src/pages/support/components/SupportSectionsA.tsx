import { useMemo } from 'react';
import { Link } from 'react-router-dom';

interface SupportSectionsAProps {
  searchQuery: string;
}

const supportCards = [
  {
    id: 'account',
    title: 'Account and sign-in',
    description: 'Help with invitations, password reset, email verification and access problems.',
    icon: 'ri-user-settings-line',
    href: '#account-access',
    keywords: ['password', 'reset', 'sign in', 'login', 'invitation', 'email', 'verify', 'access', 'account'],
  },
  {
    id: 'getting-started',
    title: 'Getting started',
    description: 'Guidance for accepted founding garages preparing their GarageFlow workspace.',
    icon: 'ri-play-circle-line',
    href: '#founding-programme',
    keywords: ['setup', 'getting started', 'onboarding', 'workspace', 'new', 'start'],
  },
  {
    id: 'setup',
    title: 'Garage and workshop setup',
    description: 'Questions about users, roles, services, labour, vehicles and workshop settings.',
    icon: 'ri-settings-3-line',
    href: '#support-cards',
    keywords: ['setup', 'users', 'roles', 'services', 'labour', 'vehicles', 'workshop', 'settings', 'configure'],
  },
  {
    id: 'financial',
    title: 'Quotes, invoices and payments',
    description: 'Help understanding financial workflows, invoice status and configured payment services.',
    icon: 'ri-file-list-3-line',
    href: '#support-cards',
    keywords: ['quote', 'invoice', 'payment', 'billing', 'financial', 'vat', 'invoice', 'pay'],
  },
  {
    id: 'privacy',
    title: 'Privacy and security',
    description: 'Report privacy concerns, suspicious activity or possible unauthorised access.',
    icon: 'ri-shield-check-line',
    href: '#privacy-security',
    keywords: ['privacy', 'security', 'data', 'concern', 'suspicious', 'unauthorised', 'report'],
  },
  {
    id: 'founding',
    title: 'Founding programme',
    description: 'Questions about applying, eligibility, testing and onboarding.',
    icon: 'ri-rocket-line',
    href: '#founding-programme',
    keywords: ['founding', 'apply', 'application', 'eligibility', 'testing', 'onboarding', 'programme', 'early access'],
  },
];

export default function SupportSectionsA({ searchQuery }: SupportSectionsAProps) {
  const filteredCards = useMemo(() => {
    if (!searchQuery.trim()) return supportCards;
    const q = searchQuery.toLowerCase();
    return supportCards.filter(
      (card) =>
        card.title.toLowerCase().includes(q) ||
        card.description.toLowerCase().includes(q) ||
        card.keywords.some((kw) => kw.includes(q))
    );
  }, [searchQuery]);

  if (searchQuery.trim() && filteredCards.length === 0) {
    return (
      <section className="py-12" id="support-cards">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center bg-background-100 rounded-full mb-4">
            <i className="ri-search-line text-foreground-400 text-2xl"></i>
          </div>
          <h2 className="text-xl font-bold text-foreground-950 font-heading mb-2">
            No matching topics found
          </h2>
          <p className="text-sm text-foreground-600 max-w-md mx-auto">
            Try a different search term or scroll down to contact support directly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="py-12 md:py-16" id="support-cards">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCards.map((card) => (
              <a
                key={card.id}
                href={card.href}
                className="group bg-background-50 border border-background-200 rounded-xl p-6 hover:border-primary-300 hover:bg-primary-50/30 transition-all duration-200"
              >
                <div className="w-11 h-11 flex items-center justify-center bg-accent-50 rounded-lg mb-4 group-hover:bg-accent-100 transition-colors">
                  <i className={`${card.icon} text-accent-600 text-xl`} aria-hidden="true"></i>
                </div>
                <h3 className="text-base font-semibold text-foreground-950 font-heading mb-2 group-hover:text-primary-600 transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-foreground-600 leading-relaxed">
                  {card.description}
                </p>
                <span className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-primary-500 group-hover:text-primary-600 transition-colors">
                  Learn more
                  <i className="ri-arrow-right-line text-base" aria-hidden="true"></i>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-background-100/70" id="privacy-security">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto bg-accent-50 border border-accent-200 rounded-xl p-6 md:p-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 bg-accent-100 rounded-lg">
                <i className="ri-alert-fill text-accent-600 text-xl" aria-hidden="true"></i>
              </div>
              <div>
                <h2 className="text-lg md:text-xl font-bold text-accent-900 font-heading mb-3">
                  Think someone has accessed your account?
                </h2>
                <ul className="space-y-2">
                  {[
                    'Change the account password immediately if access is still available.',
                    'Sign out of shared or unrecognised devices where supported.',
                    'Do not send passwords, authentication codes or payment-card details.',
                    'Contact GarageFlow support and select &ldquo;Privacy or security concern&rdquo;.',
                    'Include the approximate date and time of the activity.',
                    'If customer data may be involved, follow the garage&rsquo;s own incident procedure.',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <i className="ri-arrow-right-s-line text-accent-500 text-base mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                      <span className="text-sm text-accent-800 leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  <a
                    href="#contact-form"
                    className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-background-50 bg-accent-600 hover:bg-accent-700 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 whitespace-nowrap"
                  >
                    Report a security concern
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto bg-background-50 border border-background-200 rounded-xl p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-12 h-12 flex items-center justify-center flex-shrink-0 bg-accent-50 rounded-lg">
              <i className="ri-signal-tower-line text-accent-600 text-xl" aria-hidden="true"></i>
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-foreground-950 font-heading mb-1">
                Service status
              </h3>
              <p className="text-sm text-foreground-600 leading-relaxed">
                Check for current incidents, planned maintenance and recent service updates
                before reporting a fault.
              </p>
            </div>
            <Link
              to="/status"
              className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 whitespace-nowrap flex-shrink-0"
            >
              View Service Status
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}