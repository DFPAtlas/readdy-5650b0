import { Link } from 'react-router-dom';

const fileGuidelines = [
  {
    icon: 'ri-lock-line',
    text: 'Access should be restricted to authorised users.',
  },
  {
    icon: 'ri-link-unlink',
    text: 'Private business documents should not be exposed through permanent public URLs.',
  },
  {
    icon: 'ri-timer-line',
    text: 'Temporary access links should expire where used.',
  },
  {
    icon: 'ri-filter-line',
    text: 'File type and size restrictions should be applied.',
  },
  {
    icon: 'ri-shield-cross-line',
    text: 'Uploaded content should not execute as application code.',
  },
  {
    icon: 'ri-file-warning-line',
    text: 'Staff should avoid uploading unnecessary personal or sensitive information.',
  },
];

const incidentCommunication = [
  {
    icon: 'ri-question-answer-line',
    text: 'What happened',
  },
  {
    icon: 'ri-stack-line',
    text: 'Which services or information were affected',
  },
  {
    icon: 'ri-shield-check-line',
    text: 'What has been contained',
  },
  {
    icon: 'ri-user-voice-line',
    text: 'What users should do',
  },
  {
    icon: 'ri-map-pin-line',
    text: 'Where updates will be published',
  },
];

export function PaymentsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-10">
            Payments and card information
          </h2>

          <div className="bg-background-100 border border-background-200 rounded-xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0 mt-0.5">
                <i className="ri-bank-card-line text-secondary-600 text-sm" aria-hidden="true"></i>
              </div>
              <p className="text-sm text-foreground-700 leading-relaxed">
                Online card payments are handled through the configured payment provider.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0 mt-0.5">
                <i className="ri-delete-back-2-line text-secondary-600 text-sm" aria-hidden="true"></i>
              </div>
              <p className="text-sm text-foreground-700 leading-relaxed">
                GarageFlow should not store raw card numbers or card security codes.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0 mt-0.5">
                <i className="ri-check-double-line text-secondary-600 text-sm" aria-hidden="true"></i>
              </div>
              <p className="text-sm text-foreground-700 leading-relaxed">
                Payment status should be confirmed through trusted provider events.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0 mt-0.5">
                <i className="ri-error-warning-line text-secondary-600 text-sm" aria-hidden="true"></i>
              </div>
              <p className="text-sm text-foreground-700 leading-relaxed">
                Pending or failed payments must remain visibly different from confirmed payments.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0 mt-0.5">
                <i className="ri-arrow-go-back-line text-secondary-600 text-sm" aria-hidden="true"></i>
              </div>
              <p className="text-sm text-foreground-700 leading-relaxed">
                Refunds should require authorised action and reconciliation.
              </p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/payments"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              Learn more about invoicing and payments
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FilesAndDocumentsSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-10">
            Files and documents
          </h2>

          <p className="text-sm text-foreground-600 leading-relaxed text-center mb-8">
            GarageFlow is designed to help garages handle uploaded files responsibly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {fileGuidelines.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 bg-background-50 border border-background-200 rounded-lg p-4"
              >
                <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0 mt-0.5">
                  <i className={`${item.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                </div>
                <p className="text-sm text-foreground-700 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="bg-background-50 border border-background-200 rounded-lg p-4 text-center">
            <p className="text-xs text-foreground-500 leading-relaxed">
              Features such as encryption at rest, malware scanning or automatic retention controls depend on the specific GarageFlow configuration and integrations in use.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServiceResilienceSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-4">
            Availability, backups and recovery
          </h2>
          <p className="text-sm text-foreground-600 leading-relaxed text-center mb-10">
            GarageFlow&apos;s operational planning should include measures to maintain service reliability and data protection.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            {[
              { icon: 'ri-radar-line', label: 'Monitoring' },
              { icon: 'ri-record-circle-line', label: 'Incident recording' },
              { icon: 'ri-save-3-line', label: 'Backup procedures' },
              { icon: 'ri-refresh-line', label: 'Recovery testing' },
              { icon: 'ri-git-branch-line', label: 'Controlled releases' },
              { icon: 'ri-arrow-go-back-line', label: 'Rollback planning' },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center gap-2 bg-background-100 border border-background-200 rounded-lg p-4 text-center"
              >
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-secondary-50">
                  <i className={`${item.icon} text-secondary-600 text-lg`} aria-hidden="true"></i>
                </div>
                <span className="text-xs font-medium text-foreground-800">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              to="/status"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              <i className="ri-bar-chart-line" aria-hidden="true"></i>
              View Service Status
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SecurityReportingSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-4">
            Report a possible security issue
          </h2>
          <p className="text-sm text-foreground-600 leading-relaxed text-center mb-8">
            If you notice something that does not seem right, tell us.
          </p>

          <div className="bg-background-50 border border-background-200 rounded-xl p-6 mb-6">
            <h3 className="text-sm font-semibold text-foreground-900 mb-4">You should report:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                'Suspected unauthorised account access',
                'Unexpected exposure of customer information',
                'A link revealing information it should not',
                'Suspicious emails claiming to be GarageFlow',
                'A possible vulnerability',
                'Incorrect access between garage accounts',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <i className="ri-alert-line text-accent-600 text-sm flex-shrink-0 mt-0.5" aria-hidden="true"></i>
                  <span className="text-sm text-foreground-700">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-background-50 border border-accent-200/60 rounded-lg p-5 mb-6">
            <h3 className="text-sm font-semibold text-foreground-900 mb-3">When reporting, please:</h3>
            <div className="space-y-2">
              {[
                'Select &ldquo;Security concern&rdquo; as the enquiry type',
                'Provide a clear description of what you noticed',
                'Include the affected page or feature',
                'Include the approximate date and time',
                'Remove unnecessary personal information from any screenshots',
                'Do not perform destructive testing on GarageFlow systems',
                'Do not download, alter or share information belonging to another user',
                'Do not publicly disclose an unresolved issue',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <i className="ri-checkbox-circle-line text-secondary-500 text-sm flex-shrink-0 mt-0.5" aria-hidden="true"></i>
                  <span className="text-sm text-foreground-600">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center">
            <Link
              to="/support"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors duration-200 whitespace-nowrap cursor-pointer"
            >
              <i className="ri-shield-user-line" aria-hidden="true"></i>
              Report a Security Concern
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function IncidentCommunicationSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-4">
            Incident communication
          </h2>
          <p className="text-sm text-foreground-600 leading-relaxed text-center mb-10">
            When a confirmed incident affects users, communication should be based on clear and factual information.
          </p>

          <div className="bg-background-100 border border-background-200 rounded-xl p-6 mb-8">
            <div className="space-y-4">
              {incidentCommunication.map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-secondary-50 flex-shrink-0">
                    <i className={`${item.icon} text-secondary-600 text-sm`} aria-hidden="true"></i>
                  </div>
                  <span className="text-sm font-medium text-foreground-800">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/status"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              <i className="ri-bar-chart-line" aria-hidden="true"></i>
              Service Status
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
            <Link
              to="/support"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              <i className="ri-question-answer-line" aria-hidden="true"></i>
              Account-specific questions
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ThirdPartyServicesSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-4">
            Third-party services
          </h2>
          <p className="text-sm text-foreground-600 leading-relaxed text-center mb-10">
            GarageFlow relies on a small number of carefully selected service providers to deliver certain functions.
          </p>

          <div className="bg-background-50 border border-background-200 rounded-xl p-6">
            <p className="text-sm text-foreground-600 leading-relaxed mb-4">
              Selected infrastructure, hosting, authentication, communication and payment providers may process information needed to operate the GarageFlow service. Each provider is subject to its own security practices and data-processing terms.
            </p>
            <p className="text-sm text-foreground-600 leading-relaxed">
              A formal list of sub-processors is maintained as part of the GarageFlow data-processing arrangements. Garages with specific questions about third-party service providers should contact support for current information.
            </p>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/support"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-600 hover:text-secondary-700 transition-colors"
            >
              Ask about third-party providers
              <i className="ri-arrow-right-line" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}