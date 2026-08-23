import { Link } from 'react-router-dom';

const accountHelpItems = [
  {
    title: 'Forgotten password',
    icon: 'ri-key-2-line',
    description: 'Use the password reset page to set a new password.',
    action: { label: 'Reset password', href: '/forgot-password' },
  },
  {
    title: 'Invitation expired',
    icon: 'ri-timer-line',
    description: 'Ask the garage owner or authorised administrator to send a new invitation.',
  },
  {
    title: 'Email not received',
    icon: 'ri-mail-unread-line',
    description: 'Check the address, junk folder and whether the sender has been blocked before requesting another message.',
  },
  {
    title: 'Access removed',
    icon: 'ri-user-unfollow-line',
    description: 'Access may be controlled by the garage owner or authorised administrator.',
  },
  {
    title: 'Suspended account',
    icon: 'ri-error-warning-line',
    description: 'Contact support for assistance. Sensitive suspension details are not displayed on this public page.',
  },
];

const foundingInfoItems = [
  'Applications are reviewed before access is granted.',
  'Applying does not guarantee acceptance.',
  'Approved garages receive onboarding instructions.',
  'Founding features may change during testing.',
  'Pricing and applicable terms should be confirmed before commitment.',
];

export default function SupportSectionsC() {
  return (
    <>
      <section className="py-16 md:py-20" id="account-access">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Account access help
            </h2>
            <p className="mt-3 text-base text-foreground-600 leading-relaxed">
              Common sign-in problems and how to resolve them.
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            {accountHelpItems.map((item) => (
              <div
                key={item.title}
                className="bg-background-50 border border-background-200 rounded-xl p-5 flex items-start gap-4"
              >
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0 bg-accent-50 rounded-lg">
                  <i className={`${item.icon} text-accent-600 text-lg`} aria-hidden="true"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground-950 mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-foreground-600 leading-relaxed">
                    {item.description}
                  </p>
                  {item.action && (
                    <Link
                      to={item.action.href}
                      className="inline-flex items-center gap-1 mt-3 text-sm font-medium text-primary-500 hover:text-primary-600 transition-colors"
                    >
                      {item.action.label}
                      <i className="ri-arrow-right-line text-base" aria-hidden="true"></i>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-foreground-500">
              Need more help?{' '}
              <a href="#contact-form" className="text-primary-500 font-medium hover:text-primary-600 transition-colors">
                Contact support
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-background-100/70" id="founding-programme">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Founding programme help
            </h2>
            <p className="mt-3 text-base text-foreground-600 leading-relaxed">
              Everything you need to know about applying, eligibility and onboarding.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-background-50 border border-background-200 rounded-xl p-6 md:p-8">
              <ul className="space-y-3">
                {foundingInfoItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 flex items-center justify-center flex-shrink-0 bg-accent-50 rounded-full mt-0.5">
                      <i className="ri-check-line text-accent-600 text-sm" aria-hidden="true"></i>
                    </div>
                    <span className="text-sm text-foreground-700 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 justify-center">
                <Link
                  to="/founding-application"
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  Apply for Founding Access
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-foreground-800 bg-transparent border border-background-300 hover:bg-background-100 hover:border-background-400 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  View Pricing
                </Link>
                <Link
                  to="/demo"
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-foreground-800 bg-transparent border border-background-300 hover:bg-background-100 hover:border-background-400 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  Book a Demo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}