import { Link } from 'react-router-dom';
import StatusBadge from '@/components/feature/StatusBadge';

export function ReconciliationSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Reconciliation and payment status
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Keep track of every invoice and payment so you know what has been paid, what is
            outstanding and what needs attention.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 max-w-5xl mx-auto">
          <div className="flex-1">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-background-50 font-heading">Invoice &amp; payment status</span>
                <span className="text-xs text-background-400">This week</span>
              </div>

              <div className="p-4">
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { label: 'Draft invoices', count: 3, icon: 'ri-draft-line', variant: 'neutral' as const },
                    { label: 'Sent invoices', count: 8, icon: 'ri-send-plane-line', variant: 'info' as const },
                    { label: 'Part-paid invoices', count: 4, icon: 'ri-bank-card-line', variant: 'warning' as const },
                    { label: 'Paid invoices', count: 21, icon: 'ri-check-double-line', variant: 'positive' as const },
                    { label: 'Overdue invoices', count: 2, icon: 'ri-alert-line', variant: 'urgent' as const },
                    { label: 'Refunds to review', count: 1, icon: 'ri-arrow-go-back-line', variant: 'urgent' as const },
                  ].map((item) => (
                    <div key={item.label} className="bg-background-100 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <i className={`${item.icon} text-xs text-foreground-500`} aria-hidden="true"></i>
                        <span className="text-[11px] text-foreground-500">{item.label}</span>
                      </div>
                      <span className="text-lg font-bold text-foreground-950 font-heading">{item.count}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-background-200 pt-3">
                  <p className="text-[11px] font-semibold text-foreground-700 mb-2 uppercase tracking-wider">Recent audit trail</p>
                  <div className="space-y-2">
                    {[
                      { event: 'Invoice INV-2094 sent', time: '7 Aug, 14:22', icon: 'ri-send-plane-line' },
                      { event: 'Payment link opened', time: '7 Aug, 15:10', icon: 'ri-eye-line' },
                      { event: 'Payment initiated', time: '7 Aug, 15:11', icon: 'ri-bank-card-line' },
                      { event: 'Payment confirmed', time: '7 Aug, 15:12', icon: 'ri-check-double-line' },
                      { event: 'Receipt issued', time: '7 Aug, 15:12', icon: 'ri-receipt-line' },
                    ].map((entry, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <i className={`${entry.icon} text-foreground-400`} aria-hidden="true"></i>
                          <span className="text-foreground-700">{entry.event}</span>
                        </div>
                        <span className="text-foreground-400 whitespace-nowrap">{entry.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <span className="text-[10px] text-foreground-400 bg-background-100 px-2 py-1 rounded-full inline-flex items-center gap-1">
                    <i className="ri-information-line"></i>
                    Illustrative data only
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-background-50 border border-background-200 rounded-lg">
              <p className="text-xs text-foreground-500 leading-relaxed">
                Provider-confirmed events should be used to reconcile payment status. Duplicate
                events must not create duplicate payment records.
              </p>
            </div>
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground-900 mb-4">Invoice and payment status management</h3>
            <ul className="space-y-3">
              {[
                { icon: 'ri-draft-line', text: 'Draft invoices — being prepared before issue' },
                { icon: 'ri-send-plane-line', text: 'Sent invoices — issued and awaiting payment' },
                { icon: 'ri-bank-card-line', text: 'Part-paid invoices — part of the balance has been received' },
                { icon: 'ri-check-double-line', text: 'Paid invoices — full payment confirmed' },
                { icon: 'ri-alert-line', text: 'Overdue invoices — past the due date without full payment' },
                { icon: 'ri-close-circle-line', text: 'Failed payments — provider reported an unsuccessful attempt' },
                { icon: 'ri-arrow-go-back-line', text: 'Refunds requiring review — authorised refund activity to check' },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 flex items-center justify-center rounded-full bg-secondary-50 text-secondary-600 flex-shrink-0 mt-0.5">
                    <i className={`${item.icon} text-xs`} aria-hidden="true"></i>
                  </div>
                  <span className="text-sm text-foreground-700">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ReportingSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Operational reporting and accounting boundaries
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            GarageFlow provides garage-level operational financial records. It is not accounting
            software and does not provide tax or legal advice.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
            {[
              { icon: 'ri-file-text-line', label: 'Invoice totals' },
              { icon: 'ri-bank-card-line', label: 'Payments received' },
              { icon: 'ri-error-warning-line', label: 'Outstanding balances' },
              { icon: 'ri-percent-line', label: 'VAT breakdown' },
              { icon: 'ri-arrow-go-back-line', label: 'Refund activity' },
              { icon: 'ri-bar-chart-line', label: 'Payment-method breakdown' },
              { icon: 'ri-download-line', label: 'Export-ready records' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 bg-background-100/70 border border-background-200 rounded-lg p-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-md bg-primary-50 text-primary-600 flex-shrink-0">
                  <i className={`${item.icon} text-sm`} aria-hidden="true"></i>
                </div>
                <span className="text-xs font-medium text-foreground-800">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="bg-accent-50 border border-accent-200 rounded-lg p-5">
            <p className="text-sm text-foreground-700 leading-relaxed">
              GarageFlow can help organise financial records, but it does not provide accounting, tax
              or legal advice. VAT configuration depends on the garage&rsquo;s circumstances, and the
              garage and its accountant remain responsible for accurate tax treatment and filings.
              GarageFlow does not claim automatic compliance with every HMRC or accounting requirement.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ControlTraceabilitySection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Built around control and traceability
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-5xl mx-auto">
          {[
            { icon: 'ri-shield-user-line', title: 'Role-based financial access', desc: 'Financial features are available based on each staff member&rsquo;s assigned permissions.' },
            { icon: 'ri-history-line', title: 'Recorded approval history', desc: 'Customer quote decisions are timestamped and stored with the job record.' },
            { icon: 'ri-file-text-line', title: 'Invoice issue history', desc: 'Issued invoices retain their version history for traceability.' },
            { icon: 'ri-list-check-2', title: 'Payment event audit trail', desc: 'Provider-confirmed payment events create a chronological record.' },
            { icon: 'ri-arrow-go-back-line', title: 'Refund authorisation', desc: 'Refunds require appropriate authorisation and are recorded against the invoice.' },
            { icon: 'ri-error-warning-line', title: 'Outstanding balances', desc: 'Unpaid amounts are clearly shown to help the garage follow up.' },
            { icon: 'ri-link', title: 'Provider reconciliation', desc: 'Match reported payment events to invoices for accurate records.' },
            { icon: 'ri-receipt-line', title: 'Customer receipt records', desc: 'Confirmed payments generate receipt records for the customer.' },
          ].map((item, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-lg p-4 hover:border-background-300 transition-colors">
              <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-secondary-50 text-secondary-600 mb-3">
                <i className={`${item.icon} text-base`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1">{item.title}</h3>
              <p className="text-xs text-foreground-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RelatedFeaturesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Explore more GarageFlow features
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {[
            {
              icon: 'ri-dashboard-line',
              title: 'Garage Management',
              desc: 'Connect customer records, workshop activity and financial workflows.',
              href: '/garage-management',
            },
            {
              icon: 'ri-tools-line',
              title: 'Workshop &amp; Job Cards',
              desc: 'Digital job cards, technician assignments, inspections and live progress.',
              href: '/workshop',
            },
            {
              icon: 'ri-user-heart-line',
              title: 'Customer Portal',
              desc: 'Let customers view vehicles, approve quotes and pay invoices securely.',
              href: '/customer-portal',
            },
            {
              icon: 'ri-price-tag-3-line',
              title: 'View Pricing',
              desc: 'See the plans and features available for independent UK garages.',
              href: '/pricing',
            },
          ].map((card, i) => (
            <Link
              key={i}
              to={card.href}
              className="group bg-background-100/70 border border-background-200 rounded-lg p-5 hover:border-background-300 transition-colors"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-accent-50 text-accent-600 mb-3 group-hover:bg-accent-100 transition-colors">
                <i className={`${card.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1">{card.title}</h3>
              <p className="text-sm text-foreground-600 leading-relaxed">{card.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent-600 group-hover:gap-2 transition-all whitespace-nowrap">
                Learn more
                <i className="ri-arrow-right-line" aria-hidden="true"></i>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}