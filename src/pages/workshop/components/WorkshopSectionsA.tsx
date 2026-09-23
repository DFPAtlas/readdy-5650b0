import { useState } from 'react';
import StatusBadge from '@/components/feature/StatusBadge';

const boardPreviewVehicles = [
  { reg: 'CE21 PXV', model: '320d', jobNo: 'J-1039', tech: 'Ali Khan', stage: 'Arrived', bay: 'Bay 2', eta: '15:00', priority: 'High' },
  { reg: 'SG19 HYT', model: 'Transit Custom', jobNo: 'J-1042', tech: 'Dave Mitchell', stage: 'Booked', bay: 'Bay 1', eta: '10:30', priority: 'Normal' },
  { reg: 'LM70 GHB', model: 'XC60', jobNo: 'J-1038', tech: 'Dave Mitchell', stage: 'Diagnosing', bay: 'Bay 3', eta: '14:30', priority: 'High' },
  { reg: 'DS22 FTR', model: 'A4 Avant', jobNo: 'J-1035', tech: 'Pete Williams', stage: 'Awaiting Approval', bay: 'Bay 2', eta: '13:00', priority: 'Normal' },
  { reg: 'FG71 YLM', model: 'A-Class', jobNo: 'J-1034', tech: 'Dave Mitchell', stage: 'Waiting for Parts', bay: 'Bay 4', eta: '12:00', priority: 'High' },
  { reg: 'AB20 CDE', model: 'Golf', jobNo: 'J-1033', tech: 'Dave Mitchell', stage: 'Repairing', bay: 'Bay 1', eta: '11:30', priority: 'High' },
  { reg: 'PR17 RST', model: 'Civic', jobNo: 'J-1031', tech: 'Dave Mitchell', stage: 'Quality Check', bay: 'Bay 3', eta: '11:00', priority: 'Normal' },
  { reg: 'MT66 UVW', model: 'Evoque', jobNo: 'J-1030', tech: 'Ali Khan', stage: 'Ready', bay: 'Bay 2', eta: '10:00', priority: 'Normal' },
];

const diarySlots = [
  { time: '08:30', bay1: 'SG19 HYT — Service + MOT', bay2: 'AB20 CDE — Brake noise', bay3: 'PR17 RST — Airbag light', bay4: '', bay5: 'CE21 PXV — Oil leak diag', bay6: 'MT66 UVW — MOT only' },
  { time: '09:00', bay1: '', bay2: '', bay3: '', bay4: 'Collection — JK71 DFR', bay5: '', bay6: '' },
  { time: '10:00', bay1: '', bay2: '', bay3: '', bay4: 'DS22 FTR — Timing belt (courtesy car)', bay5: '', bay6: 'NK20 XYZ — Service' },
  { time: '11:00', bay1: 'BF18 ZNM — Clutch slip', bay2: '', bay3: '', bay4: '', bay5: '', bay6: '' },
  { time: '13:00', bay1: '', bay2: 'HJ19 WQP — MOT', bay3: 'KN68 TRW — Diagnostics', bay4: '', bay5: '', bay6: '' },
  { time: '14:00', bay1: 'LM70 GHB — Engine warning', bay2: '', bay3: '', bay4: '', bay5: '', bay6: '' },
];

const technicianWorkload = [
  { name: 'Dave Mitchell', current: 'J-1034 — Turbo R&R', assigned: 4, estHours: '18.5', recHours: '14.2', state: 'Busy' },
  { name: 'Pete Williams', current: 'J-1035 — Brake inspection', assigned: 3, estHours: '10.0', recHours: '8.5', state: 'Available' },
  { name: 'Ali Khan', current: 'J-1039 — Oil leak diag', assigned: 3, estHours: '12.0', recHours: '5.0', state: 'Busy' },
  { name: 'Tom Evans', current: '—', assigned: 0, estHours: '0', recHours: '0', state: 'Off today' },
];

const attentionItems = [
  { icon: 'ri-hourglass-line', label: 'Waiting for customer approval', count: 2, detail: 'J-1035, J-1037' },
  { icon: 'ri-tools-line', label: 'Waiting for parts', count: 1, detail: 'J-1034 — Turbocharger' },
  { icon: 'ri-alert-line', label: 'Job running behind', count: 1, detail: 'J-1038 — 45 min over estimate' },
  { icon: 'ri-search-eye-line', label: 'Missing inspection', count: 1, detail: 'J-1041 — Not yet inspected' },
  { icon: 'ri-check-double-line', label: 'Quality check required', count: 2, detail: 'J-1033, J-1040' },
  { icon: 'ri-time-line', label: 'Collection time approaching', count: 2, detail: 'J-1030 (10:00), J-1031 (11:00)' },
];

const workflowSteps = [
  { step: 1, icon: 'ri-car-line', title: 'Vehicle arrives', desc: 'The vehicle is checked in at the front desk with the reported issue, mileage and expected collection time.' },
  { step: 2, icon: 'ri-calendar-check-line', title: 'Booking confirmed', desc: 'The workshop diary entry is confirmed with the customer and the job is created in GarageFlow.' },
  { step: 3, icon: 'ri-clipboard-line', title: 'Job card opened', desc: 'A digital job card is created with the reported concern, vehicle details and assigned technician.' },
  { step: 4, icon: 'ri-user-settings-line', title: 'Technician assigned', desc: 'The job is assigned to a technician with the planned work and estimated time.' },
  { step: 5, icon: 'ri-search-eye-line', title: 'Inspection completed', desc: 'The technician inspects the vehicle and records findings, photos and measurements.' },
  { step: 6, icon: 'ri-file-list-3-line', title: 'Findings reviewed', desc: 'A manager or senior technician reviews inspection results before they reach the customer.' },
  { step: 7, icon: 'ri-shield-check-line', title: 'Customer approval requested', desc: 'A quote for additional work is prepared and sent to the customer for secure digital approval.' },
  { step: 8, icon: 'ri-store-2-line', title: 'Parts allocated', desc: 'Required parts are sourced from stock or ordered and allocated to the job.' },
  { step: 9, icon: 'ri-settings-3-line', title: 'Work recorded', desc: 'Approved work is carried out and labour, parts and notes are recorded against the job.' },
  { step: 10, icon: 'ri-check-double-line', title: 'Quality check completed', desc: 'A manager or senior technician confirms the work is complete and the vehicle is safe for collection.' },
  { step: 11, icon: 'ri-flag-line', title: 'Vehicle marked ready', desc: 'The job status is updated to Ready and the front desk is notified for customer collection.' },
  { step: 12, icon: 'ri-file-copy-line', title: 'Job passed to invoicing', desc: 'The completed job is handed to invoicing where the quote or job record is converted to an invoice.' },
];

const jobCardTabs = [
  { key: 'overview', label: 'Overview' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'inspection', label: 'Inspection' },
  { key: 'labour', label: 'Labour' },
  { key: 'parts', label: 'Parts' },
  { key: 'history', label: 'History' },
];

const jobCardTasks = [
  { task: 'Diagnose brake noise from front', done: true },
  { task: 'Remove front wheels and inspect pads/discs', done: true },
  { task: 'Measure disc thickness and pad wear', done: true },
  { task: 'Report findings with photos', done: false },
  { task: 'Replace front brake pads and discs if approved', done: false },
  { task: 'Road test after completion', done: false },
];

const jobCardLabour = [
  { tech: 'Dave Mitchell', desc: 'Diagnosis — road test and initial inspection', time: '0:45', cost: '£33.75' },
  { tech: 'Dave Mitchell', desc: 'Strip and measure — front brake components', time: '0:30', cost: '£22.50' },
];

const jobCardParts = [
  { part: 'Front brake pads — Brembo P85123', qty: 1, cost: '£42.60', sale: '£68.00' },
  { part: 'Front brake discs — Brembo 09.C569.11', qty: 2, cost: '£57.80', sale: '£98.00' },
];

const jobCardHistory = [
  { time: '10:15', event: 'Customer approval requested — additional brake work', user: 'Sarah (SA)' },
  { time: '10:00', event: 'Inspection completed — front discs below minimum thickness', user: 'Dave M.' },
  { time: '09:30', event: 'Diagnosis started — road test completed', user: 'Dave M.' },
  { time: '09:15', event: 'Job card opened — technician assigned', user: 'Sarah (SA)' },
  { time: '08:45', event: 'Vehicle arrived — mileage 84,230 recorded', user: 'Sarah (SA)' },
];

const jobCardFeatures = [
  { icon: 'ri-clipboard-line', text: 'Structured job information — reported issue, planned work, vehicle details and assigned staff in one place' },
  { icon: 'ri-history-line', text: 'Timestamped status history — every stage change recorded with the responsible user' },
  { icon: 'ri-team-line', text: 'Assigned staff — lead and additional technicians clearly shown' },
  { icon: 'ri-sticky-note-line', text: 'Notes and attachments — internal notes, photos and documents kept with the job' },
  { icon: 'ri-search-eye-line', text: 'Connected inspection results — findings flow directly into the job record' },
  { icon: 'ri-tools-line', text: 'Parts and labour records — everything used on the job is tracked' },
  { icon: 'ri-shield-check-line', text: 'Customer approval history — decisions stored with timestamps' },
  { icon: 'ri-check-double-line', text: 'Final completion record — signed-off work with manager confirmation' },
];

export function WorkshopBoardSection() {
  const [activeTab, setActiveTab] = useState<string>('board');

  const tabs = [
    { key: 'board', label: 'Workshop board', icon: 'ri-layout-masonry-line' },
    { key: 'diary', label: 'Diary', icon: 'ri-calendar-check-line' },
    { key: 'workload', label: 'Technician workload', icon: 'ri-team-line' },
    { key: 'attention', label: 'Jobs requiring attention', icon: 'ri-alert-line' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            See the whole workshop at a glance
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Switch between board, diary, technician workload and attention views — select a tab to explore.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.key
                  ? 'bg-primary-500 text-background-50'
                  : 'bg-background-50 text-foreground-600 border border-background-200 hover:border-background-300 hover:bg-background-50'
              }`}
              aria-pressed={activeTab === tab.key}
            >
              <i className={`${tab.icon} text-sm`} aria-hidden="true"></i>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="max-w-5xl mx-auto">
          {activeTab === 'board' && (
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">Workshop Board</span>
                <span className="text-xs text-foreground-500">Thu 8 Aug · 10:42</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-background-200">
                      <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Vehicle</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Job</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Stage</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Technician</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Bay</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">ETA</th>
                      <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boardPreviewVehicles.map((v) => (
                      <tr key={v.jobNo} className="border-b border-background-100 hover:bg-background-100/50 transition-colors">
                        <td className="px-4 py-2.5">
                          <span className="font-mono font-bold text-foreground-800">{v.reg}</span>
                          <span className="text-foreground-400 ml-2">{v.model}</span>
                        </td>
                        <td className="px-4 py-2.5 text-foreground-600">{v.jobNo}</td>
                        <td className="px-4 py-2.5">
                          <StatusBadge label={v.stage} size="sm" />
                        </td>
                        <td className="px-4 py-2.5 text-foreground-700">{v.tech}</td>
                        <td className="px-4 py-2.5 text-foreground-600">{v.bay}</td>
                        <td className="px-4 py-2.5 text-foreground-600">{v.eta}</td>
                        <td className="px-4 py-2.5">
                          <span className={`text-[10px] font-bold ${v.priority === 'High' ? 'text-accent-600' : 'text-foreground-500'}`}>
                            {v.priority}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 text-center border-t border-background-200">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                  <i className="ri-information-line"></i>
                  Illustrative board view — not live workshop data
                </span>
              </div>
            </div>
          )}

          {activeTab === 'diary' && (
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button type="button" className="text-foreground-500 hover:text-foreground-950 transition-colors cursor-pointer" aria-label="Previous day">
                    <i className="ri-arrow-left-s-line"></i>
                  </button>
                  <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">Thu 8 Aug 2026</span>
                  <button type="button" className="text-foreground-500 hover:text-foreground-950 transition-colors cursor-pointer" aria-label="Next day">
                    <i className="ri-arrow-right-s-line"></i>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="text-[10px] text-foreground-500 bg-background-300 px-2 py-1 rounded cursor-pointer hover:text-foreground-950 transition-colors">Day</button>
                  <button type="button" className="text-[10px] text-background-50 bg-primary-600 px-2 py-1 rounded cursor-pointer">Week</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-background-200">
                      <th className="text-left px-4 py-3 font-semibold text-foreground-500 uppercase tracking-wider w-20">Time</th>
                      <th className="text-left px-3 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Bay 1</th>
                      <th className="text-left px-3 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Bay 2</th>
                      <th className="text-left px-3 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Bay 3</th>
                      <th className="text-left px-3 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Bay 4</th>
                      <th className="text-left px-3 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Bay 5</th>
                      <th className="text-left px-3 py-3 font-semibold text-foreground-500 uppercase tracking-wider">Bay 6</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diarySlots.map((slot) => (
                      <tr key={slot.time} className="border-b border-background-100">
                        <td className="px-4 py-2.5 font-mono font-semibold text-foreground-500">{slot.time}</td>
                        {[slot.bay1, slot.bay2, slot.bay3, slot.bay4, slot.bay5, slot.bay6].map((bay, bi) => (
                          <td key={bi} className="px-3 py-2.5">
                            {bay ? (
                              <span className="text-[10px] text-foreground-600 bg-background-100 rounded px-1.5 py-1 block leading-tight">
                                {bay.includes('MOT') && <i className="ri-file-text-line text-accent-500 mr-0.5" aria-hidden="true"></i>}
                                {bay.includes('courtesy') && <i className="ri-car-line text-secondary-500 mr-0.5" aria-hidden="true"></i>}
                                {bay.includes('Collection') && <i className="ri-user-received-line text-primary-500 mr-0.5" aria-hidden="true"></i>}
                                {bay}
                              </span>
                            ) : (
                              <span className="text-background-300">—</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 text-center border-t border-background-200">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                  <i className="ri-information-line"></i>
                  Illustrative diary view — not real bookings
                </span>
              </div>
            </div>
          )}

          {activeTab === 'workload' && (
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-background-200 px-4 py-3">
                <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">Technician Workload — Thu 8 Aug</span>
              </div>
              <div className="p-4">
                <div className="space-y-3">
                  {technicianWorkload.map((tech) => (
                    <div key={tech.name} className="bg-background-100 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-sm">
                          {tech.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground-900">{tech.name}</p>
                          <p className="text-xs text-foreground-500">{tech.current}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <div className="text-center">
                          <p className="font-bold text-foreground-900">{tech.assigned}</p>
                          <p className="text-foreground-400">Assigned</p>
                        </div>
                        <div className="text-center">
                          <p className="font-bold text-foreground-900">{tech.estHours}h</p>
                          <p className="text-foreground-400">Est.</p>
                        </div>
                        <div className="text-center">
                          <p className="font-bold text-foreground-900">{tech.recHours}h</p>
                          <p className="text-foreground-400">Recorded</p>
                        </div>
                        <StatusBadge label={tech.state} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative workload view — not real staff data
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'attention' && (
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-background-200 px-4 py-3 flex items-center gap-2">
                <i className="ri-alert-line text-secondary-400" aria-hidden="true"></i>
                <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">Jobs Requiring Attention</span>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {attentionItems.map((item) => (
                    <div key={item.label} className="bg-background-100 rounded-lg p-4 flex gap-3">
                      <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-secondary-50 text-secondary-600 flex-shrink-0">
                        <i className={`${item.icon} text-base`} aria-hidden="true"></i>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-sm font-semibold text-foreground-900">{item.label}</p>
                          <span className="text-[10px] font-bold text-foreground-950 bg-background-300 rounded-full w-5 h-5 flex items-center justify-center">
                            {item.count}
                          </span>
                        </div>
                        <p className="text-xs text-foreground-500">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative attention view — not real workshop alerts
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function WorkflowSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            From vehicle arrival to collection
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            How a vehicle moves through the workshop with GarageFlow coordinating each stage.
          </p>
        </div>

        <div className="hidden lg:block">
          <div className="relative">
            <div className="absolute top-7 left-[4%] right-[4%] h-0.5 bg-background-200" aria-hidden="true" />

            <div className="grid grid-cols-12 gap-1.5 relative">
              {workflowSteps.map((step) => (
                <div key={step.step} className="flex flex-col items-center text-center relative z-10">
                  <div className="w-14 h-14 flex items-center justify-center rounded-full bg-primary-500 text-background-50 shadow-sm mb-2.5">
                    <i className={`${step.icon} text-lg`} aria-hidden="true"></i>
                  </div>
                  <div className="bg-background-50 border border-background-200 rounded-lg px-1.5 py-2 w-full">
                    <p className="text-[9px] font-bold text-foreground-400 uppercase tracking-wider mb-0.5">
                      Step {step.step}
                    </p>
                    <p className="text-[11px] font-semibold text-foreground-900 leading-tight mb-1">
                      {step.title}
                    </p>
                    <p className="text-[9px] text-foreground-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:hidden space-y-4">
          {workflowSteps.map((step) => (
            <div key={step.step} className="flex gap-4 p-4 bg-background-50 border border-background-200 rounded-lg">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary-500 text-background-50 flex-shrink-0 shadow-sm">
                <span className="text-lg font-bold font-heading">{step.step}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground-900 mb-0.5">{step.title}</p>
                <p className="text-xs text-foreground-600 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-foreground-500 flex items-center justify-center gap-1.5 flex-wrap">
          <i className="ri-information-line text-accent-500" aria-hidden="true"></i>
          GarageFlow records and coordinates workshop work. Vehicle diagnosis and roadworthiness assessment remain the responsibility of qualified garage staff.
        </p>
      </div>
    </section>
  );
}

export function DigitalJobCardsSection() {
  const [activeTab, setActiveTab] = useState<string>('overview');

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Replace paper job cards with one complete digital record
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              Keep the reported issue, planned work, technician notes, inspections, parts, labour
              and customer decisions connected to the same job.
            </p>

            <ul className="mt-6 space-y-2.5">
              {jobCardFeatures.map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-foreground-700">
                  <div className="w-7 h-7 flex items-center justify-center rounded-md bg-accent-50 text-accent-600 flex-shrink-0 mt-0.5">
                    <i className={`${feature.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <span className="pt-0.5">{feature.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex-1 w-full max-w-xl">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">
                    Job Card — J-1033
                  </span>
                </div>
                <StatusBadge label="Repairing" size="sm" variant="warning" />
              </div>

              <div className="p-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
                  <div className="bg-background-100 rounded-lg p-2.5">
                    <p className="text-[9px] font-semibold text-foreground-500 uppercase tracking-wider mb-0.5">Vehicle</p>
                    <span className="font-mono text-xs font-bold text-foreground-800">AB20 CDE</span>
                    <p className="text-[10px] text-foreground-400">VW Golf — 2020</p>
                  </div>
                  <div className="bg-background-100 rounded-lg p-2.5">
                    <p className="text-[9px] font-semibold text-foreground-500 uppercase tracking-wider mb-0.5">Mileage</p>
                    <span className="font-mono text-xs font-bold text-foreground-800">84,230</span>
                    <p className="text-[10px] text-foreground-400">Recorded at arrival</p>
                  </div>
                  <div className="bg-background-100 rounded-lg p-2.5">
                    <p className="text-[9px] font-semibold text-foreground-500 uppercase tracking-wider mb-0.5">Source</p>
                    <span className="text-xs font-semibold text-foreground-700">Phone booking</span>
                    <p className="text-[10px] text-foreground-400">Sarah — 7 Aug</p>
                  </div>
                  <div className="bg-background-100 rounded-lg p-2.5">
                    <p className="text-[9px] font-semibold text-foreground-500 uppercase tracking-wider mb-0.5">Priority</p>
                    <span className="text-xs font-bold text-accent-600">High</span>
                    <p className="text-[10px] text-foreground-400">Bay 1 · Dave M.</p>
                  </div>
                </div>

                <div className="bg-background-100 rounded-lg p-3 mb-4">
                  <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">Customer-reported issue</p>
                  <p className="text-sm text-foreground-800">Brake noise from front when braking at low speed. Customer reports grinding sensation through the pedal.</p>
                </div>

                <div className="flex flex-wrap gap-1 mb-4 border-b border-background-200 pb-3">
                  {jobCardTabs.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`text-[11px] font-semibold px-3 py-1.5 rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                        activeTab === tab.key
                          ? 'bg-primary-500 text-background-50'
                          : 'text-foreground-500 hover:bg-background-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === 'overview' && (
                  <div className="space-y-3">
                    <div className="bg-background-100 rounded-lg p-3">
                      <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1.5">Planned work</p>
                      <p className="text-sm text-foreground-800">Inspect front braking system. Replace pads and discs if below service limit. Road test after completion.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-background-100 rounded-lg p-3">
                        <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">Lead technician</p>
                        <p className="text-sm font-semibold text-foreground-900">Dave Mitchell</p>
                      </div>
                      <div className="bg-background-100 rounded-lg p-3">
                        <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">Approval status</p>
                        <StatusBadge label="Awaiting customer decision" size="sm" variant="warning" />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'tasks' && (
                  <div className="space-y-2">
                    {jobCardTasks.map((task, i) => (
                      <div key={i} className="flex items-center gap-2.5 bg-background-100 rounded-md px-3 py-2">
                        <i className={`text-sm ${task.done ? 'ri-checkbox-circle-line text-accent-500' : 'ri-checkbox-blank-circle-line text-foreground-300'}`} aria-hidden="true"></i>
                        <span className={`text-sm ${task.done ? 'text-foreground-500 line-through' : 'text-foreground-800'}`}>
                          {task.task}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'labour' && (
                  <div className="space-y-2">
                    {jobCardLabour.map((entry, i) => (
                      <div key={i} className="bg-background-100 rounded-lg p-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-foreground-800">{entry.desc}</p>
                          <p className="text-xs text-foreground-500">{entry.tech} · {entry.time}</p>
                        </div>
                        <span className="text-sm font-bold text-foreground-900">{entry.cost}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'parts' && (
                  <div className="space-y-2">
                    {jobCardParts.map((part, i) => (
                      <div key={i} className="bg-background-100 rounded-lg p-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-foreground-800">{part.part}</p>
                          <p className="text-xs text-foreground-500">Qty {part.qty} · Cost {part.cost}</p>
                        </div>
                        <span className="text-sm font-bold text-foreground-900">{part.sale}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'history' && (
                  <div className="space-y-2">
                    {jobCardHistory.map((entry, i) => (
                      <div key={i} className="flex gap-3 bg-background-100 rounded-lg p-2.5">
                        <span className="text-[10px] font-mono text-foreground-400 flex-shrink-0 mt-0.5">{entry.time}</span>
                        <div>
                          <p className="text-xs text-foreground-700">{entry.event}</p>
                          <p className="text-[10px] text-foreground-400">{entry.user}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-4 pb-4 text-center">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                  <i className="ri-information-line"></i>
                  Illustrative job card — not real customer data
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}