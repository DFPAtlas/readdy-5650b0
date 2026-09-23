import Button from '@/components/base/Button';

export function CallWorkflowSection() {
  const steps = [
    { num: 1, title: 'Customer calls', desc: 'The customer rings the garage&apos;s connected number.', icon: 'ri-phone-line' },
    { num: 2, title: 'AI introduces itself', desc: 'The assistant clearly explains that it is an AI working for the garage.', icon: 'ri-robot-2-line' },
    { num: 3, title: 'Customer details collected', desc: 'It asks for the customer&apos;s name, telephone number and vehicle registration.', icon: 'ri-profile-line' },
    { num: 4, title: 'Vehicle problem discussed', desc: 'It asks simple follow-up questions about the reported issue.', icon: 'ri-chat-3-line' },
    { num: 5, title: 'Call summary created', desc: 'The answers are turned into a short summary for garage staff.', icon: 'ri-file-list-3-line' },
    { num: 6, title: 'Transfer or callback', desc: 'The customer can be connected to staff or added to a callback list.', icon: 'ri-user-shared-line' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            How an AI-handled call works
          </h2>
        </div>

        <div className="relative">
          <div className="hidden lg:block absolute top-10 left-[calc(8.33%+20px)] right-[calc(8.33%+20px)] h-0.5 bg-background-200" aria-hidden="true" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6 md:gap-4">
            {steps.map((step) => (
              <div key={step.num} className="relative flex flex-col items-center text-center">
                <div className="relative z-10 w-12 h-12 flex items-center justify-center rounded-full bg-primary-500 text-background-50 font-bold text-lg font-heading mb-4">
                  {step.num}
                </div>
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 mb-2">
                  <i className={`${step.icon} text-primary-600 text-lg`}></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-1">{step.title}</h3>
                <p className="text-xs text-foreground-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden lg:flex items-center justify-center gap-2 mt-8">
          {steps.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-primary-500' : 'bg-background-300'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CallInterfaceSection() {
  const callerInfo = [
    { label: 'Customer', value: 'Sarah Taylor', icon: 'ri-user-line' },
    { label: 'Telephone', value: '07700 900123', icon: 'ri-phone-line' },
    { label: 'Vehicle', value: '2018 Ford Focus', icon: 'ri-car-line' },
    { label: 'Registration', value: 'AB18 XYZ', icon: 'ri-keyboard-box-line' },
    { label: 'Mileage', value: '64,200 miles', icon: 'ri-speed-line' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            See the important details before taking the call
          </h2>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <div className="flex-1 max-w-2xl lg:max-w-none">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-secondary-500" />
                  <span className="text-xs font-medium text-foreground-950">Call summary ready</span>
                </div>
                <span className="text-xs text-foreground-500">02:14</span>
              </div>

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  {callerInfo.map((info, i) => (
                    <div key={i} className={`bg-background-100 rounded-lg p-2.5 ${i === 0 ? 'col-span-2' : ''}`}>
                      <p className="text-[10px] font-medium text-foreground-400 uppercase tracking-wider mb-0.5">{info.label}</p>
                      <p className="text-sm font-semibold text-foreground-900 flex items-center gap-1.5">
                        <i className={`${info.icon} text-foreground-400 text-xs`}></i>
                        {info.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="bg-accent-50/60 border border-accent-200 rounded-lg p-3">
                  <p className="text-xs font-medium text-accent-700 mb-1">Reason for call</p>
                  <p className="text-sm text-foreground-800">Grinding noise from front of vehicle when braking</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-medium bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full">
                    <i className="ri-search-eye-line text-xs"></i>
                    Possible category: Brake inspection
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium bg-accent-50 text-accent-700 px-2.5 py-1 rounded-full">
                    <i className="ri-alert-line text-xs"></i>
                    Urgency: Priority inspection recommended
                  </span>
                </div>

                <div className="bg-background-100 rounded-lg p-3">
                  <p className="text-xs text-foreground-500 mb-1">Booking request</p>
                  <p className="text-sm font-semibold text-foreground-800">Tuesday morning</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-medium bg-secondary-100 text-secondary-700 px-2.5 py-1 rounded-full">
                    <i className="ri-time-line text-xs"></i>
                    Waiting for garage response
                  </span>
                </div>

                <div className="space-y-2 pt-1">
                  <button type="button" className="w-full flex items-center gap-2 px-4 py-2.5 bg-primary-500 hover:bg-primary-600 text-background-50 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer">
                    <i className="ri-phone-line"></i>
                    Press 1 to connect
                  </button>
                  <button type="button" className="w-full flex items-center gap-2 px-4 py-2.5 bg-background-100 hover:bg-background-200 text-foreground-700 rounded-lg text-sm font-medium transition-colors border border-background-200 whitespace-nowrap cursor-pointer">
                    <i className="ri-loop-left-line"></i>
                    Create callback
                  </button>
                  <button type="button" className="w-full flex items-center gap-2 px-4 py-2.5 bg-background-100 hover:bg-background-200 text-foreground-700 rounded-lg text-sm font-medium transition-colors border border-background-200 whitespace-nowrap cursor-pointer">
                    <i className="ri-send-plane-line"></i>
                    Send booking link
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" className="flex items-center justify-center gap-1.5 px-3 py-2 bg-background-100 hover:bg-background-200 text-foreground-600 rounded-lg text-xs font-medium transition-colors border border-background-200 whitespace-nowrap cursor-pointer">
                      <i className="ri-user-add-line"></i>
                      Send to service adviser
                    </button>
                    <button type="button" className="flex items-center justify-center gap-1.5 px-3 py-2 bg-background-100 hover:bg-background-200 text-foreground-600 rounded-lg text-xs font-medium transition-colors border border-background-200 whitespace-nowrap cursor-pointer">
                      <i className="ri-message-2-line"></i>
                      Save message
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-xl lg:max-w-none space-y-5">
            <div className="bg-primary-50/60 border border-primary-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-primary-800 mb-2 flex items-center gap-1.5">
                <i className="ri-magic-line"></i>
                AI-generated internal summary
              </h3>
              <p className="text-sm text-foreground-800 leading-relaxed">
                Customer reports a grinding noise from the front passenger side during braking. No warning lights reported. Vehicle is still being driven. Garage inspection required.
              </p>
            </div>

            <div className="bg-background-50 border border-background-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-foreground-900 mb-3">What the AI asked</h3>
              <div className="space-y-2.5">
                {[
                  { q: 'When did the noise start?', a: 'About three days ago. It has been getting worse.' },
                  { q: 'Does it happen at all speeds?', a: 'Mostly at lower speeds and when slowing down.' },
                  { q: 'Are any dashboard warning lights on?', a: 'No warning lights showing.' },
                  { q: 'Would you prefer a morning or afternoon booking?', a: 'Tuesday morning would be best.' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <i className="ri-question-answer-line text-primary-400 text-xs mt-0.5 flex-shrink-0"></i>
                    <div>
                      <p className="text-xs font-medium text-foreground-700">{item.q}</p>
                      <p className="text-xs text-foreground-500 mt-0.5">&ldquo;{item.a}&rdquo;</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-foreground-500 flex items-start gap-1.5 bg-secondary-50/60 border border-secondary-200 rounded-lg p-3">
              <i className="ri-information-line text-secondary-500 mt-0.5 flex-shrink-0"></i>
              <span>
                <span className="font-semibold text-secondary-700">Initial call summary</span> — not a confirmed diagnosis. A qualified garage must inspect the vehicle before any repair work is carried out.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}