import StatusBadge from '@/components/feature/StatusBadge';

export function StaffTransferSection() {
  const transferOptions = [
    { key: '1', label: 'Connect to customer', desc: 'Speak to the caller immediately', icon: 'ri-phone-line' },
    { key: '2', label: 'Create callback task', desc: 'Add to the callback list for later', icon: 'ri-loop-left-line' },
    { key: '3', label: 'Send booking link', desc: 'Let the customer choose a time', icon: 'ri-send-plane-line' },
    { key: '4', label: 'Transfer to another staff member', desc: 'Pass to the right person', icon: 'ri-user-shared-line' },
  ];

  const noAnswerActions = [
    'Save the call summary',
    'Record voicemail',
    'Add customer to callback list',
    'Send manager notification',
    'Confirm to the customer that the garage will respond',
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Pass the customer to the right person
          </h2>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <div className="bg-background-200 rounded-xl p-5 text-foreground-950">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-accent-500">
                  <i className="ri-phone-line text-background-50 text-sm"></i>
                </div>
                <p className="text-sm font-medium">Garage staff phone notification</p>
              </div>
              <p className="text-sm leading-relaxed text-foreground-400">
                &ldquo;You have a customer calling about a <span className="text-foreground-950 font-medium">Ford Focus, registration AB18 XYZ</span>. They report a grinding noise when braking.
                Press 1 to speak to the customer, or press 2 to create a callback.&rdquo;
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {transferOptions.map((opt) => (
                  <div key={opt.key} className="bg-background-300 rounded-lg p-2.5 flex items-start gap-2">
                    <span className="w-6 h-6 flex items-center justify-center rounded bg-accent-500 text-background-50 text-xs font-bold flex-shrink-0">{opt.key}</span>
                    <div>
                      <p className="text-xs font-semibold text-foreground-950">{opt.label}</p>
                      <p className="text-[11px] text-foreground-500 mt-0.5">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-xl lg:max-w-none">
            <div className="bg-background-50 border border-background-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-secondary-100">
                  <i className="ri-time-line text-secondary-600 text-lg"></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900">If no one answers</h3>
              </div>
              <ul className="space-y-2.5">
                {noAnswerActions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-foreground-700">
                    <i className="ri-checkbox-circle-line text-accent-500 mt-0.5 flex-shrink-0"></i>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-foreground-500 bg-background-100 rounded-lg p-3">
                The system keeps working even when every staff member is busy. Customers receive a clear response and the garage does not lose the enquiry.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BookingCallbackSection() {
  const bookingItems = [
    { label: 'New customer record', icon: 'ri-user-add-line' },
    { label: 'Vehicle record', icon: 'ri-car-line' },
    { label: 'Booking request', icon: 'ri-calendar-event-line' },
    { label: 'Callback task', icon: 'ri-phone-find-line' },
    { label: 'Fault summary', icon: 'ri-file-text-line' },
    { label: 'Customer message', icon: 'ri-message-2-line' },
    { label: 'Staff notification', icon: 'ri-notification-3-line' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 w-full max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Turn calls into organised booking requests
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              Every call can create structured records that your team can see, manage and confirm — without writing anything down.
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {bookingItems.map((item, i) => (
                <div key={i} className={`flex items-center gap-2 p-2.5 rounded-lg text-xs font-medium ${
                  i < 2 ? 'bg-primary-50 text-primary-700 border border-primary-100' : 'bg-background-50 text-foreground-600 border border-background-200'
                }`}>
                  <i className={`${item.icon} text-sm`}></i>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <p className="mt-5 text-sm text-foreground-600 flex items-start gap-1.5 bg-background-100 rounded-lg p-3 border border-background-200">
              <i className="ri-information-line text-foreground-400 mt-0.5 flex-shrink-0"></i>
              Garage staff remain in control of confirming bookings. The AI creates the request — the team decides.
            </p>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-primary-500 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-background-50">Booking request</span>
                <StatusBadge label="Awaiting confirmation" variant="warning" size="sm" />
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-bold flex-shrink-0">ST</div>
                  <div>
                    <p className="text-sm font-semibold text-foreground-900">Sarah Taylor</p>
                    <p className="text-xs text-foreground-500">07700 900123</p>
                  </div>
                </div>

                <div className="bg-background-100 rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-foreground-500">Vehicle</span>
                    <span className="font-mono text-sm font-semibold text-foreground-800 bg-background-200 px-2 py-0.5 rounded">AB18 XYZ</span>
                  </div>
                  <p className="text-sm text-foreground-700">Ford Focus</p>
                  <div className="flex items-center justify-between pt-1 border-t border-background-200">
                    <span className="text-xs text-foreground-500">Requested</span>
                    <span className="text-sm font-medium text-foreground-800">Tuesday, 9:00–12:00</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-foreground-500">Job type</span>
                    <span className="text-sm font-medium text-foreground-800">Brake inspection</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <button type="button" className="w-full flex items-center gap-2 px-4 py-2.5 bg-primary-500 hover:bg-primary-600 text-background-50 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer">
                    <i className="ri-check-line"></i>
                    Confirm booking
                  </button>
                  <button type="button" className="w-full flex items-center gap-2 px-4 py-2.5 bg-background-100 hover:bg-background-200 text-foreground-700 rounded-lg text-sm font-medium transition-colors border border-background-200 whitespace-nowrap cursor-pointer">
                    <i className="ri-calendar-event-line"></i>
                    Suggest another time
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" className="flex items-center justify-center gap-1.5 px-3 py-2 bg-background-100 hover:bg-background-200 text-foreground-600 rounded-lg text-xs font-medium transition-colors border border-background-200 whitespace-nowrap cursor-pointer">
                      <i className="ri-phone-line"></i>
                      Call customer
                    </button>
                    <button type="button" className="flex items-center justify-center gap-1.5 px-3 py-2 bg-background-100 hover:bg-background-200 text-foreground-600 rounded-lg text-xs font-medium transition-colors border border-background-200 whitespace-nowrap cursor-pointer">
                      <i className="ri-message-2-line"></i>
                      Send message
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}