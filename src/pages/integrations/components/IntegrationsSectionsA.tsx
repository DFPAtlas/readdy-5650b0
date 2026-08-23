import { useState } from 'react';
import { Link } from 'react-router-dom';

type IntegrationStatus = 'available' | 'founding_beta' | 'in_development' | 'planned' | 'configuration_required';

type IntegrationCategory = 'All' | 'Payments' | 'Accounting' | 'Communications' | 'Vehicle and workshop' | 'Automation' | 'Platform services';

interface IntegrationCard {
  provider: string;
  category: 'Payments' | 'Accounting' | 'Communications' | 'Vehicle and workshop' | 'Automation' | 'Platform services';
  status: IntegrationStatus;
  purpose: string;
  whatIsExchanged: string;
  authorisationRequired: boolean;
  availabilityStatement: string;
  icon: string;
}

const statusConfig: Record<IntegrationStatus, { label: string; classes: string }> = {
  available: { label: 'Available', classes: 'bg-primary-100 text-primary-800' },
  founding_beta: { label: 'Founding beta', classes: 'bg-accent-100 text-accent-800' },
  in_development: { label: 'In development', classes: 'bg-secondary-100 text-secondary-800' },
  planned: { label: 'Planned', classes: 'bg-background-200 text-foreground-600' },
  configuration_required: { label: 'Configuration required', classes: 'bg-secondary-100 text-secondary-700' },
};

const categories: IntegrationCategory[] = ['All', 'Payments', 'Accounting', 'Communications', 'Vehicle and workshop', 'Automation', 'Platform services'];

const integrations: IntegrationCard[] = [
  {
    provider: 'Stripe',
    category: 'Payments',
    status: 'available',
    purpose: 'Accept customer payments online and in the workshop. Send secure payment links, take card payments, and process refunds.',
    whatIsExchanged: 'Payment amounts, payment status, customer references, invoice references, and transaction identifiers. Card details are handled by Stripe — GarageFlow does not store raw card numbers or security codes.',
    authorisationRequired: true,
    availabilityStatement: 'Available to all garages. Each garage must complete Stripe onboarding through GarageFlow before accepting payments.',
    icon: 'ri-bank-card-line',
  },
  {
    provider: 'Xero',
    category: 'Accounting',
    status: 'founding_beta',
    purpose: 'Sync issued invoices, credit notes and completed payments to your Xero organisation for simplified accounting reconciliation.',
    whatIsExchanged: 'Invoice details (customer, line items, VAT totals), credit note references, payment amounts and methods, and customer contact matching information.',
    authorisationRequired: true,
    availabilityStatement: 'Currently available to approved founding garages. Full public availability planned. Each garage must authorise Xero access and configure account and tax rate mappings.',
    icon: 'ri-cloud-line',
  },
  {
    provider: 'QuickBooks Online',
    category: 'Accounting',
    status: 'planned',
    purpose: 'Sync issued invoices, credit notes and completed payments to your QuickBooks Online organisation.',
    whatIsExchanged: 'Invoice details, credit note references, payment information and customer contact matching. Subject to confirmation during development.',
    authorisationRequired: true,
    availabilityStatement: 'QuickBooks Online integration is planned. No connection is currently available. Founding garages can register interest through support.',
    icon: 'ri-bank-line',
  },
  {
    provider: 'Sage',
    category: 'Accounting',
    status: 'planned',
    purpose: 'Sync issued invoices, credit notes and completed payments to your Sage accounting software.',
    whatIsExchanged: 'Invoice details, credit note references, payment information and customer contact matching. Subject to confirmation during development.',
    authorisationRequired: true,
    availabilityStatement: 'Sage integration is planned. No connection is currently available. Founding garages can register interest through support.',
    icon: 'ri-calculator-line',
  },
  {
    provider: 'Email notifications',
    category: 'Communications',
    status: 'in_development',
    purpose: 'Send booking confirmations, appointment reminders, quote links, workshop updates, invoice notifications and account invitations by email.',
    whatIsExchanged: 'Customer email addresses, booking references, quote links, invoice references, and notification preferences. Delivery depends on configured email service.',
    authorisationRequired: false,
    availabilityStatement: 'Email notification system is in development. Communication templates, queue management and preference controls are built. External email delivery requires service configuration.',
    icon: 'ri-mail-send-line',
  },
  {
    provider: 'AI Receptionist',
    category: 'Communications',
    status: 'available',
    purpose: '24/7 AI-powered telephone agent that answers calls, books appointments, answers common questions and escalates where needed.',
    whatIsExchanged: 'Caller phone numbers, call recordings (where enabled), booking details, transcript segments, and escalation information. Call data stored within GarageFlow.',
    authorisationRequired: false,
    availabilityStatement: 'Available as an add-on. Requires a configured phone number and knowledge base setup. 14-day trial available for new users.',
    icon: 'ri-phone-line',
  },
  {
    provider: 'SMS messaging',
    category: 'Communications',
    status: 'planned',
    purpose: 'Send appointment reminders, workshop updates and invoice notifications by SMS text message.',
    whatIsExchanged: 'Customer mobile numbers, message content, and delivery status. Subject to confirmation during development.',
    authorisationRequired: false,
    availabilityStatement: 'SMS messaging is planned. Email notifications are currently the primary communication channel. No SMS delivery is currently available.',
    icon: 'ri-chat-3-line',
  },
  {
    provider: 'Vehicle information lookup',
    category: 'Vehicle and workshop',
    status: 'planned',
    purpose: 'Look up vehicle details from registration number to pre-fill make, model, engine and year information during booking and job creation.',
    whatIsExchanged: 'Vehicle registration number and returned vehicle specification data. Subject to provider licensing and availability.',
    authorisationRequired: false,
    availabilityStatement: 'Vehicle information lookup is planned. No integration is currently active. Garage staff must verify vehicle details before relying on them for repair decisions.',
    icon: 'ri-search-eye-line',
  },
  {
    provider: 'MOT history data',
    category: 'Vehicle and workshop',
    status: 'planned',
    purpose: 'Access MOT test history and expiry dates for customer vehicles to support service reminders and workshop conversations.',
    whatIsExchanged: 'Vehicle registration number and returned MOT history data. Subject to provider licensing and availability.',
    authorisationRequired: false,
    availabilityStatement: 'MOT history integration is planned. External vehicle and MOT data may be subject to provider availability, licensing, coverage and usage limits.',
    icon: 'ri-file-history-line',
  },
  {
    provider: 'Parts catalogues',
    category: 'Vehicle and workshop',
    status: 'planned',
    purpose: 'Connect to motor-factor or parts-supplier catalogues to search parts, check availability and compare pricing without leaving GarageFlow.',
    whatIsExchanged: 'Part numbers, vehicle compatibility data, stock availability and pricing information. Subject to supplier agreements and API availability.',
    authorisationRequired: true,
    availabilityStatement: 'Parts catalogue integration is planned. The built-in parts catalogue supports manual entry. Garage staff remain responsible for verifying parts compatibility and pricing.',
    icon: 'ri-settings-3-line',
  },
  {
    provider: 'Workflow automation',
    category: 'Automation',
    status: 'planned',
    purpose: 'Connect approved GarageFlow events to external services using controlled event-driven workflows.',
    whatIsExchanged: 'Event notifications such as booking created, job status changed, customer approval recorded, invoice issued, payment confirmed or stock threshold reached.',
    authorisationRequired: true,
    availabilityStatement: 'Workflow automation and webhook support is planned. No public API or automation builder is currently available. Internal event processing is used for platform operations.',
    icon: 'ri-flow-chart',
  },
  {
    provider: 'Supabase',
    category: 'Platform services',
    status: 'configuration_required',
    purpose: 'Provides authentication, data storage, file storage and server-side function hosting that underpins the GarageFlow platform.',
    whatIsExchanged: 'This is platform infrastructure, not a garage-facing integration. Supabase hosts your garage data, user accounts, uploaded files and runs secure server-side operations.',
    authorisationRequired: false,
    availabilityStatement: 'Supabase is the platform infrastructure provider. This is not a connection garages configure — it is managed as part of the GarageFlow service.',
    icon: 'ri-database-2-line',
  },
];

export function IntegrationDirectorySection() {
  const [activeCategory, setActiveCategory] = useState<IntegrationCategory>('All');
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const filtered = activeCategory === 'All'
    ? integrations
    : integrations.filter((i) => i.category === activeCategory);

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Integration directory
          </h2>
          <p className="mt-3 text-sm text-foreground-600 max-w-lg mx-auto">
            Every provider shown reflects verified implementation or confirmed product planning. Statuses are reviewed against the current codebase.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-10" role="tablist" aria-label="Filter integrations by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                activeCategory === cat
                  ? 'bg-foreground-900 text-background-50'
                  : 'text-foreground-600 hover:text-foreground-900 hover:bg-background-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {filtered.map((card) => {
            const isExpanded = expandedCard === card.provider;
            const statusCfg = statusConfig[card.status];

            return (
              <div
                key={card.provider}
                className="bg-background-50 border border-background-200 rounded-xl overflow-hidden hover:border-secondary-200 transition-colors duration-200"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50 flex-shrink-0">
                        <i className={`${card.icon} text-secondary-600 text-lg`} aria-hidden="true"></i>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground-900">{card.provider}</h3>
                        <span className="text-xs text-foreground-500">{card.category}</span>
                      </div>
                    </div>
                    <span className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full whitespace-nowrap ${statusCfg.classes}`}>
                      {statusCfg.label}
                    </span>
                  </div>

                  <p className="text-sm text-foreground-600 leading-relaxed mb-3">{card.purpose}</p>

                  <button
                    type="button"
                    onClick={() => setExpandedCard(isExpanded ? null : card.provider)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary-600 hover:text-secondary-700 transition-colors cursor-pointer"
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? 'Show less' : 'Learn more'}
                    <i className={`ri-arrow-down-s-line text-sm transition-transform ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true"></i>
                  </button>

                  <div className={`overflow-hidden transition-all duration-200 ${isExpanded ? 'max-h-96 mt-4' : 'max-h-0'}`}>
                    <div className="pt-4 border-t border-background-200 space-y-3">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground-500">What information may be exchanged</span>
                        <p className="text-sm text-foreground-600 mt-1 leading-relaxed">{card.whatIsExchanged}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground-500">Garage authorisation</span>
                        <p className="text-sm text-foreground-600 mt-1">
                          {card.authorisationRequired
                            ? 'Yes — the garage must authorise or configure this connection.'
                            : 'No — authorised garage access to GarageFlow is sufficient.'}
                        </p>
                      </div>
                      <div className="bg-background-100 rounded-lg p-3">
                        <p className="text-xs text-foreground-600 leading-relaxed">{card.availabilityStatement}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-3">
              <i className="ri-plug-line text-foreground-400 text-xl" aria-hidden="true"></i>
            </div>
            <p className="text-sm text-foreground-500">No integrations found in this category.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function PaymentIntegrationsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50">
              <i className="ri-bank-card-line text-secondary-600 text-lg" aria-hidden="true"></i>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Payment integrations
            </h2>
          </div>

          <p className="text-sm text-foreground-600 leading-relaxed mb-8">
            GarageFlow connects to Stripe for customer payments. The garage remains the merchant providing the repair service. Card details are handled by Stripe — GarageFlow does not store raw card numbers or card security codes.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {[
              { icon: 'ri-user-add-line', label: 'Payment-provider onboarding', desc: 'Each garage completes Stripe onboarding through GarageFlow.' },
              { icon: 'ri-link-m', label: 'Secure payment links', desc: 'Send customers secure payment links for invoices and deposits.' },
              { icon: 'ri-check-double-line', label: 'Payment confirmation', desc: 'Provider-confirmed events are authoritative for payment status.' },
              { icon: 'ri-money-pound-circle-line', label: 'Deposits and part-payments', desc: 'Accept partial payments and track remaining balances.' },
              { icon: 'ri-arrow-go-back-line', label: 'Refund status', desc: 'Process refunds with authorised action and reconciliation.' },
              { icon: 'ri-scales-3-line', label: 'Payment reconciliation', desc: 'Match payments to invoices and track allocation history.' },
            ].map((item) => (
              <div key={item.label} className="bg-background-50 border border-background-200 rounded-lg p-4">
                <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 mb-3">
                  <i className={`${item.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-1">{item.label}</h3>
                <p className="text-xs text-foreground-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-secondary-50 border border-secondary-200/60 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground-900 mb-3">Important payment safeguards</h3>
            <ul className="space-y-2">
              {[
                'The garage remains the merchant providing the repair service.',
                'Card details are handled by the configured payment provider.',
                'GarageFlow must not store raw card numbers or card security codes.',
                'Provider-confirmed events should be authoritative for payment status.',
                'Pending or failed payments must not appear as completed.',
                'Duplicate provider events must not create duplicate payment records.',
              ].map((safeguard, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground-700">
                  <i className="ri-shield-check-line text-secondary-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>{safeguard}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/payments"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              Explore invoicing and payments
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}