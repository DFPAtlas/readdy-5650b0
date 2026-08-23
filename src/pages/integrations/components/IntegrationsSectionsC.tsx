import { Link } from 'react-router-dom';

export function AutomationWebhooksSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50">
              <i className="ri-flow-chart text-secondary-600 text-lg" aria-hidden="true"></i>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Connect approved workflows
            </h2>
          </div>

          <p className="text-sm text-foreground-600 leading-relaxed mb-8">
            GarageFlow is designed to support controlled event-driven connections in the future, such as booking created, job status changed, customer approval recorded, invoice issued, payment confirmed or stock threshold reached. No public API or automation builder is currently available.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {[
              { icon: 'ri-calendar-check-line', label: 'Booking created', desc: 'Trigger external workflows when a new workshop booking is confirmed.' },
              { icon: 'ri-arrow-left-right-line', label: 'Job status changed', desc: 'Notify external systems when job cards move through workshop stages.' },
              { icon: 'ri-thumb-up-line', label: 'Customer approval recorded', desc: 'Trigger downstream actions when a customer approves a quote.' },
              { icon: 'ri-bill-line', label: 'Invoice issued', desc: 'Notify connected services when an invoice is issued to a customer.' },
              { icon: 'ri-check-double-line', label: 'Payment confirmed', desc: 'Trigger fulfilment or notification workflows when payment is confirmed.' },
              { icon: 'ri-alert-line', label: 'Stock threshold reached', desc: 'Alert relevant systems when parts stock drops below reorder levels.' },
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

          <div className="bg-secondary-50 border border-secondary-200/60 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground-900 mb-3">Planned security requirements</h3>
            <ul className="space-y-2">
              {[
                'Secrets must remain server-side — not exposed in browser code.',
                'Verify incoming webhook signatures where supported.',
                'Use idempotency to prevent duplicate processing.',
                'Restrict callback destinations to approved endpoints.',
                'Record failed deliveries safely for operational review.',
                'Avoid placing customer personal information in logs.',
                'Do not allow users to enter arbitrary executable code.',
              ].map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground-700">
                  <i className="ri-shield-check-line text-secondary-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PlatformServicesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50">
              <i className="ri-server-line text-secondary-600 text-lg" aria-hidden="true"></i>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Platform services
            </h2>
          </div>

          <p className="text-sm text-foreground-600 leading-relaxed mb-8">
            GarageFlow is built on infrastructure services that provide authentication, data storage, file storage and server-side function hosting. These are platform services managed as part of the GarageFlow service — not connections that garages configure individually.
          </p>

          <div className="bg-background-50 border border-background-200 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50">
                <i className="ri-database-2-line text-secondary-600 text-lg" aria-hidden="true"></i>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground-900">Supabase</h3>
                <span className="inline-block mt-0.5 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-secondary-100 text-secondary-700">Configuration required</span>
              </div>
            </div>
            <p className="text-sm text-foreground-600 leading-relaxed mb-4">
              Supabase provides the underlying platform infrastructure for GarageFlow — authentication services, database storage for garage records, file storage for uploaded documents, and server-side function hosting for secure operations.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: 'ri-fingerprint-line', label: 'Authentication', desc: 'User identity verification and session management.' },
                { icon: 'ri-database-2-line', label: 'Data storage', desc: 'Structured storage for garage, customer, vehicle and workshop records.' },
                { icon: 'ri-folder-3-line', label: 'File storage', desc: 'Secure storage for uploaded documents, images and attachments.' },
                { icon: 'ri-function-line', label: 'Server-side functions', desc: 'Protected backend operations for payments, sync, email and integrations.' },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-2 bg-background-100 rounded-lg p-3">
                  <div className="w-7 h-7 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0">
                    <i className={`${item.icon} text-secondary-600 text-xs`} aria-hidden="true"></i>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-foreground-800">{item.label}</span>
                    <p className="text-xs text-foreground-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowConnectionsWorkSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-10">
            How connections work
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {[
              { step: '1', icon: 'ri-search-line', title: 'Choose a supported service', desc: 'Select from available integrations in the GarageFlow settings area after your garage account is active.' },
              { step: '2', icon: 'ri-file-info-line', title: 'Review the information exchanged', desc: 'Understand what data is shared, which direction it flows and what permissions are required.' },
              { step: '3', icon: 'ri-shield-check-line', title: 'Authorise or configure the connection', desc: 'Complete provider authorisation or configuration following guided setup steps.' },
              { step: '4', icon: 'ri-test-tube-line', title: 'Test before using it operationally', desc: 'Verify the connection works as expected before relying on it for day-to-day garage operations.' },
            ].map((item) => (
              <div key={item.step} className="bg-background-50 border border-background-200 rounded-xl p-5 text-center">
                <div className="w-10 h-10 mx-auto flex items-center justify-center rounded-full bg-secondary-50 mb-4">
                  <span className="text-sm font-bold text-secondary-600">{item.step}</span>
                </div>
                <div className="w-8 h-8 mx-auto flex items-center justify-center rounded-full bg-secondary-50 mb-3">
                  <i className={`${item.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-2">{item.title}</h3>
                <p className="text-xs text-foreground-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-background-50 border border-background-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground-900 mb-3">What garages should be able to understand</h3>
            <ul className="space-y-2">
              {[
                'What the integration does and which workflows it supports.',
                'What information it accesses and shares with external providers.',
                'Which business account or organisation is connected.',
                'When the last successful event or synchronisation occurred.',
                'Whether attention is required — such as failed syncs or configuration issues.',
                'How to disconnect the integration safely.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground-700">
                  <i className="ri-check-line text-secondary-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 text-xs text-foreground-500 text-center">
            This is explanatory public content. Connection setup takes place in the GarageFlow dashboard, not on this page.
          </p>
        </div>
      </div>
    </section>
  );
}

export function IntegrationControlPrinciplesSection() {
  const principles = [
    { icon: 'ri-signal-wifi-line', title: 'Clear connection status', desc: 'Show whether a service is connected, awaiting setup, restricted or unavailable.' },
    { icon: 'ri-key-2-line', title: 'Least necessary access', desc: 'Request only the access required for the selected workflow.' },
    { icon: 'ri-shield-keyhole-line', title: 'Server-side secrets', desc: 'Keep private credentials out of public browser code.' },
    { icon: 'ri-verified-badge-line', title: 'Provider authority', desc: 'Use trusted provider responses for financial and delivery status.' },
    { icon: 'ri-error-warning-line', title: 'Failure visibility', desc: 'Do not hide failed synchronisation or delivery attempts.' },
    { icon: 'ri-plug-line', title: 'Controlled disconnection', desc: 'Explain the consequences before removing a connection.' },
    { icon: 'ri-history-line', title: 'Audit history', desc: 'Record important setup and operational events where implemented.' },
    { icon: 'ri-eye-line', title: 'Data awareness', desc: 'Explain what information is sent to external providers.' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-10">
            Integration control principles
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {principles.map((principle) => (
              <div
                key={principle.title}
                className="bg-background-50 border border-background-200 rounded-xl p-4 hover:border-secondary-200 transition-colors duration-200"
              >
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-secondary-50 mb-3">
                  <i className={`${principle.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-2">{principle.title}</h3>
                <p className="text-xs text-foreground-600 leading-relaxed">{principle.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function RequestIntegrationSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-accent-50 mb-5">
            <i className="ri-lightbulb-line text-accent-600 text-xl" aria-hidden="true"></i>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight mb-4">
            Which tools does your garage rely on?
          </h2>
          <p className="text-sm text-foreground-600 max-w-lg mx-auto mb-6">
            Founding garages can tell us which accounting, parts, communication and workshop services matter most to their daily operation.
          </p>

          <Link
            to="/support"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 text-background-50 text-sm font-semibold rounded-lg transition-colors duration-200 whitespace-nowrap"
          >
            Request an Integration
            <i className="ri-arrow-right-line" aria-hidden="true"></i>
          </Link>

          <div className="mt-8 bg-background-50 border border-background-200 rounded-xl p-5 text-left max-w-lg mx-auto">
            <h3 className="text-sm font-semibold text-foreground-900 mb-3">What to include</h3>
            <p className="text-xs text-foreground-500 mb-3">When you contact support, select &ldquo;Product question&rdquo; and include:</p>
            <ul className="space-y-1.5">
              {[
                'Provider name and website',
                'How you currently use the service',
                'The workflow you would like connected',
                'Number of garage locations using the service',
                'Whether the service offers an API or data export',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-foreground-600">
                  <i className="ri-arrow-right-s-line text-secondary-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 text-xs text-foreground-500">
            Submitting a request does not guarantee development. Requests help inform the integration roadmap.
          </p>
        </div>
      </div>
    </section>
  );
}