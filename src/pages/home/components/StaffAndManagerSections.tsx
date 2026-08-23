import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

export function StaffMobileSection() {
  const staffFeatures = [
    { icon: 'ri-list-check-2', text: "Today's assigned jobs" },
    { icon: 'ri-time-line', text: 'Clock in and out' },
    { icon: 'ri-play-circle-line', text: 'Start and pause work' },
    { icon: 'ri-sticky-note-line', text: 'Add notes' },
    { icon: 'ri-mic-line', text: 'Record voice notes' },
    { icon: 'ri-camera-line', text: 'Upload photos' },
    { icon: 'ri-qr-scan-line', text: 'Scan arriving parts' },
    { icon: 'ri-error-warning-line', text: 'Report extra work' },
    { icon: 'ri-check-double-line', text: 'Mark a job complete' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none order-2 lg:order-1">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Simple mobile tools for workshop staff
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              Technicians can see today&apos;s jobs, update progress and record work without dealing with unnecessary administration.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5">
              {staffFeatures.map((f, i) => (
                <div key={i} className="flex items-center gap-2.5 text-sm text-foreground-700">
                  <div className="w-7 h-7 flex items-center justify-center rounded-md bg-accent-50 text-accent-600 flex-shrink-0">
                    <i className={`${f.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 w-full max-w-[320px] order-1 lg:order-2">
            <div className="bg-foreground-900 rounded-2xl p-3 mx-auto shadow-sm">
              <div className="bg-background-50 rounded-xl overflow-hidden">
                <div className="bg-primary-500 px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-background-50">Today&apos;s Jobs — Dave</p>
                    <p className="text-[10px] text-primary-100 mt-0.5">Clocked in · 08:32</p>
                  </div>
                  <StatusBadge label="Active" variant="positive" size="sm" />
                </div>

                <div className="p-3 space-y-3">
                  <div className="bg-background-100 rounded-lg p-3 border border-background-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-sm font-bold text-foreground-900">LM67 VAN</span>
                      <StatusBadge label="Repairing" size="sm" />
                    </div>
                    <p className="text-sm font-medium text-foreground-800">Ford Transit</p>
                    <p className="text-xs text-foreground-500 mt-0.5">Rear brake replacement</p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-foreground-500">
                      <span className="flex items-center gap-1">
                        <i className="ri-map-pin-line"></i> Bay 3
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="ri-timer-line"></i> Est. 2 hours
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="ri-truck-line text-accent-500"></i> Parts arrived
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button type="button" className="px-3 py-2 bg-primary-500 hover:bg-primary-600 text-background-50 rounded-md text-xs font-medium transition-colors whitespace-nowrap">
                        Start job
                      </button>
                      <button type="button" className="px-3 py-2 bg-background-50 hover:bg-background-100 text-foreground-700 rounded-md text-xs font-medium border border-background-200 transition-colors whitespace-nowrap">
                        Add note
                      </button>
                      <button type="button" className="px-3 py-2 bg-background-50 hover:bg-background-100 text-foreground-700 rounded-md text-xs font-medium border border-background-200 transition-colors whitespace-nowrap">
                        Upload photo
                      </button>
                      <button type="button" className="px-3 py-2 bg-background-50 hover:bg-background-100 text-foreground-700 rounded-md text-xs font-medium border border-background-200 transition-colors whitespace-nowrap">
                        Record note
                      </button>
                      <button type="button" className="px-3 py-2 bg-background-50 hover:bg-background-100 text-foreground-700 rounded-md text-xs font-medium border border-background-200 transition-colors whitespace-nowrap">
                        Scan part
                      </button>
                      <button type="button" className="px-3 py-2 bg-background-50 hover:bg-background-100 text-foreground-700 rounded-md text-xs font-medium border border-background-200 transition-colors whitespace-nowrap">
                        Report extra
                      </button>
                      <button type="button" className="px-3 py-2 bg-accent-500 hover:bg-accent-600 text-background-50 rounded-md text-xs font-medium transition-colors whitespace-nowrap w-full">
                        <i className="ri-check-double-line mr-1"></i> Complete job
                      </button>
                    </div>
                  </div>

                  <div className="bg-background-100 rounded-lg p-3 border border-background-200 opacity-60">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-sm font-bold text-foreground-900">CD73 ABC</span>
                      <StatusBadge label="Diagnosing" size="sm" />
                    </div>
                    <p className="text-sm font-medium text-foreground-800">BMW 3 Series</p>
                    <p className="text-xs text-foreground-500 mt-0.5">Engine warning light</p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-foreground-500">
                      <span className="flex items-center gap-1"><i className="ri-map-pin-line"></i> Bay 1</span>
                    </div>
                  </div>

                  <div className="bg-background-100 rounded-lg p-3 border border-background-200 opacity-40">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-sm font-bold text-foreground-900">GH14 JKL</span>
                      <StatusBadge label="Arrived" size="sm" />
                    </div>
                    <p className="text-sm font-medium text-foreground-800">Toyota Auris</p>
                    <p className="text-xs text-foreground-500 mt-0.5">Full service</p>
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

export function ManagerControlSection() {
  const managerCards = [
    { value: '8', label: 'Booked today', icon: 'ri-car-line', color: 'primary' },
    { value: '7', label: 'Active jobs', icon: 'ri-tools-line', color: 'primary' },
    { value: '2', label: 'Late jobs', icon: 'ri-timer-line', color: 'urgent' },
    { value: '3', label: 'Awaiting approval', icon: 'ri-file-text-line', color: 'warning' },
    { value: '2', label: 'Parts delayed', icon: 'ri-truck-line', color: 'warning' },
    { value: '4', label: 'Ready for collection', icon: 'ri-check-double-line', color: 'accent' },
    { value: '£1,240', label: 'Outstanding payments', icon: 'ri-bank-card-line', color: 'warning' },
    { value: '£1,860', label: 'Sales today', icon: 'ri-funds-line', color: 'accent' },
  ];

  const alerts = [
    { text: 'Customer callback required — Sarah Taylor re: brake quote', urgent: true },
    { text: 'Brake parts delayed — EF92 DEF Corsa', urgent: true },
    { text: 'Technician absence reported — cover for Bay 2 this afternoon', urgent: false },
    { text: 'Two vehicles ready for collection — LM67 VAN and DE45 FGH', urgent: false },
    { text: 'Quote waiting for manager approval — MN23 PQR Audi A3', urgent: false },
  ];

  const quickActions = [
    { icon: 'ri-add-circle-line', label: 'Add booking' },
    { icon: 'ri-user-add-line', label: 'Assign job' },
    { icon: 'ri-phone-line', label: 'Call customer' },
    { icon: 'ri-check-double-line', label: 'Approve parts order' },
    { icon: 'ri-bank-card-line', label: 'Take payment' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Run the garage from one master view
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            The owner or manager can see what needs attention across the workshop, staff, customers, parts and payments.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3 mb-6">
          {managerCards.map((card, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-lg p-4 text-center">
              <p className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading">{card.value}</p>
              <p className="text-xs text-foreground-500 mt-1">{card.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-5">
          <div className="flex-1 bg-background-50 border border-background-200 rounded-lg p-4">
            <h4 className="text-xs font-semibold text-foreground-700 uppercase tracking-wider mb-3">Needs Attention</h4>
            <div className="space-y-2">
              {alerts.map((alert, i) => (
                <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-md border border-background-100 hover:border-background-200 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${alert.urgent ? 'bg-accent-500' : 'bg-secondary-400'}`} />
                  <span className="text-sm text-foreground-700">{alert.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:w-56 bg-background-50 border border-background-200 rounded-lg p-4 flex flex-col gap-2">
            <h4 className="text-xs font-semibold text-foreground-700 uppercase tracking-wider mb-1">Quick Actions</h4>
            {quickActions.map((action, i) => (
              <button
                key={i}
                type="button"
                className="flex items-center gap-2.5 w-full px-3 py-2.5 bg-background-100 hover:bg-background-200 border border-background-200 rounded-md text-sm font-medium text-foreground-700 transition-colors whitespace-nowrap"
              >
                <i className={`${action.icon} text-base`}></i>
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}