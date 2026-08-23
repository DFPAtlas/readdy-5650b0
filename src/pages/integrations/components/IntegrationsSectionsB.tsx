import { Link } from 'react-router-dom';

export function AccountingIntegrationsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50">
              <i className="ri-calculator-line text-secondary-600 text-lg" aria-hidden="true"></i>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Accounting integrations
            </h2>
          </div>

          <p className="text-sm text-foreground-600 leading-relaxed mb-8">
            A connected accounting service may help with syncing customer records, invoice references, VAT totals, credit notes, payment status and reconciliation. Xero is the first available provider, with QuickBooks Online and Sage planned.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {[
              { icon: 'ri-user-line', label: 'Customer records', desc: 'Match GarageFlow customers to accounting contacts for consistent records.' },
              { icon: 'ri-file-list-3-line', label: 'Invoice references', desc: 'Sync issued invoices with line items and VAT totals to your accounting software.' },
              { icon: 'ri-percent-line', label: 'VAT totals', desc: 'Include VAT breakdowns configured per your accounting tax rate mappings.' },
              { icon: 'ri-arrow-go-back-line', label: 'Credit notes', desc: 'Sync issued credit notes linked to original invoices where supported.' },
              { icon: 'ri-check-double-line', label: 'Payment status', desc: 'Sync completed payments with method and allocation information.' },
              { icon: 'ri-loop-left-line', label: 'Export and sync status', desc: 'View sync history, track pending and failed records, and retry where needed.' },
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

          <div className="bg-accent-50 border border-accent-200/60 rounded-xl p-5 mb-6">
            <h3 className="text-sm font-semibold text-foreground-900 mb-3">Current accounting provider statuses</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-accent-100 text-accent-800 whitespace-nowrap mt-0.5">Founding beta</span>
                <div>
                  <span className="text-sm font-semibold text-foreground-900">Xero</span>
                  <p className="text-xs text-foreground-600 mt-0.5">Full OAuth connection, account and tax rate mapping, sync centre with retry and skip, historical import. Available to approved founding garages. Public availability planned.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-background-200 text-foreground-600 whitespace-nowrap mt-0.5">Planned</span>
                <div>
                  <span className="text-sm font-semibold text-foreground-900">QuickBooks Online</span>
                  <p className="text-xs text-foreground-600 mt-0.5">QuickBooks Online integration is planned. No connection is currently available.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-background-200 text-foreground-600 whitespace-nowrap mt-0.5">Planned</span>
                <div>
                  <span className="text-sm font-semibold text-foreground-900">Sage</span>
                  <p className="text-xs text-foreground-600 mt-0.5">Sage integration is planned. No connection is currently available.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-background-100 border border-background-200 rounded-xl p-5">
            <p className="text-sm text-foreground-700 leading-relaxed">
              <strong>Important:</strong> GarageFlow helps organise operational records. The garage and its accountant remain responsible for accounting decisions, tax treatment and filings. GarageFlow does not provide automatic HMRC compliance, guaranteed accurate tax treatment, full two-way synchronisation or real-time sync.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CustomerCommunicationsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50">
              <i className="ri-chat-1-line text-secondary-600 text-lg" aria-hidden="true"></i>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Customer communications
            </h2>
          </div>

          <p className="text-sm text-foreground-600 leading-relaxed mb-8">
            GarageFlow supports different communication channels to keep customers informed throughout the workshop journey. Email and telephony are the primary available channels.
          </p>

          <div className="space-y-5 mb-8">
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-secondary-50">
                    <i className="ri-mail-send-line text-secondary-600" aria-hidden="true"></i>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground-900">Email</h3>
                </div>
                <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-secondary-100 text-secondary-800 whitespace-nowrap">In development</span>
              </div>
              <p className="text-sm text-foreground-600 mb-3">Booking confirmations, appointment reminders, quote and approval links, workshop progress updates, invoice notifications, payment confirmations and account invitations.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-foreground-500">
                <div className="flex items-start gap-2">
                  <i className="ri-information-line mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>Communication templates and queue management are built.</span>
                </div>
                <div className="flex items-start gap-2">
                  <i className="ri-information-line mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>External email delivery requires service configuration.</span>
                </div>
                <div className="flex items-start gap-2">
                  <i className="ri-information-line mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>Delivery depends on the configured email provider.</span>
                </div>
              </div>
            </div>

            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-secondary-50">
                    <i className="ri-phone-line text-secondary-600" aria-hidden="true"></i>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground-900">Telephone (AI Receptionist)</h3>
                </div>
                <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-primary-100 text-primary-800 whitespace-nowrap">Available</span>
              </div>
              <p className="text-sm text-foreground-600 mb-3">24/7 AI call handling, booking capture, common question answering, and escalation to garage staff.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-foreground-500">
                <div className="flex items-start gap-2">
                  <i className="ri-information-line mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>Requires phone number configuration and knowledge base setup.</span>
                </div>
                <div className="flex items-start gap-2">
                  <i className="ri-information-line mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>Available as a paid add-on. 14-day trial available.</span>
                </div>
              </div>
            </div>

            <div className="bg-background-50 border border-background-200 rounded-xl p-5 opacity-60">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-secondary-50">
                    <i className="ri-chat-3-line text-secondary-600" aria-hidden="true"></i>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground-900">SMS</h3>
                </div>
                <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-background-200 text-foreground-600 whitespace-nowrap">Planned</span>
              </div>
              <p className="text-sm text-foreground-600">SMS messaging for appointment reminders, workshop updates and invoice notifications is planned. No SMS delivery is currently available.</p>
            </div>

            <div className="bg-background-50 border border-background-200 rounded-xl p-5 opacity-60">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-secondary-50">
                    <i className="ri-smartphone-line text-secondary-600" aria-hidden="true"></i>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground-900">In-app and portal notifications</h3>
                </div>
                <span className="inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-background-200 text-foreground-600 whitespace-nowrap">Planned</span>
              </div>
              <p className="text-sm text-foreground-600">Customer portal notifications and in-app alerts are planned. Email is currently the primary digital notification channel.</p>
            </div>
          </div>

          <div className="text-center">
            <Link
              to="/customer-portal"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              Learn more about the customer portal
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VehicleWorkshopServicesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50">
              <i className="ri-car-line text-secondary-600 text-lg" aria-hidden="true"></i>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Vehicle and workshop services
            </h2>
          </div>

          <p className="text-sm text-foreground-600 leading-relaxed mb-8">
            GarageFlow plans to connect with external vehicle data, parts and technical services to reduce manual data entry and support informed workshop decisions. None of these integrations are currently active.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {[
              { icon: 'ri-search-eye-line', label: 'Vehicle information lookup', desc: 'Look up vehicle details from registration number to pre-fill make, model, engine and year.' },
              { icon: 'ri-file-history-line', label: 'MOT history data', desc: 'Access MOT test history and expiry dates for service reminders and workshop conversations.' },
              { icon: 'ri-settings-3-line', label: 'Parts catalogues', desc: 'Search supplier catalogues, check availability and compare pricing without leaving GarageFlow.' },
              { icon: 'ri-truck-line', label: 'Parts supplier ordering', desc: 'Raise purchase orders that integrate with supplier ordering systems where APIs are available.' },
              { icon: 'ri-time-line', label: 'Labour-time data', desc: 'Access standard labour times for common repair operations to support quoting and scheduling.' },
              { icon: 'ri-tools-line', label: 'Workshop equipment', desc: 'Connect diagnostic tools and workshop equipment for automated data capture where supported.' },
            ].map((item) => (
              <div key={item.label} className="bg-background-50 border border-background-200 rounded-lg p-4 opacity-75">
                <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 mb-3">
                  <i className={`${item.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-1">{item.label}</h3>
                <p className="text-xs text-foreground-500 leading-relaxed">{item.desc}</p>
                <span className="inline-block mt-2 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-background-200 text-foreground-500">Planned</span>
              </div>
            ))}
          </div>

          <div className="bg-accent-50 border border-accent-200/60 rounded-xl p-5">
            <p className="text-sm text-foreground-700 leading-relaxed">
              <strong>Important:</strong> External vehicle, MOT, parts and technical data may be subject to provider availability, licensing, coverage and usage limits. Garage staff must verify information before relying on it for repair or safety decisions. GarageFlow does not provide direct access to DVLA, DVSA or government systems unless a verified authorised connection exists.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}