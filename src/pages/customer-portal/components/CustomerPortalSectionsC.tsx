import { Link } from 'react-router-dom';

const preferenceItems = [
  { icon: 'ri-mail-line', title: 'Essential booking messages', desc: 'Confirmations, reminders and booking updates that are necessary for the service provided', type: 'essential' },
  { icon: 'ri-file-list-3-line', title: 'Quote and approval notifications', desc: 'Notifications when a quote is waiting for review or a decision has been recorded', type: 'service' },
  { icon: 'ri-bank-card-line', title: 'Invoice notifications', desc: 'Alerts when a new invoice is issued or payment has been received', type: 'service' },
  { icon: 'ri-file-warning-line', title: 'MOT reminders', desc: 'Notified before the MOT expiry date for each registered vehicle', type: 'service' },
  { icon: 'ri-history-line', title: 'Service reminders', desc: 'Reminders based on time, mileage or manufacturer intervals', type: 'service' },
  { icon: 'ri-mail-send-line', title: 'Marketing email', desc: 'Optional promotional messages, offers and garage news — consent-based', type: 'marketing' },
  { icon: 'ri-chat-1-line', title: 'Marketing SMS', desc: 'Optional promotional text messages — consent-based, not required for service', type: 'marketing' },
];

const brandingItems = [
  { icon: 'ri-store-2-line', title: 'Garage trading name', desc: 'Your garage name is displayed prominently throughout the portal experience.' },
  { icon: 'ri-image-line', title: 'Logo where configured', desc: 'Upload your garage logo and it appears on portal pages and customer communications.' },
  { icon: 'ri-map-pin-line', title: 'Address and opening hours', desc: 'Display your location, opening times and collection instructions for customers.' },
  { icon: 'ri-phone-line', title: 'Contact information', desc: 'Telephone number and contact details visible for customer enquiries.' },
  { icon: 'ri-car-line', title: 'Collection instructions', desc: 'Clear information about where and when to collect their vehicle.' },
  { icon: 'ri-bank-card-line', title: 'Payment information', desc: 'Your payment methods and any specific instructions for settling invoices.' },
  { icon: 'ri-chat-smile-2-line', title: 'Customer support message', desc: 'A personal message or important notice from your garage to customers.' },
  { icon: 'ri-shield-check-line', title: 'Controlled job statuses', desc: 'You decide which job stages customers can see without exposing internal notes.' },
];

const safeguards = [
  { icon: 'ri-shield-user-line', title: 'Customer identity verification', desc: 'Access requires secure identity verification through invitation or authenticated link.' },
  { icon: 'ri-user-line', title: 'Customer-only record access', desc: 'Customers see only their own vehicles, bookings, quotes and invoices — never another customer\'s data.' },
  { icon: 'ri-stack-line', title: 'Garage-level tenant separation', desc: 'Customer data from one garage is completely isolated from other garages on the platform.' },
  { icon: 'ri-folder-lock-line', title: 'Private document storage', desc: 'Customer documents are stored securely with access controlled by garage permissions.' },
  { icon: 'ri-link-unlink', title: 'Short-lived signed file links', desc: 'File downloads use time-limited signed URLs rather than public links.' },
  { icon: 'ri-key-2-line', title: 'Secure quote and invoice tokens', desc: 'Share links use single-use or time-limited tokens to prevent unauthorised access.' },
  { icon: 'ri-timer-line', title: 'Expiring invitations', desc: 'Portal invitations have a limited validity period and can be revoked at any time.' },
  { icon: 'ri-user-unfollow-line', title: 'Access removal and suspension', desc: 'Authorised garage staff can immediately remove or suspend customer portal access.' },
  { icon: 'ri-mail-settings-line', title: 'Communication-preference records', desc: 'Customer consent and preference choices are recorded with timestamps for audit.' },
  { icon: 'ri-history-line', title: 'Audit history for customer decisions', desc: 'Quote approvals, declines and other customer actions are logged with timestamps.' },
  { icon: 'ri-eye-off-line', title: 'No exposure of internal notes', desc: 'Internal workshop notes, cost prices, supplier details and staff comments are never visible.' },
  { icon: 'ri-shield-line', title: 'No exposure of other customers\' data', desc: 'Garage-level and customer-level access controls prevent cross-customer data exposure.' },
];

const relatedFeatures = [
  {
    icon: 'ri-dashboard-line',
    title: 'Garage Management',
    desc: 'Keep customer and vehicle records connected to workshop and financial activity.',
    href: '/garage-management',
  },
  {
    icon: 'ri-tools-line',
    title: 'Workshop',
    desc: 'Share appropriate progress while keeping internal workshop information private.',
    href: '/workshop',
  },
  {
    icon: 'ri-bank-card-line',
    title: 'Payments',
    desc: 'Give customers secure access to invoices and configured online-payment options.',
    href: '/payments',
  },
  {
    icon: 'ri-phone-line',
    title: 'AI Receptionist',
    desc: 'Capture customer and vehicle details and create booking requests from configured calls.',
    href: '/ai-receptionist',
  },
];

export function CommunicationPreferencesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Respect how customers want to hear from the garage
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Give customers clear control over which messages they receive. Essential service
            communications and optional marketing choices must be clearly distinguished.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {preferenceItems.map((item) => (
            <div
              key={item.title}
              className={`flex gap-4 rounded-lg p-4 border ${
                item.type === 'essential'
                  ? 'bg-background-100 border-background-300'
                  : item.type === 'marketing'
                  ? 'bg-secondary-50/50 border-secondary-200'
                  : 'bg-background-50 border-background-200'
              }`}
            >
              <div className={`w-10 h-10 flex items-center justify-center rounded-lg flex-shrink-0 ${
                item.type === 'marketing' ? 'bg-secondary-100 text-secondary-600' : 'bg-accent-50 text-accent-600'
              }`}>
                <i className={`${item.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-semibold text-foreground-900">{item.title}</h3>
                  {item.type === 'marketing' && (
                    <span className="inline-flex items-center text-[10px] font-medium text-secondary-700 bg-secondary-100 px-1.5 py-0.5 rounded-full">
                      Optional
                    </span>
                  )}
                  {item.type === 'essential' && (
                    <span className="inline-flex items-center text-[10px] font-medium text-foreground-500 bg-background-200 px-1.5 py-0.5 rounded-full">
                      Essential
                    </span>
                  )}
                </div>
                <p className="text-xs text-foreground-600 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 max-w-2xl mx-auto bg-background-100 border border-background-200 rounded-lg px-5 py-3">
          <p className="text-sm text-foreground-600 text-center">
            <i className="ri-information-line text-accent-500 mr-1.5" aria-hidden="true"></i>
            Marketing consent must be optional, recorded and capable of being withdrawn.
            Marketing consent must not be bundled into portal access or made a condition of service.
          </p>
        </div>
      </div>
    </section>
  );
}

export function GarageBrandingSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Your garage remains at the centre of the relationship
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            GarageFlow connects the experience — your garage provides the service. The portal reflects
            your branding, your contact details and your way of working.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-5xl mx-auto">
          {brandingItems.map((item) => (
            <div key={item.title} className="bg-background-50 border border-background-200 rounded-lg p-5">
              <div className="w-9 h-9 flex items-center justify-center rounded-md bg-primary-50 text-primary-600 mb-3">
                <i className={`${item.icon} text-base`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{item.title}</h3>
              <p className="text-xs text-foreground-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 max-w-2xl mx-auto bg-background-50 border border-background-200 rounded-lg px-5 py-3">
          <p className="text-sm text-foreground-600 text-center">
            <i className="ri-information-line text-accent-500 mr-1.5" aria-hidden="true"></i>
            The customer&apos;s relationship is with their garage, which remains the service provider.
            GarageFlow does not provide mechanical diagnosis, perform work or authorise repairs.
          </p>
        </div>
      </div>
    </section>
  );
}

export function PrivacySafeguardsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Built with customer privacy and data protection in mind
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-5xl mx-auto">
          {safeguards.map((item) => (
            <div key={item.title} className="bg-background-50 border border-background-200 rounded-lg p-5">
              <div className="w-9 h-9 flex items-center justify-center rounded-md bg-accent-50 text-accent-600 mb-3">
                <i className={`${item.icon} text-base`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{item.title}</h3>
              <p className="text-xs text-foreground-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 max-w-2xl mx-auto bg-background-100 border border-background-200 rounded-lg px-5 py-3">
          <p className="text-sm text-foreground-600 text-center">
            <i className="ri-information-line text-accent-500 mr-1.5" aria-hidden="true"></i>
            GarageFlow supports secure customer access, while each garage remains responsible for
            using and sharing customer information lawfully.
          </p>
        </div>
      </div>
    </section>
  );
}

export function RelatedFeaturesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Explore more GarageFlow features
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 max-w-5xl mx-auto">
          {relatedFeatures.map((feature) => (
            <Link
              key={feature.href}
              to={feature.href}
              className="bg-background-50 border border-background-200 rounded-xl p-6 hover:border-primary-300 hover:bg-primary-50/30 transition-all group"
            >
              <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-4 group-hover:bg-primary-100 transition-colors">
                <i className={`${feature.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground-900 mb-1.5 group-hover:text-primary-700 transition-colors">
                {feature.title}
              </h3>
              <p className="text-sm text-foreground-600 leading-relaxed">
                {feature.desc}
              </p>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary-600">
                <span>Learn more</span>
                <i className="ri-arrow-right-line text-base transition-transform group-hover:translate-x-0.5" aria-hidden="true"></i>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}