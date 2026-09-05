const stats = [
  { value: '3.5', unit: 'hrs', label: 'Saved Daily Per Technician', accent: 'text-primary-400' },
  { value: '0', unit: '%', label: 'Missed Phone Enquiries', accent: 'text-accent-400' },
  { value: '100', unit: '%', label: 'Real-time Stock Accuracy', accent: 'text-primary-400' },
];

export default function MetricsSection() {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-background-200 bg-background-100 p-8 md:p-14">
          <div className="absolute -top-24 right-0 h-64 w-64 rounded-full bg-primary-500/15 blur-[100px]" />
          <div className="absolute -bottom-24 left-0 h-64 w-64 rounded-full bg-accent-500/10 blur-[100px]" />

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="flex items-end justify-center gap-1">
                  <span className={`text-5xl md:text-6xl font-bold font-heading tracking-tight ${s.accent}`}>
                    {s.value}
                  </span>
                  <span className={`text-xl md:text-2xl font-semibold ${s.accent} mb-1`}>{s.unit}</span>
                </div>
                <p className="mt-3 text-sm text-foreground-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}