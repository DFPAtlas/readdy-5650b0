export default function DataCollectionSection() {
  const groups = [
    {
      title: 'Customer details',
      icon: 'ri-user-line',
      items: ['Name', 'Telephone number', 'Email address', 'Preferred contact method', 'New or returning customer'],
    },
    {
      title: 'Vehicle details',
      icon: 'ri-car-line',
      items: ['Registration number', 'Make and model', 'Year', 'Mileage', 'Fuel type where available', 'Previous garage history where recorded'],
    },
    {
      title: 'Reported issue',
      icon: 'ri-error-warning-line',
      items: ['Noise', 'Warning lights', 'Loss of power', 'Starting problem', 'Braking issue', 'Steering issue', 'Fluid leak', 'Smoke or unusual smell', 'MOT or service enquiry'],
    },
    {
      title: 'Booking details',
      icon: 'ri-calendar-check-line',
      items: ['Preferred day', 'Preferred time', 'Whether recovery is needed', 'Courtesy car request', 'Collection request'],
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Collect the details your team normally has to ask for
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {groups.map((group, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-primary-50">
                  <i className={`${group.icon} text-primary-500`}></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900">{group.title}</h3>
              </div>
              <ul className="space-y-1.5">
                {group.items.map((item, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm text-foreground-600">
                    <i className="ri-check-line text-accent-500 text-xs mt-0.5 flex-shrink-0"></i>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-foreground-500">
          Not all vehicle information is guaranteed to be available automatically. Availability depends on registration look-up services and existing garage records.
        </p>
      </div>
    </section>
  );
}