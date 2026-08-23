import { useState } from 'react';
import StatusBadge from '@/components/feature/StatusBadge';

const quoteStatuses = [
  { status: 'Draft', variant: 'neutral' as const, desc: 'Being prepared by the garage' },
  { status: 'Sent', variant: 'info' as const, desc: 'Shared with the customer' },
  { status: 'Viewed', variant: 'info' as const, desc: 'Opened by the customer' },
  { status: 'Approved', variant: 'positive' as const, desc: 'Customer has accepted the quote' },
  { status: 'Declined', variant: 'urgent' as const, desc: 'Customer has declined the work' },
  { status: 'Expired', variant: 'neutral' as const, desc: 'Quote validity period has passed' },
];

export function QuoteApprovalSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Quotes and customer approvals
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Create clear itemised quotes, send them securely to customers and record their
            decision with a timestamp that stays connected to the job.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 max-w-5xl mx-auto">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground-900 mb-4">What goes into a quote</h3>
            <ul className="space-y-3">
              {[
                'Labour lines with configured rates',
                'Parts with quantities and unit prices',
                'Notes and advisories for the customer',
                'VAT treatment based on garage configuration',
                'Optional discounts applied at line or total level',
                'Quote expiry date',
                'Customer approval status with timestamp',
                'Audit history of quote activity',
                'Revision handling when scope changes',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 flex items-center justify-center rounded-full bg-accent-50 text-accent-600 flex-shrink-0 mt-0.5">
                    <i className="ri-check-line text-xs" aria-hidden="true"></i>
                  </div>
                  <span className="text-sm text-foreground-700">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 p-4 bg-background-100 rounded-lg border border-background-200">
              <p className="text-xs text-foreground-500 leading-relaxed">
                Material changes to the scope of work should create a revised quote or recorded
                variation rather than silently changing something the customer already approved.
              </p>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <i className="ri-file-list-3-line text-accent-400" aria-hidden="true"></i>
                  <span className="text-xs font-semibold text-background-50 font-heading">Quote QT-0341</span>
                </div>
                <span className="text-xs text-background-400">Sent 5 Aug 2026</span>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-background-200">
                  <div>
                    <p className="text-xs font-semibold text-foreground-900">Sarah Jennings</p>
                    <p className="text-[11px] text-foreground-500">AE67 JKY — Ford Focus</p>
                  </div>
                  <StatusBadge label="Sent" variant="info" size="sm" />
                </div>

                <div className="space-y-2 mb-3 pb-3 border-b border-background-200">
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground-600">Front brake pads &amp; discs (parts)</span>
                    <span className="font-medium text-foreground-900">£190.00</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground-600">Brake replacement labour (2.0 hrs)</span>
                    <span className="font-medium text-foreground-900">£72.00</span>
                  </div>
                  <div className="flex justify-between text-xs text-foreground-500">
                    <span>Subtotal</span>
                    <span>£262.00</span>
                  </div>
                  <div className="flex justify-between text-xs text-foreground-500">
                    <span>VAT (20%)</span>
                    <span>£52.40</span>
                  </div>
                </div>

                <div className="flex justify-between mb-4">
                  <span className="text-sm font-bold text-foreground-950">Total</span>
                  <span className="text-sm font-bold text-foreground-950">£314.40</span>
                </div>

                <div className="space-y-2 mb-3">
                  {quoteStatuses.map((s) => (
                    <div key={s.status} className="flex items-center justify-between">
                      <StatusBadge label={s.status} variant={s.variant} size="sm" />
                      <span className="text-[11px] text-foreground-500">{s.desc}</span>
                    </div>
                  ))}
                </div>

                <div className="text-center">
                  <span className="text-[10px] text-foreground-400 bg-background-100 px-2 py-1 rounded-full inline-flex items-center gap-1">
                    <i className="ri-information-line"></i>
                    Illustrative preview
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function JobToInvoiceSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            From completed job to accurate invoice
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            When workshop work is complete, the approved labour, fitted parts and additional work
            flow directly into the invoice — reducing double entry and helping staff issue the
            right amount.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 max-w-4xl mx-auto">
          {[
            {
              icon: 'ri-timer-line',
              title: 'Import completed labour',
              desc: 'Approved labour entries with recorded time and configured rates appear on the invoice.',
            },
            {
              icon: 'ri-settings-3-line',
              title: 'Import fitted parts',
              desc: 'Parts allocated and recorded against the job are included with their sale prices.',
            },
            {
              icon: 'ri-add-circle-line',
              title: 'Review additional work',
              desc: 'Garage staff review and include any additional approved work completed during the job.',
            },
            {
              icon: 'ri-percent-line',
              title: 'Apply configured VAT',
              desc: 'VAT is applied based on the garage configuration. The garage remains responsible for correct treatment.',
            },
            {
              icon: 'ri-chat-3-line',
              title: 'Add customer-facing notes',
              desc: 'Include clear notes on the invoice so the customer understands what work was done.',
            },
            {
              icon: 'ri-check-double-line',
              title: 'Confirm totals before issue',
              desc: 'Review the complete invoice before sending it to the customer.',
            },
          ].map((card, i) => (
            <div
              key={i}
              className="bg-background-50 border border-background-200 rounded-lg p-5 flex gap-4 hover:border-background-300 transition-colors"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 flex-shrink-0">
                <i className={`${card.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-1">{card.title}</h3>
                <p className="text-sm text-foreground-600 leading-relaxed">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 max-w-3xl mx-auto">
          <div className="bg-accent-50 border border-accent-200 rounded-lg p-4">
            <p className="text-xs text-foreground-600 leading-relaxed">
              Issued invoices should retain their history. Corrections should use an appropriate
              credit note or replacement workflow rather than destructively rewriting the original
              financial record.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SecurePaymentsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 max-w-5xl mx-auto">
          <div className="flex-1">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Make it straightforward for customers to pay
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              Send a secure payment link that takes the customer to a hosted payment page showing
              the invoice reference, amount and garage details. Staff do not need to handle raw
              card information.
            </p>

            <ul className="mt-6 space-y-3">
              {[
                'Secure hosted payment experience',
                'Mobile-friendly payment page',
                'Clear invoice reference and amount',
                'Payment confirmation for the customer',
                'Status updates reflected in GarageFlow',
                'Staff never handle raw card details',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 flex items-center justify-center rounded-full bg-primary-50 text-primary-600 flex-shrink-0 mt-0.5">
                    <i className="ri-shield-check-line text-xs" aria-hidden="true"></i>
                  </div>
                  <span className="text-sm text-foreground-700">{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 p-4 bg-background-100 rounded-lg border border-background-200">
              <p className="text-xs text-foreground-500 leading-relaxed">
                Card payment details are handled by the configured payment provider. GarageFlow
                must not store raw card numbers or security codes. Do not assume every payment is
                immediate, guaranteed or irreversible — payment status depends on provider
                confirmation.
              </p>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden max-w-sm mx-auto">
              <div className="bg-foreground-900 px-5 py-3.5 flex items-center gap-2">
                <i className="ri-bank-card-line text-accent-400" aria-hidden="true"></i>
                <span className="text-xs font-semibold text-background-50 font-heading">Secure Payment</span>
              </div>

              <div className="p-5 text-center">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-accent-50 text-accent-600 mx-auto mb-4">
                  <i className="ri-bank-card-line text-xl" aria-hidden="true"></i>
                </div>

                <p className="text-sm font-semibold text-foreground-900 mb-1">Williams Automotive</p>
                <p className="text-xs text-foreground-500 mb-4">Invoice INV-2094</p>

                <div className="bg-background-100 rounded-lg p-4 mb-4">
                  <p className="text-xs text-foreground-500 mb-1">Vehicle</p>
                  <p className="text-sm font-medium text-foreground-900 mb-3">AE67 JKY — Ford Focus</p>
                  <div className="border-t border-background-200 pt-3">
                    <p className="text-xs text-foreground-500 mb-1">Amount due</p>
                    <p className="text-2xl font-bold text-foreground-950 font-heading">£240.00</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-background-50 text-sm font-semibold rounded-lg cursor-pointer hover:bg-primary-600 transition-colors whitespace-nowrap">
                  <i className="ri-lock-line" aria-hidden="true"></i>
                  Pay £240.00 securely
                </span>

                <p className="mt-4 text-[11px] text-foreground-400">
                  Payment processed securely by the garage&rsquo;s configured payment provider.
                </p>

                <div className="mt-4 text-center">
                  <span className="text-[10px] text-foreground-400 bg-background-100 px-2 py-1 rounded-full inline-flex items-center gap-1">
                    <i className="ri-information-line"></i>
                    Product preview — not a live payment form
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}