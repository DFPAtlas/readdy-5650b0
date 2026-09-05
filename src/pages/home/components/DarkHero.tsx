import { Link } from 'react-router-dom';

const columns = [
  {
    title: 'To Do',
    accent: 'bg-secondary-500',
    jobs: [
      { reg: 'AB12 CDE', title: 'Full service & MOT', tech: 'Dan M.', tag: 'High', tagColor: 'text-accent-400 bg-accent-500/10 border-accent-500/30', time: '9:00' },
      { reg: 'FG34 HIJ', title: 'Brake pad replacement', tech: 'Unassigned', tag: 'Med', tagColor: 'text-primary-400 bg-primary-500/10 border-primary-500/30', time: '10:30' },
      { reg: 'KL56 MNO', title: 'Clutch diagnostic', tech: 'Sara K.', tag: 'Low', tagColor: 'text-foreground-400 bg-background-200/40 border-background-300/40', time: '11:45' },
    ],
  },
  {
    title: 'In Progress',
    accent: 'bg-primary-500',
    jobs: [
      { reg: 'PQ78 RST', title: 'Timing belt kit', tech: 'Dan M.', tag: 'High', tagColor: 'text-accent-400 bg-accent-500/10 border-accent-500/30', time: '08:15' },
      { reg: 'UV90 WXY', title: 'Air-con regas', tech: 'Sara K.', tag: 'Med', tagColor: 'text-primary-400 bg-primary-500/10 border-primary-500/30', time: '09:40' },
    ],
  },
  {
    title: 'Done',
    accent: 'bg-accent-500',
    jobs: [
      { reg: 'ZA12 BCD', title: 'Oil & filter change', tech: 'Dan M.', tag: 'Done', tagColor: 'text-accent-400 bg-accent-500/10 border-accent-500/30', time: '07:50' },
      { reg: 'EF34 GHI', title: 'Wiper replacement', tech: 'Sara K.', tag: 'Done', tagColor: 'text-accent-400 bg-accent-500/10 border-accent-500/30', time: '07:30' },
    ],
  },
];

export default function DarkHero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-24">
      {/* Ambient glow background */}
      <div className="absolute inset-0 -z-10 bg-background-50">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[820px] rounded-full bg-primary-500/20 blur-[120px]" />
        <div className="absolute top-1/3 right-0 h-[320px] w-[420px] rounded-full bg-accent-500/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              'linear-gradient(to right, oklch(var(--background-200)) 1px, transparent 1px), linear-gradient(to bottom, oklch(var(--background-200)) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black, transparent)',
          }}
        />
      </div>

      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Announcement pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-primary-500/30 bg-primary-500/10 px-4 py-1.5 text-xs font-medium text-primary-400">
            <i className="ri-sparkling-2-line text-sm" aria-hidden="true"></i>
            Powered by AI Receptionist &amp; Real-time Xero Sync
          </div>

          <h1 className="mt-6 text-4xl md:text-5xl lg:text-6xl font-bold text-foreground-950 font-heading tracking-tight text-balance">
            The Modern Operating System for Auto Repair Shops &amp; Fleets
          </h1>

          <p className="mt-5 text-base md:text-lg text-foreground-500 leading-relaxed max-w-2xl mx-auto">
            Automate phone bookings, streamline workshop job cards, track parts inventory, and
            eliminate admin debt with GarageFlow.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/founding-application"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-md transition-all duration-200 whitespace-nowrap shadow-[0_0_40px_-8px_rgba(56,189,248,0.55)]"
            >
              Start Free Trial
              <i className="ri-arrow-right-line text-lg" aria-hidden="true"></i>
            </Link>
            <Link
              to="/demo"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-accent-500 hover:bg-accent-600 rounded-md transition-all duration-200 whitespace-nowrap shadow-[0_0_40px_-8px_rgba(16,185,129,0.55)]"
            >
              <i className="ri-play-circle-line text-lg" aria-hidden="true"></i>
              Watch 2-Min Demo
            </Link>
          </div>

          <p className="mt-4 text-xs text-foreground-600">
            No credit card required &middot; 60-day founding pilot
          </p>
        </div>

        {/* Kanban mockup */}
        <div className="relative mt-14 md:mt-20">
          <div className="relative rounded-2xl border border-background-200 bg-background-100/80 p-4 md:p-6 shadow-[0_0_80px_-20px_rgba(56,189,248,0.35)]">
            {/* Window chrome */}
            <div className="flex items-center justify-between border-b border-background-200 pb-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-accent-500/70"></span>
                  <span className="h-3 w-3 rounded-full bg-secondary-500/70"></span>
                  <span className="h-3 w-3 rounded-full bg-primary-500/70"></span>
                </div>
                <span className="text-sm font-semibold text-foreground-300">Workshop Board</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-foreground-500">
                  <i className="ri-time-line" aria-hidden="true"></i> Live
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-primary-500 px-3 py-1.5 text-xs font-semibold text-white">
                  <i className="ri-add-line" aria-hidden="true"></i> New Job
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {columns.map((col) => (
                <div key={col.title} className="rounded-xl bg-background-50/60 border border-background-200 p-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${col.accent}`}></span>
                      <span className="text-xs font-semibold text-foreground-300">{col.title}</span>
                    </div>
                    <span className="text-xs text-foreground-600">{col.jobs.length}</span>
                  </div>
                  <div className="space-y-2.5">
                    {col.jobs.map((job) => (
                      <div
                        key={job.reg}
                        className="rounded-lg border border-background-200 bg-background-100 p-3"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-mono font-medium text-primary-400">{job.reg}</span>
                          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${job.tagColor}`}>
                            {job.tag}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-foreground-300">{job.title}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[11px] text-foreground-600">{job.tech}</span>
                          <span className="text-[11px] text-foreground-600">{job.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Floating live call notification */}
          <div className="absolute -bottom-6 -left-2 md:left-8 w-[300px] rounded-xl border border-background-200 bg-background-100 p-4 shadow-[0_0_50px_-10px_rgba(16,185,129,0.5)]">
            <div className="flex items-start gap-3">
              <div className="relative flex-shrink-0">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-500/15 text-accent-400">
                  <i className="ri-phone-line text-lg" aria-hidden="true"></i>
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-500 opacity-60"></span>
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-accent-500"></span>
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground-200">AI Receptionist</p>
                <p className="text-[11px] text-foreground-500 mt-0.5">Incoming call &mdash; booking a service</p>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-accent-400">
                  <i className="ri-check-line" aria-hidden="true"></i>
                  Booking created &amp; SMS sent
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}