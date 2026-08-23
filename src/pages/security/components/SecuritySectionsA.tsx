import { Link } from 'react-router-dom';

const securityPrinciples = [
  {
    icon: 'ri-lock-2-line',
    title: 'Controlled access',
    description:
      'Users should only be able to reach information and actions appropriate to their authorised role and garage.',
  },
  {
    icon: 'ri-fingerprint-line',
    title: 'Trusted identity',
    description:
      'Access should be based on verified authentication and active garage membership, not browser-stored role claims.',
  },
  {
    icon: 'ri-stack-line',
    title: 'Data separation',
    description: 'Records belonging to one garage should remain separated from other garages.',
  },
  {
    icon: 'ri-history-line',
    title: 'Traceable actions',
    description: 'Important changes should leave a useful history for operational review.',
  },
  {
    icon: 'ri-plug-line',
    title: 'Secure integrations',
    description:
      'External services should be connected through protected server-side processes and restricted credentials.',
  },
  {
    icon: 'ri-error-warning-line',
    title: 'Honest system states',
    description:
      'Failed, pending or unverified actions should never be displayed as successfully completed.',
  },
];

const accountTips = [
  {
    icon: 'ri-key-2-line',
    tip: 'Use a unique password for your GarageFlow account.',
  },
  {
    icon: 'ri-user-unfollow-line',
    tip: 'Never share your login details with anyone.',
  },
  {
    icon: 'ri-mail-lock-line',
    tip: 'Keep your account email access secure.',
  },
  {
    icon: 'ri-smartphone-line',
    tip: 'Do not share one-time authentication codes.',
  },
  {
    icon: 'ri-user-received-line',
    tip: 'Remove staff access promptly when responsibilities change.',
  },
  {
    icon: 'ri-alert-line',
    tip: 'Review unexpected account or business changes.',
  },
  {
    icon: 'ri-logout-box-line',
    tip: 'Sign out on shared or public devices.',
  },
  {
    icon: 'ri-spy-line',
    tip: 'Report suspicious activity to GarageFlow support quickly.',
  },
];

export function SecurityApproachSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Security is part of the product foundation.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {securityPrinciples.map((principle) => (
            <div
              key={principle.title}
              className="bg-background-50 border border-background-200 rounded-xl p-5 hover:border-secondary-200 transition-colors duration-200"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50 mb-4">
                <i className={`${principle.icon} text-secondary-600 text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-2">{principle.title}</h3>
              <p className="text-sm text-foreground-600 leading-relaxed">{principle.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AccountProtectionSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-10">
            Help protect your account
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {accountTips.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 bg-background-50 border border-background-200 rounded-lg p-4"
              >
                <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0 mt-0.5">
                  <i className={`${item.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                </div>
                <p className="text-sm text-foreground-700 leading-relaxed">{item.tip}</p>
              </div>
            ))}
          </div>

          <div className="bg-accent-50 border border-accent-200/60 rounded-xl p-5 text-center">
            <p className="text-sm font-semibold text-accent-800 leading-relaxed">
              GarageFlow support will never ask for your password, one-time authentication code, secret key or full payment-card details.
            </p>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/support"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              <i className="ri-shield-user-line" aria-hidden="true"></i>
              Report account problems or suspicious activity
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}