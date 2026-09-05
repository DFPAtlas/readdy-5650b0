const partners = [
  { name: 'Xero', icon: 'ri-calculator-line' },
  { name: 'Stripe', icon: 'ri-bank-card-line' },
  { name: 'AutoCare Group', icon: 'ri-car-line' },
  { name: 'MotorWorks', icon: 'ri-tools-line' },
  { name: 'Driveline Fleet', icon: 'ri-truck-line' },
  { name: 'QuickLube', icon: 'ri-drop-line' },
];

export default function LogoCloud() {
  return (
    <section className="py-12 md:py-16 border-t border-background-200">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-foreground-500 mb-8">
          Trusted by 500+ Independent Garages &amp; Fleet Operators
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
          {partners.map((p) => (
            <div key={p.name} className="flex items-center gap-2 text-foreground-600 opacity-70 hover:opacity-100 transition-opacity">
              <i className={`${p.icon} text-lg`} aria-hidden="true"></i>
              <span className="text-sm font-semibold whitespace-nowrap">{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}