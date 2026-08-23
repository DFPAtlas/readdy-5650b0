import { Link } from 'react-router-dom';

const exampleRoles = [
  { icon: 'ri-admin-line', title: 'Owner or administrator', description: 'Full access to garage settings, billing and staff management.' },
  { icon: 'ri-customer-service-2-line', title: 'Service adviser', description: 'Customer bookings, vehicle check-in and front-of-house activity.' },
  { icon: 'ri-tools-line', title: 'Workshop manager', description: 'Diary planning, technician assignment and workshop oversight.' },
  { icon: 'ri-settings-3-line', title: 'Technician', description: 'Job cards, inspections, findings and time recording.' },
  { icon: 'ri-calculator-line', title: 'Finance user', description: 'Invoices, payments, reporting and financial reconciliation.' },
  { icon: 'ri-eye-line', title: 'Read-only or limited user', description: 'View access to selected information without editing rights.' },
];

const dataCategories = [
  'Customer contact information',
  'Vehicle details and registration',
  'Booking information',
  'Workshop notes',
  'Job-card activity',
  'Quotes and approvals',
  'Invoices and payment status',
  'Uploaded documents or images',
  'User and audit activity',
];

const garageGuidance = [
  'Collect only information needed for a legitimate purpose',
  'Keep records accurate',
  'Restrict access to authorised staff',
  'Avoid placing unnecessary sensitive information in free-text notes',
  'Use suitable retention and deletion procedures',
  'Respond appropriately to customer data requests',
];

export function RolesAndAccessSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Roles and garage access
          </h2>
          <p className="mt-4 text-sm text-foreground-600 leading-relaxed">
            A garage owner or authorised administrator should control which staff members can access different areas of the application.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-4xl mx-auto mb-8">
          {exampleRoles.map((role) => (
            <div
              key={role.title}
              className="bg-background-50 border border-background-200 rounded-xl p-5 hover:border-secondary-200 transition-colors duration-200"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50 mb-3">
                <i className={`${role.icon} text-secondary-600 text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{role.title}</h3>
              <p className="text-xs text-foreground-600 leading-relaxed">{role.description}</p>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-background-100 border border-background-200 rounded-lg p-4">
            <p className="text-xs text-foreground-600 leading-relaxed">
              Available roles and permissions depend on the GarageFlow configuration in use. Access should be reviewed whenever a staff member joins, changes responsibility or leaves.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CustomerVehicleInfoSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-4">
            Customer and vehicle information
          </h2>
          <p className="text-sm text-foreground-600 leading-relaxed text-center max-w-2xl mx-auto mb-10">
            GarageFlow may process operational information depending on how each garage uses the service.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
            {dataCategories.map((cat) => (
              <div
                key={cat}
                className="flex items-center gap-3 bg-background-50 border border-background-200 rounded-lg p-3"
              >
                <i className="ri-checkbox-circle-line text-secondary-500 text-base flex-shrink-0" aria-hidden="true"></i>
                <span className="text-sm text-foreground-700">{cat}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-foreground-500 text-center mb-8">
            The exact information processed depends on how each garage uses the service.
          </p>

          <h3 className="text-lg font-semibold text-foreground-900 font-heading tracking-tight text-center mb-6">
            Good-practice guidance for garages
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto mb-8">
            {garageGuidance.map((item, i) => (
              <div key={i} className="flex items-start gap-3 bg-background-50 border border-background-200 rounded-lg p-4">
                <span className="w-6 h-6 flex items-center justify-center rounded-full bg-secondary-50 text-secondary-700 text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="text-sm text-foreground-700 leading-relaxed">{item}</p>
              </div>
            ))}
          </div>

          <div className="bg-background-50 border border-background-200 rounded-lg p-4 text-center">
            <p className="text-xs text-foreground-500 leading-relaxed">
              This guidance is provided for general information and does not constitute legal advice.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DataResponsibilitiesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-4">
            Data responsibilities
          </h2>
          <p className="text-sm text-foreground-600 leading-relaxed text-center max-w-2xl mx-auto mb-10">
            A clear explanation of who handles what in relation to garage information.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-background-100 border border-background-200 rounded-xl p-6">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-50 mb-4">
                <i className="ri-store-2-line text-secondary-600 text-lg" aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-3">The garage</h3>
              <p className="text-sm text-foreground-600 leading-relaxed">
                The garage decides why and how it uses customer information for its business operations and remains responsible for its own lawful processing, notices, staff practices and retention decisions.
              </p>
            </div>

            <div className="bg-background-100 border border-background-200 rounded-xl p-6">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 mb-4">
                <i className="ri-cloud-line text-primary-600 text-lg" aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-3">GarageFlow</h3>
              <p className="text-sm text-foreground-600 leading-relaxed">
                GarageFlow provides the software used to store and manage information and processes data according to the service arrangements and applicable instructions.
              </p>
            </div>

            <div className="bg-background-100 border border-background-200 rounded-xl p-6">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-accent-50 mb-4">
                <i className="ri-links-line text-accent-600 text-lg" aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-3">Connected providers</h3>
              <p className="text-sm text-foreground-600 leading-relaxed">
                Selected infrastructure, communications or payment providers may process limited information needed to deliver their services.
              </p>
            </div>
          </div>

          <div className="bg-background-100 border border-background-200 rounded-lg p-5 mb-6">
            <p className="text-sm text-foreground-600 leading-relaxed">
              This is a general product explanation, not legal advice. The applicable Privacy Notice, service terms and data-processing arrangements take priority.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/privacy"
              className="text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              Privacy Notice
            </Link>
            <span className="text-foreground-300 text-sm">·</span>
            <Link
              to="/terms"
              className="text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              Terms of Service
            </Link>
            <span className="text-foreground-300 text-sm">·</span>
            <Link
              to="/cookies"
              className="text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}