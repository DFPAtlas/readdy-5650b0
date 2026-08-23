import StatusBadge from '@/components/feature/StatusBadge';

export function DepositsAndBalancesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Deposits, part-payments and outstanding balances
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            GarageFlow supports real workshop payment situations — from booking deposits to
            multiple payments against one invoice and tracking what is still owed.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 max-w-5xl mx-auto">
          <div className="flex-1">
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: 'ri-calendar-check-line', label: 'Booking deposits' },
                { icon: 'ri-settings-3-line', label: 'Parts deposits' },
                { icon: 'ri-bank-card-line', label: 'Part-payments' },
                { icon: 'ri-stack-line', label: 'Multiple payments per invoice' },
                { icon: 'ri-cash-line', label: 'Offline payment recording' },
                { icon: 'ri-error-warning-line', label: 'Outstanding balances' },
                { icon: 'ri-arrow-go-back-line', label: 'Authorised refunds' },
                { icon: 'ri-file-copy-line', label: 'Credit notes' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 bg-background-50 border border-background-200 rounded-lg p-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-md bg-secondary-50 text-secondary-600 flex-shrink-0">
                    <i className={`${item.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <span className="text-xs font-medium text-foreground-800">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-background-50 font-heading">Payment timeline — INV-1162</span>
                <StatusBadge label="Part-paid" variant="warning" size="sm" />
              </div>

              <div className="p-4">
                <div className="relative pl-6 border-l-2 border-background-200 space-y-5">
                  {[
                    { label: 'Invoice issued', amount: '£720.00', date: '1 Aug', icon: 'ri-file-text-line', variant: 'neutral' as const },
                    { label: 'Deposit received', amount: '£120.00', date: '1 Aug', icon: 'ri-bank-card-line', variant: 'positive' as const },
                    { label: 'Card payment received', amount: '£400.00', date: '5 Aug', icon: 'ri-bank-card-line', variant: 'positive' as const },
                    { label: 'Remaining balance', amount: '£200.00', date: 'Due 15 Aug', icon: 'ri-hourglass-line', variant: 'warning' as const },
                  ].map((entry, i) => (
                    <div key={i} className="relative">
                      <div className={`absolute -left-[25px] w-3 h-3 rounded-full border-2 border-background-200 ${entry.variant === 'positive' ? 'bg-accent-500 border-accent-500' : entry.variant === 'warning' ? 'bg-secondary-500 border-secondary-500' : 'bg-background-200'}`} />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <i className={`${entry.icon} text-xs text-foreground-500`} aria-hidden="true"></i>
                          <span className="text-xs font-medium text-foreground-800">{entry.label}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-foreground-950">{entry.amount}</span>
                          <p className="text-[10px] text-foreground-500">{entry.date}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 text-center">
                  <span className="text-[10px] text-foreground-400 bg-background-100 px-2 py-1 rounded-full inline-flex items-center gap-1">
                    <i className="ri-information-line"></i>
                    Illustrative payment timeline
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-background-50 border border-background-200 rounded-lg">
              <p className="text-xs text-foreground-500 leading-relaxed">
                Payment statuses such as pending, confirmed, failed, refunded or manually recorded
                are clearly distinguished. A pending payment is never displayed as completed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PaymentSetupSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 max-w-5xl mx-auto">
          <div className="flex-1">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Your garage remains the merchant
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              The garage supplies the repair service and receives customer payments. GarageFlow
              provides the workflow software and connects with the configured payment provider.
            </p>
            <p className="mt-3 text-sm text-foreground-500 leading-relaxed">
              To accept online card payments, the garage must complete payment-provider onboarding
              and verification. This includes identity checks, payout account setup and provider
              approval. GarageFlow is not a bank, lender, accountant or payment processor.
            </p>
          </div>

          <div className="flex-1">
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-foreground-900 mb-4">Payment-provider setup steps</h3>
              <div className="space-y-3">
                {[
                  { step: 1, label: 'Business identity checks', desc: 'Provider verifies the garage business details.' },
                  { step: 2, label: 'Payout account setup', desc: 'Bank account where customer payments are settled.' },
                  { step: 3, label: 'Provider approval', desc: 'Provider confirms the garage account is ready.' },
                  { step: 4, label: 'Connection status', desc: 'GarageFlow shows whether the connection is active.' },
                  { step: 5, label: 'Test payment', desc: 'Verify the payment flow works before going live.' },
                  { step: 6, label: 'Live payment readiness', desc: 'Start accepting customer card payments.' },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-primary-50 text-primary-600 flex-shrink-0 text-xs font-bold">
                      {item.step}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground-800">{item.label}</p>
                      <p className="text-[11px] text-foreground-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}