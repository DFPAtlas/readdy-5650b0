import StatusBadge from '@/components/feature/StatusBadge';

const upcomingJobs = [
  { reg: 'AB18 XYZ', make: 'Ford Focus', status: 'Waiting for approval', time: '09:30' },
  { reg: 'YK21 MOT', make: 'VW Golf', status: 'Repairing', time: '10:15' },
  { reg: 'LM67 VAN', make: 'Ford Transit', status: 'Ready for collection', time: '11:00' },
  { reg: 'CD73 ABC', make: 'BMW 3 Series', status: 'Diagnosing', time: '11:45' },
  { reg: 'EF92 DEF', make: 'Vauxhall Corsa', status: 'Waiting for parts', time: '13:30' },
];

const stats = [
  { value: '8', label: 'Vehicles booked today', icon: 'ri-car-line' },
  { value: '5', label: 'Jobs in progress', icon: 'ri-tools-line' },
  { value: '3', label: 'Quotes awaiting approval', icon: 'ri-file-text-line' },
  { value: '2', label: 'Parts delayed', icon: 'ri-truck-line' },
  { value: '£2,840', label: 'Sales this week', icon: 'ri-bank-card-line' },
];

export default function DashboardPreview() {
  return (
    <div className="bg-background-50 border border-background-200 rounded-xl p-4 md:p-5 shadow-sm w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-heading text-sm font-semibold text-foreground-900">Today&apos;s Workshop</h3>
          <p className="text-xs text-foreground-500">Saturday, 12 July 2026</p>
        </div>
        <StatusBadge label="Active" variant="positive" size="sm" />
      </div>

      <div className="grid grid-cols-3 md:grid-cols-5 gap-2 mb-4">
        {stats.map((s, i) => (
          <div key={i} className="bg-background-100 rounded-lg px-3 py-2.5 text-center">
            <p className="text-lg md:text-xl font-bold text-foreground-950 font-heading">{s.value}</p>
            <p className="text-[10px] text-foreground-500 leading-tight mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-background-100 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2.5">
          <h4 className="text-[11px] font-semibold text-foreground-700 uppercase tracking-wider">Workshop Progress</h4>
          <span className="text-[11px] text-foreground-500">5 of 12 remaining</span>
        </div>
        <div className="space-y-1.5">
          {upcomingJobs.map((job, i) => (
            <div key={i} className="flex items-center gap-2.5 text-sm bg-background-50 rounded-md px-2.5 py-2 border border-background-200">
              <span className="font-mono text-[11px] font-semibold text-foreground-800 bg-background-200 px-1.5 py-0.5 rounded min-w-[70px] text-center">{job.reg}</span>
              <span className="text-xs text-foreground-600 truncate flex-1">{job.make}</span>
              <StatusBadge label={job.status} size="sm" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}