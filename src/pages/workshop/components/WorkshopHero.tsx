import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

const boardColumns = [
  {
    col: 'Booked',
    variant: 'info' as const,
    jobs: [
      { reg: 'SG19 HYT', model: 'Transit Custom', jobNo: 'J-1042', tech: 'Dave M.', eta: '10:30', priority: 'Normal' },
      { reg: 'BD71 XKP', model: 'Passat', jobNo: 'J-1043', tech: 'Pete W.', eta: '11:00', priority: 'Normal' },
      { reg: 'KN68 TRW', model: 'Qashqai', jobNo: 'J-1044', tech: 'Ali K.', eta: '13:00', priority: 'Normal' },
    ],
  },
  {
    col: 'Arrived',
    variant: 'info' as const,
    jobs: [
      { reg: 'CE21 PXV', model: '320d', jobNo: 'J-1039', tech: 'Ali K.', eta: '15:00', priority: 'High' },
      { reg: 'BF18 ZNM', model: 'Astra', jobNo: 'J-1040', tech: 'Pete W.', eta: '16:00', priority: 'Normal' },
    ],
  },
  {
    col: 'Diagnosing',
    variant: 'warning' as const,
    jobs: [
      { reg: 'LM70 GHB', model: 'XC60', jobNo: 'J-1038', tech: 'Dave M.', eta: '14:30', priority: 'High' },
    ],
  },
  {
    col: 'Awaiting Approval',
    variant: 'warning' as const,
    jobs: [
      { reg: 'DS22 FTR', model: 'A4 Avant', jobNo: 'J-1035', tech: 'Pete W.', eta: '13:00', priority: 'Normal', warning: 'Awaiting customer decision on brake work since 10:15' },
      { reg: 'HJ19 WQP', model: 'Focus', jobNo: 'J-1037', tech: 'Ali K.', eta: '14:00', priority: 'Normal', warning: 'Additional clutch recommendation sent' },
    ],
  },
  {
    col: 'Waiting for Parts',
    variant: 'warning' as const,
    jobs: [
      { reg: 'FG71 YLM', model: 'A-Class', jobNo: 'J-1034', tech: 'Dave M.', eta: '12:00', priority: 'High', warning: 'Turbocharger — delivery expected 11:30' },
    ],
  },
  {
    col: 'Repairing',
    variant: 'warning' as const,
    jobs: [
      { reg: 'AB20 CDE', model: 'Golf', jobNo: 'J-1033', tech: 'Dave M.', eta: '11:30', priority: 'High' },
      { reg: 'XY69 HJK', model: 'C-Class', jobNo: 'J-1036', tech: 'Pete W.', eta: '12:30', priority: 'Normal' },
      { reg: 'WX18 LMN', model: '5008', jobNo: 'J-1041', tech: 'Ali K.', eta: '16:30', priority: 'Low' },
    ],
  },
  {
    col: 'Quality Check',
    variant: 'info' as const,
    jobs: [
      { reg: 'PR17 RST', model: 'Civic', jobNo: 'J-1031', tech: 'Dave M.', eta: '11:00', priority: 'Normal' },
    ],
  },
  {
    col: 'Ready',
    variant: 'positive' as const,
    jobs: [
      { reg: 'MT66 UVW', model: 'Evoque', jobNo: 'J-1030', tech: 'Ali K.', eta: '10:00', priority: 'Normal' },
      { reg: 'NK20 XYZ', model: 'Kuga', jobNo: 'J-1032', tech: 'Pete W.', eta: '11:00', priority: 'High' },
    ],
  },
];

export default function WorkshopHero() {
  return (
    <section className="relative w-full overflow-hidden bg-background-50">
      <div className="absolute inset-0 bg-gradient-to-br from-accent-50/30 via-background-50 to-secondary-50/20" />
      <div className="relative mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 pt-24 pb-12 md:pt-32 md:pb-16 lg:pt-36 lg:pb-20">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600 bg-accent-50 px-3 py-1 rounded-full mb-5">
              Digital workshop management
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight leading-tight text-balance">
              Keep every job moving across your workshop.
            </h1>
            <p className="mt-5 text-base md:text-lg text-foreground-600 max-w-lg leading-relaxed">
              Plan the diary, assign technicians, record inspections, track labour, request customer
              approval and follow every vehicle from arrival to collection.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Link to="/founding-application">
                <Button variant="primary" size="lg">
                  Apply for Founding Access
                </Button>
              </Link>
              <Link to="/demo">
                <Button variant="outline" size="lg">
                  Book a Demo
                </Button>
              </Link>
            </div>
            <p className="mt-5 text-xs text-foreground-500">
              Mobile-friendly tools for technicians, managers and service advisers.
            </p>
          </div>

          <div className="flex-1 w-full max-w-2xl overflow-x-auto">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm min-w-[700px]">
              <div className="bg-background-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-foreground-950 font-heading tracking-tight">
                    Workshop Board
                  </span>
                  <span className="text-[10px] text-foreground-500 bg-background-300 px-1.5 py-0.5 rounded">
                    Thu 8 Aug · 10:42
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-foreground-500">16 jobs</span>
                  <span className="text-[10px] text-foreground-500">4 technicians</span>
                </div>
              </div>

              <div className="p-3">
                <div className="grid grid-cols-8 gap-2">
                  {boardColumns.map((col) => (
                    <div key={col.col} className="min-w-0">
                      <div className="flex items-center justify-between mb-2 px-1">
                        <span className="text-[10px] font-bold text-foreground-500 uppercase tracking-wider">
                          {col.col}
                        </span>
                        <span className="text-[10px] font-semibold text-foreground-400 bg-background-100 px-1.5 py-0.5 rounded-full">
                          {col.jobs.length}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {col.jobs.map((job) => (
                          <div
                            key={job.jobNo}
                            className="bg-background-100 rounded-md p-2 border border-background-200 hover:border-background-300 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-0.5">
                              <span className="font-mono text-[10px] font-bold text-foreground-800">
                                {job.reg}
                              </span>
                              {job.priority === 'High' && (
                                <span className="text-[9px] font-bold text-accent-600 bg-accent-50 px-1 py-0.5 rounded">
                                  HIGH
                                </span>
                              )}
                            </div>
                            <p className="text-[9px] text-foreground-600 mb-0.5">{job.model}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] text-foreground-400">{job.jobNo}</span>
                              <span className="text-[9px] text-foreground-400">{job.tech}</span>
                            </div>
                            <div className="flex items-center justify-between mt-0.5">
                              <span className="text-[9px] text-foreground-400 flex items-center gap-0.5">
                                <i className="ri-time-line text-[8px]" aria-hidden="true"></i>
                                {job.eta}
                              </span>
                            </div>
                            {job.warning && (
                              <div className="mt-1 text-[8px] text-red-600 bg-red-50 rounded px-1 py-0.5 leading-tight">
                                {job.warning}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Product interface preview — illustrative data only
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