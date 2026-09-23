import StatusBadge from '@/components/feature/StatusBadge';

const todayJobs = [
  { reg: 'AB20 CDE', fault: 'Brake noise — front', work: 'Inspect and replace front pads/discs', time: '1.5h est.' },
  { reg: 'PR17 RST', fault: 'Airbag warning light on', work: 'Diagnose SRS system and clear fault', time: '1.0h est.' },
  { reg: 'LM70 GHB', fault: 'Engine management light', work: 'Read fault codes and diagnose', time: '1.5h est.' },
];

const inspectionGroups = [
  {
    group: 'Tyres',
    items: [
      { name: 'Tyre tread depth front left', finding: 'Satisfactory', notes: '5.2mm' },
      { name: 'Tyre tread depth front right', finding: 'Satisfactory', notes: '5.0mm' },
      { name: 'Tyre tread depth rear left', finding: 'Monitor', notes: '3.1mm — advise replacement within 2,000 miles' },
      { name: 'Tyre tread depth rear right', finding: 'Satisfactory', notes: '4.8mm' },
      { name: 'Tyre condition — all', finding: 'Satisfactory', notes: 'No cuts, bulges or uneven wear' },
    ],
  },
  {
    group: 'Brakes',
    items: [
      { name: 'Front brake pad thickness', finding: 'Attention required', notes: '3mm left — below service limit' },
      { name: 'Front brake disc thickness', finding: 'Attention required', notes: '22.1mm — min spec 23.0mm' },
      { name: 'Rear brake pad thickness', finding: 'Satisfactory', notes: '7mm' },
      { name: 'Rear brake disc thickness', finding: 'Satisfactory', notes: '10.5mm — min spec 8.4mm' },
      { name: 'Brake fluid condition', finding: 'Satisfactory', notes: 'Boiling point 230°C' },
    ],
  },
  {
    group: 'Steering & Suspension',
    items: [
      { name: 'Steering rack gaiters', finding: 'Satisfactory', notes: 'No splits or leaks' },
      { name: 'Track rod ends', finding: 'Satisfactory', notes: 'No excessive play' },
      { name: 'Suspension arms — bushes', finding: 'Monitor', notes: 'Minor cracking on front lower rear bush' },
      { name: 'Shock absorbers', finding: 'Satisfactory', notes: 'No leaks, damping normal' },
    ],
  },
];

const findingStates = [
  { state: 'Satisfactory', icon: 'ri-check-line', color: 'text-accent-600 bg-accent-50' },
  { state: 'Monitor', icon: 'ri-eye-line', color: 'text-secondary-600 bg-secondary-50' },
  { state: 'Attention required', icon: 'ri-alert-line', color: 'text-red-600 bg-red-50' },
  { state: 'Not inspected', icon: 'ri-subtract-line', color: 'text-foreground-400 bg-background-100' },
  { state: 'Not applicable', icon: 'ri-forbid-line', color: 'text-foreground-400 bg-background-100' },
];

const labourCards = [
  { icon: 'ri-time-line', label: 'Estimated labour', value: '28.5h', sub: 'Across 16 jobs today' },
  { icon: 'ri-timer-line', label: 'Recorded labour', value: '22.8h', sub: '80% of estimated' },
  { icon: 'ri-user-settings-line', label: 'Technician entries', value: '14', sub: 'Across 4 technicians' },
  { icon: 'ri-pause-circle-line', label: 'Paused work', value: '1.2h', sub: 'Parts waiting' },
  { icon: 'ri-hourglass-line', label: 'Waiting time', value: '2.5h', sub: 'Approval + parts delays' },
  { icon: 'ri-alert-line', label: 'Unallocated time', value: '1.4h', sub: 'Between jobs' },
  { icon: 'ri-money-pound-circle-line', label: 'Labour cost', value: '£1,710', sub: 'At £75/hr blended rate' },
  { icon: 'ri-bank-card-line', label: 'Labour sale value', value: '£2,460', sub: 'Across quoted work' },
];

const approvalSteps = [
  { step: 1, icon: 'ri-search-eye-line', title: 'Technician records a finding', desc: 'During inspection or repair, the technician records something that needs customer attention.' },
  { step: 2, icon: 'ri-file-list-3-line', title: 'Garage reviews the recommendation', desc: 'A manager or senior technician reviews the finding and confirms the recommended work.' },
  { step: 3, icon: 'ri-file-copy-line', title: 'Quote or variation is prepared', desc: 'A quote is created with the additional work, parts and labour clearly shown.' },
  { step: 4, icon: 'ri-mail-send-line', title: 'Customer receives a secure approval link', desc: 'The customer gets a unique secure link to review and decide on the work.' },
  { step: 5, icon: 'ri-shield-check-line', title: 'Customer approves or declines', desc: 'The customer reviews the quote and makes their decision — no password or account needed.' },
  { step: 6, icon: 'ri-check-double-line', title: 'Decision is stored against the job', desc: 'The approval or decline is recorded with a timestamp as part of the job history.' },
  { step: 7, icon: 'ri-settings-3-line', title: 'Only approved work proceeds', desc: 'Technicians only carry out work that has been approved by the customer.' },
];

export function TechnicianMobileSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Give technicians the information they need on the workshop floor
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              The technician workspace is designed for phones and tablets with clear job information,
              large touch targets and workshop-friendly controls.
            </p>
            <p className="mt-4 text-sm text-foreground-500 flex items-start gap-1.5">
              <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
              <span>
                Technicians can update the job as work progresses without needing access to
                owner-only billing, subscription or business settings.
              </span>
            </p>
          </div>

          <div className="flex-1 w-full max-w-sm">
            <div className="mx-auto w-[320px] bg-background-50 border-2 border-background-200 rounded-[2.5rem] p-2 shadow-sm">
              <div className="bg-background-200 rounded-[2rem] overflow-hidden">
                <div className="pt-8 pb-2 px-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-[11px] font-semibold text-foreground-950">Dave Mitchell</p>
                      <p className="text-[9px] text-foreground-500">3 jobs assigned today</p>
                    </div>
                    <span className="text-[10px] text-background-50 bg-accent-600 rounded-full px-2 py-0.5">Active</span>
                  </div>

                  <div className="space-y-2 max-h-[480px] overflow-y-auto">
                    {todayJobs.map((job, i) => (
                      <div key={i} className="bg-background-300 rounded-xl p-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-mono text-xs font-bold text-foreground-950">{job.reg}</span>
                          <span className="text-[10px] text-foreground-500">{job.time}</span>
                        </div>
                        <p className="text-[11px] text-foreground-400 mb-1.5">{job.fault}</p>
                        <p className="text-[11px] text-foreground-500 leading-tight mb-2">{job.work}</p>

                        <div className="grid grid-cols-3 gap-1 mb-2">
                          {['Start', 'Pause', 'Finish'].map((action) => (
                            <button key={action} type="button" className="text-[9px] font-semibold bg-background-400 text-foreground-400 rounded py-1.5 text-center cursor-pointer hover:bg-background-300 transition-colors">
                              {action}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {[
                            { icon: 'ri-check-double-line', label: 'Tasks' },
                            { icon: 'ri-search-eye-line', label: 'Inspect' },
                            { icon: 'ri-sticky-note-line', label: 'Note' },
                            { icon: 'ri-camera-line', label: 'Photo' },
                            { icon: 'ri-mic-line', label: 'Voice' },
                            { icon: 'ri-time-line', label: 'Labour' },
                            { icon: 'ri-tools-line', label: 'Part' },
                            { icon: 'ri-alert-line', label: 'Finding' },
                          ].map((btn) => (
                            <button key={btn.label} type="button" className="inline-flex items-center gap-1 text-[9px] font-medium bg-background-400 text-foreground-400 rounded-full px-2 py-1 cursor-pointer hover:bg-background-300 transition-colors">
                              <i className={`${btn.icon} text-[10px]`} aria-hidden="true"></i>
                              {btn.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-4 pb-3 pt-2 border-t border-background-300">
                  <div className="flex items-center justify-around">
                    {[
                      { icon: 'ri-tools-line', label: 'Jobs', active: true },
                      { icon: 'ri-calendar-check-line', label: 'Diary', active: false },
                      { icon: 'ri-notification-3-line', label: 'Alerts', active: false },
                      { icon: 'ri-user-line', label: 'Profile', active: false },
                    ].map((nav) => (
                      <div key={nav.label} className="flex flex-col items-center gap-0.5 cursor-pointer">
                        <i className={`${nav.icon} text-sm ${nav.active ? 'text-primary-400' : 'text-foreground-600'}`} aria-hidden="true"></i>
                        <span className={`text-[8px] ${nav.active ? 'text-primary-400' : 'text-foreground-600'}`}>{nav.label}</span>
                      </div>
                    ))}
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

export function InspectionsFindingsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Record inspections clearly and consistently
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Use structured inspection templates to make sure nothing is missed and findings are recorded the same way every time.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {findingStates.map((fs) => (
            <div key={fs.state} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${fs.color}`}>
              <i className={`${fs.icon} text-sm`} aria-hidden="true"></i>
              {fs.state}
            </div>
          ))}
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">
                  Vehicle Inspection — J-1033
                </span>
              </div>
              <span className="text-[10px] text-foreground-500">AB20 CDE · 84,230 mi</span>
            </div>

            <div className="p-4 space-y-4">
              {inspectionGroups.map((group) => (
                <div key={group.group}>
                  <h3 className="text-sm font-bold text-foreground-800 mb-2 pb-1.5 border-b border-background-200">
                    {group.group}
                  </h3>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const stateStyle = findingStates.find(f => f.state === item.finding);
                      return (
                        <div key={item.name} className="flex items-center justify-between bg-background-100 rounded-md px-3 py-2">
                          <div className="flex-1 min-w-0 mr-3">
                            <p className="text-sm text-foreground-800">{item.name}</p>
                            {item.notes && (
                              <p className="text-[11px] text-foreground-500 mt-0.5">{item.notes}</p>
                            )}
                          </div>
                          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold rounded-full px-2 py-0.5 flex-shrink-0 ${stateStyle?.color || ''}`}>
                            <i className={`${stateStyle?.icon || ''} text-xs`} aria-hidden="true"></i>
                            {item.finding}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 pb-4 text-center">
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                <i className="ri-information-line"></i>
                Illustrative inspection — not real vehicle data
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: 'ri-sticky-note-line', text: 'Add notes, measurements and photos to findings' },
              { icon: 'ri-money-pound-circle-line', text: 'Include recommended work, urgency and estimated cost' },
              { icon: 'ri-eye-line', text: 'Mark findings for internal review before customer communication' },
              { icon: 'ri-user-voice-line', text: 'Add customer-facing explanations for quoted work' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 bg-background-50 border border-background-200 rounded-lg px-4 py-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-md bg-accent-50 text-accent-600 flex-shrink-0">
                  <i className={`${item.icon} text-sm`} aria-hidden="true"></i>
                </div>
                <span className="text-sm text-foreground-700">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 max-w-3xl mx-auto bg-secondary-50/50 border border-secondary-200 rounded-lg px-5 py-4 flex items-start gap-3">
          <i className="ri-shield-line text-secondary-600 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
          <div>
            <p className="text-sm font-semibold text-secondary-800 mb-1">Important safety note</p>
            <p className="text-sm text-secondary-700 leading-relaxed">
              GarageFlow helps record inspection results. Mechanical diagnosis, roadworthiness and
              safety decisions must remain with appropriately qualified garage staff. GarageFlow does
              not perform an MOT test or replace DVSA-required testing systems.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TimeLabourSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Understand where workshop time is going
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Labour recording helps you see how technician time translates into revenue and identify where jobs are getting held up.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-5xl mx-auto">
          {labourCards.map((card, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5 text-center">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mx-auto mb-3">
                <i className={`${card.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <p className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">{card.value}</p>
              <p className="text-sm font-semibold text-foreground-700 mt-1">{card.label}</p>
              <p className="text-[11px] text-foreground-500 mt-0.5">{card.sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 max-w-3xl mx-auto text-center">
          <div className="bg-background-50 border border-background-200 rounded-lg px-5 py-4 inline-flex items-start gap-3 text-left">
            <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
            <p className="text-sm text-foreground-600 leading-relaxed">
              Accurate reporting depends on staff recording time and the garage configuring labour
              rates correctly. Labour margin data is available where the selected plan supports it.
              The figures above are illustrative and not guaranteed results.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CustomerApprovalsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Keep additional work controlled and recorded
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              When a technician finds something that needs attention, GarageFlow keeps the approval
              process clear — from finding to customer decision to authorised work.
            </p>

            <div className="mt-6 space-y-3">
              {approvalSteps.map((step) => (
                <div key={step.step} className="flex gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-primary-50 text-primary-600 flex-shrink-0">
                    <span className="text-xs font-bold font-heading">{step.step}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground-900">{step.title}</p>
                    <p className="text-xs text-foreground-600 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-background-200 px-4 py-3">
                <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">Customer Approval — J-1033</span>
              </div>

              <div className="p-4 space-y-3">
                <div className="bg-background-100 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider">Approval request</span>
                    <StatusBadge label="Awaiting decision" size="sm" variant="warning" />
                  </div>
                  <p className="text-lg font-bold text-foreground-950 font-heading mb-3">£196.00</p>
                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center gap-2 text-sm text-foreground-700">
                      <i className="ri-checkbox-circle-line text-accent-500" aria-hidden="true"></i>
                      Front brake pads — Brembo P85123
                    </div>
                    <div className="flex items-center gap-2 text-sm text-foreground-700">
                      <i className="ri-checkbox-circle-line text-accent-500" aria-hidden="true"></i>
                      Front brake discs — Brembo 09.C569.11
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground-500">Customer: Michael Thompson</span>
                    <span className="text-foreground-400">Sent: 10:15, 8 Aug</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-background-100 rounded-lg p-3">
                    <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">Approval record</p>
                    <p className="text-xs text-foreground-600">Decision timestamp, selected work and customer confirmation stored against the job</p>
                  </div>
                  <div className="bg-background-100 rounded-lg p-3">
                    <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">Declined work</p>
                    <p className="text-xs text-foreground-600">Declined items recorded separately with reason where provided</p>
                  </div>
                </div>

                <div className="bg-background-100 rounded-lg p-3">
                  <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">Audit history</p>
                  <p className="text-xs text-foreground-600">Internal record of who sent the request, when the customer responded and what was approved</p>
                </div>
              </div>

              <div className="px-4 pb-4 text-center">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                  <i className="ri-information-line"></i>
                  Illustrative approval — not real customer data
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-foreground-500 flex items-start gap-1.5">
              <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
              <span>The approval system records and communicates customer decisions. It does not authorise work on the customer&apos;s behalf.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}