import { Link } from 'react-router-dom';

const roleCards = [
  {
    role: 'Garage owner',
    icon: 'ri-shield-user-line',
    permissions: [
      'Full garage oversight',
      'Billing and business settings',
      'Financial reporting',
      'Staff management',
    ],
  },
  {
    role: 'Manager',
    icon: 'ri-user-star-line',
    permissions: [
      'Workshop and staff coordination',
      'Jobs, customers and quotes',
      'Operational reporting',
      'Controlled approval permissions',
    ],
  },
  {
    role: 'Service adviser',
    icon: 'ri-customer-service-2-line',
    permissions: [
      'Bookings and customer records',
      'Quotes and invoices',
      'Customer communications',
      'Collection updates',
    ],
  },
  {
    role: 'Technician',
    icon: 'ri-tools-line',
    permissions: [
      'Assigned jobs',
      'Inspections and findings',
      'Labour time recording',
      'Notes, photos and parts used',
    ],
  },
];

const reportingCategories = [
  { icon: 'ri-money-pound-circle-line', label: 'Workshop sales' },
  { icon: 'ri-user-settings-line', label: 'Labour revenue' },
  { icon: 'ri-store-2-line', label: 'Parts revenue' },
  { icon: 'ri-pie-chart-line', label: 'Gross profit' },
  { icon: 'ri-bank-card-line', label: 'Outstanding invoices' },
  { icon: 'ri-bar-chart-grouped-line', label: 'Jobs by status' },
  { icon: 'ri-speed-line', label: 'Technician efficiency' },
  { icon: 'ri-file-copy-line', label: 'Quote conversion' },
  { icon: 'ri-notification-3-line', label: 'Reminder activity' },
  { icon: 'ri-user-heart-line', label: 'Customer trends' },
];

const protectionItems = [
  { icon: 'ri-shield-user-line', title: 'Role-based access', desc: 'Each team member sees only the information needed for their role. Owners, managers, service advisers and technicians have different access levels.' },
  { icon: 'ri-stack-line', title: 'Garage-level data separation', desc: 'Your customer records, vehicle data and financial information are separated from other garages using the platform.' },
  { icon: 'ri-folder-lock-line', title: 'Private document storage', desc: 'Customer documents, inspection records and internal notes are stored securely with access limited to authorised staff.' },
  { icon: 'ri-history-line', title: 'Audit history', desc: 'Important actions such as record changes and approvals are logged so you can see who did what and when.' },
  { icon: 'ri-mail-settings-line', title: 'Customer communication preferences', desc: 'Respect how customers want to be contacted. Communication preferences can be recorded and applied.' },
  { icon: 'ri-download-line', title: 'Data export tools', desc: 'Export your customer, vehicle, invoice and report data in standard formats when you need it.' },
  { icon: 'ri-user-unfollow-line', title: 'Controlled staff removal', desc: 'When a staff member leaves, their access can be removed without losing their historical work records.' },
  { icon: 'ri-file-shield-line', title: 'Privacy and retention controls', desc: 'Support your data-protection obligations with appropriate controls over how long records are kept.' },
];

export function StaffAccessSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            The right access for each member of the team
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 max-w-5xl mx-auto mb-8">
          {roleCards.map((card) => (
            <div key={card.role} className="bg-background-50 border border-background-200 rounded-xl p-5 flex flex-col">
              <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-4">
                <i className={`${card.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-3">{card.role}</h3>
              <ul className="space-y-2">
                {card.permissions.map((perm, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground-600">
                    <i className="ri-check-line text-accent-500 mt-0.5 flex-shrink-0 text-xs" aria-hidden="true"></i>
                    <span>{perm}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-foreground-500 max-w-xl mx-auto bg-background-100 rounded-lg px-5 py-3 border border-background-200">
          <i className="ri-information-line text-accent-500 mr-1.5" aria-hidden="true"></i>
          Permissions are controlled by role and garage membership. Staff should only see the
          information needed for their work.
        </p>
      </div>
    </section>
  );
}

export function ReportingSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="flex-1 max-w-xl lg:max-w-none">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              See what is happening across your garage
            </h2>
            <p className="mt-4 text-base text-foreground-600 leading-relaxed max-w-lg">
              Keep track of workshop performance, technician output, financial health and customer
              activity with clear reports based on the information your team records.
            </p>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {reportingCategories.map((cat) => (
                <div key={cat.label} className="bg-background-50 border border-background-200 rounded-lg p-3 text-center">
                  <div className="w-8 h-8 flex items-center justify-center rounded-md bg-secondary-50 text-secondary-600 mx-auto mb-1.5">
                    <i className={`${cat.icon} text-sm`} aria-hidden="true"></i>
                  </div>
                  <p className="text-xs font-medium text-foreground-700">{cat.label}</p>
                </div>
              ))}
            </div>

            <p className="mt-6 text-xs text-foreground-500 flex items-start gap-1.5">
              <i className="ri-information-line text-accent-500 mt-0.5 flex-shrink-0" aria-hidden="true"></i>
              <span>
                Available reporting varies by GarageFlow plan and the information recorded by your
                garage. Financial summaries are management information and should be reviewed by a
                qualified accountant.
              </span>
            </p>
          </div>

          <div className="flex-1 w-full max-w-lg">
            <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-foreground-900 px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-background-50 font-heading tracking-tight">
                  Workshop Report — August 2026
                </span>
                <span className="text-xs text-background-400">Month to date</span>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {[
                    { label: 'Workshop sales', value: '£28,460', change: '+12%', up: true },
                    { label: 'Labour revenue', value: '£16,820', change: '+8%', up: true },
                    { label: 'Parts revenue', value: '£9,140', change: '+18%', up: true },
                    { label: 'Gross profit', value: '£18,340', change: '+14%', up: true },
                    { label: 'Outstanding invoices', value: '£6,240', change: '-5%', up: false },
                    { label: 'Quote conversion', value: '72%', change: '+3%', up: true },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-background-100 rounded-lg p-3">
                      <p className="text-[10px] font-semibold text-foreground-500 uppercase tracking-wider mb-1">
                        {stat.label}
                      </p>
                      <div className="flex items-baseline justify-between">
                        <span className="text-lg font-bold text-foreground-950 font-heading">{stat.value}</span>
                        <span className={`text-[10px] font-semibold ${stat.up ? 'text-primary-600' : 'text-accent-600'}`}>
                          {stat.change}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-foreground-400 bg-background-100 px-2 py-1 rounded-full">
                    <i className="ri-information-line"></i>
                    Illustrative data — not real garage figures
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

export function DataProtectionSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Your garage data stays under your control
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            GarageFlow is designed to help you manage your garage information responsibly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-5xl mx-auto">
          {protectionItems.map((item, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-lg p-5">
              <div className="w-9 h-9 flex items-center justify-center rounded-md bg-secondary-50 text-secondary-600 mb-3">
                <i className={`${item.icon} text-base`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{item.title}</h3>
              <p className="text-xs text-foreground-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-foreground-500 max-w-xl mx-auto bg-background-100 rounded-lg px-5 py-3 border border-background-200">
          <i className="ri-information-line text-accent-500 mr-1.5" aria-hidden="true"></i>
          GarageFlow supports your operational and data-protection processes, but each garage
          remains responsible for using customer information lawfully.
        </p>
      </div>
    </section>
  );
}

export function RelatedFeaturesSection() {
  const features = [
    {
      icon: 'ri-tools-line',
      title: 'Workshop',
      desc: 'Digital job cards, technician assignments, inspections and live job progress.',
      href: '/workshop',
    },
    {
      icon: 'ri-store-2-line',
      title: 'Parts & Stock',
      desc: 'Suppliers, purchase orders, deliveries, stock levels and parts allocated to jobs.',
      href: '/parts-stock',
    },
    {
      icon: 'ri-bank-card-line',
      title: 'Payments',
      desc: 'Quotes, invoices, payment links and payment tracking.',
      href: '/payments',
    },
    {
      icon: 'ri-phone-line',
      title: 'AI Receptionist',
      desc: 'Optional call handling, booking requests and organised call summaries.',
      href: '/ai-receptionist',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Explore more GarageFlow features
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 max-w-5xl mx-auto">
          {features.map((feature) => (
            <Link
              key={feature.href}
              to={feature.href}
              className="bg-background-50 border border-background-200 rounded-xl p-6 hover:border-primary-300 hover:bg-primary-50/30 transition-all group"
            >
              <div className="w-11 h-11 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-4 group-hover:bg-primary-100 transition-colors">
                <i className={`${feature.icon} text-xl`} aria-hidden="true"></i>
              </div>
              <h3 className="text-base font-semibold text-foreground-900 mb-1.5 group-hover:text-primary-700 transition-colors">
                {feature.title}
              </h3>
              <p className="text-sm text-foreground-600 leading-relaxed">
                {feature.desc}
              </p>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary-600">
                <span>Learn more</span>
                <i className="ri-arrow-right-line text-base transition-transform group-hover:translate-x-0.5" aria-hidden="true"></i>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}