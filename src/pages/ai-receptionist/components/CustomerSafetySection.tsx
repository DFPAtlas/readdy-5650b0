export function ReturningCustomerSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Recognise returning customers
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              When a customer calls from a recognised number, the assistant can use the garage&apos;s existing records to reduce repeated questions.
            </p>

            <div className="mt-6 bg-background-100/70 border border-background-200 rounded-xl p-4">
              <div className="bg-primary-50/60 border border-primary-100 rounded-lg p-3 mb-4">
                <p className="text-xs font-medium text-primary-700 mb-1">Example assistant message</p>
                <p className="text-sm text-foreground-800 italic">
                  &ldquo;Are you calling about your Volkswagen Golf or Ford Transit?&rdquo;
                </p>
              </div>

              <div className="bg-background-50 rounded-lg p-4 border border-background-200 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-bold flex-shrink-0">MG</div>
                  <div>
                    <p className="text-sm font-semibold text-foreground-900">Michael Green</p>
                    <p className="text-xs text-foreground-500">Returning customer &bull; 3 previous visits</p>
                  </div>
                </div>

                <div className="border-t border-background-200 pt-3">
                  <p className="text-xs font-medium text-foreground-400 uppercase tracking-wider mb-2">Known vehicles</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between bg-background-100 rounded-md px-3 py-2">
                      <div className="flex items-center gap-2">
                        <i className="ri-car-line text-foreground-500 text-sm"></i>
                        <span className="text-sm font-medium text-foreground-800">Volkswagen Golf</span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-foreground-600 bg-background-200 px-2 py-0.5 rounded">YK21 MOT</span>
                    </div>
                    <div className="flex items-center justify-between bg-background-100 rounded-md px-3 py-2">
                      <div className="flex items-center gap-2">
                        <i className="ri-car-line text-foreground-500 text-sm"></i>
                        <span className="text-sm font-medium text-foreground-800">Ford Transit</span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-foreground-600 bg-background-200 px-2 py-0.5 rounded">LM67 VAN</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-background-200 pt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground-500">Last visit</span>
                    <span className="font-medium text-foreground-800">Full service — 14 March 2026</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground-500">Previous recommendation</span>
                    <span className="font-medium text-secondary-700">Rear tyres due for replacement soon</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground-500">Upcoming reminder</span>
                    <span className="font-medium text-primary-700">MOT due in 34 days</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-foreground-500 flex items-start gap-1.5 bg-background-100 rounded-lg p-3 border border-background-200">
              <i className="ri-lock-line text-foreground-400 mt-0.5 flex-shrink-0"></i>
              Only information held by the customer&apos;s garage account should be used. Customer data is kept within the garage&apos;s own records.
            </p>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-foreground-900 mb-3 flex items-center gap-2">
                <i className="ri-sparkling-line text-primary-500"></i>
                What the assistant can reference
              </h3>
              <ul className="space-y-2.5">
                {[
                  { label: 'Previous visits and dates', icon: 'ri-history-line' },
                  { label: 'Past repair and service history', icon: 'ri-file-list-3-line' },
                  { label: 'Upcoming MOT and service dates', icon: 'ri-calendar-todo-line' },
                  { label: 'Previous recommendations', icon: 'ri-lightbulb-line' },
                  { label: 'Multiple vehicles under one customer', icon: 'ri-git-branch-line' },
                  { label: 'Preferred contact times', icon: 'ri-time-line' },
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2.5 text-sm text-foreground-700">
                    <div className="w-7 h-7 flex items-center justify-center rounded-md bg-primary-50 flex-shrink-0">
                      <i className={`${item.icon} text-primary-500 text-xs`}></i>
                    </div>
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SafetySection() {
  const safetyTriggers = [
    'Brake failure',
    'Steering loss',
    'Smoke',
    'Fuel smell',
    'Serious fluid leak',
    'Overheating',
    'Vehicle will not stop safely',
    'Warning that the vehicle may be unsafe to drive',
    'Road traffic accident',
    'Customer stranded in a dangerous place',
  ];

  const safetyActions = [
    'Avoid confirming a diagnosis',
    'Explain that the vehicle requires inspection',
    'Recommend stopping in a safe location where appropriate',
    'Suggest recovery where driving may be unsafe',
    'Escalate urgent cases to staff',
    'Record why the call was marked urgent',
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Safety-first call handling
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              The AI is designed to recognise situations where safety may be a concern and escalate those calls appropriately.
            </p>

            <div className="mt-6 bg-background-50 border border-background-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-foreground-900 mb-3 flex items-center gap-2">
                <i className="ri-alert-line text-red-500"></i>
                Safety escalation triggers
              </h3>
              <div className="flex flex-wrap gap-2">
                {safetyTriggers.map((trigger, i) => (
                  <span key={i} className="inline-flex items-center gap-1 text-xs font-medium bg-accent-50 text-accent-700 border border-accent-200 px-2.5 py-1.5 rounded-lg">
                    <i className="ri-error-warning-line text-xs"></i>
                    {trigger}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 bg-background-50 border border-background-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-foreground-900 mb-3">How the AI should respond</h3>
              <ul className="space-y-2">
                {safetyActions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-foreground-700">
                    <i className="ri-shield-check-line text-accent-500 mt-0.5 flex-shrink-0"></i>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-accent-50 border border-accent-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-accent-100">
                  <i className="ri-alert-fill text-accent-600 text-lg"></i>
                </div>
                <h3 className="text-sm font-semibold text-accent-800">Safety-first response example</h3>
              </div>

              <div className="bg-background-50 rounded-lg p-3 border border-accent-100">
                <p className="text-xs font-medium text-foreground-400 uppercase tracking-wider mb-1">Approved response wording</p>
                <p className="text-sm text-foreground-800 leading-relaxed">
                  &ldquo;Based on what you have described, the vehicle may not be safe to drive. Please stop in a safe place and contact recovery or the garage.&rdquo;
                </p>
              </div>

              <div className="mt-4 space-y-2">
                {[
                  { label: 'Brake failure reported', status: 'Escalated to manager', icon: 'ri-phone-line' },
                  { label: 'Fuel smell in cabin', status: 'Advised to stop driving', icon: 'ri-alert-line' },
                  { label: 'Customer stranded on motorway', status: 'Recovery advised', icon: 'ri-roadster-line' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between bg-background-50 rounded-lg px-3 py-2.5 border border-accent-100">
                    <div className="flex items-center gap-2">
                      <i className={`${item.icon} text-accent-500 text-sm`}></i>
                      <span className="text-sm font-medium text-foreground-800">{item.label}</span>
                    </div>
                    <span className="text-xs font-medium text-accent-600 bg-accent-50 px-2 py-0.5 rounded-full">{item.status}</span>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs text-accent-700">
                Detailed roadside repair instructions are not provided by the AI. The assistant focuses on safe escalation and clear guidance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}