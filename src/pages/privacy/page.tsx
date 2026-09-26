import { useEffect } from 'react';
import { useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import legalIdentity from '@/data/legalIdentity';

// =============================================================================
// Privacy Notice version metadata
// =============================================================================
const NOTICE_VERSION = '2.0';
const EFFECTIVE_DATE = '9 August 2026';
const LAST_UPDATED = '9 August 2026';

// =============================================================================
// Table of contents
// =============================================================================
interface TocItem {
  id: string;
  number: string;
  label: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: 'who-we-are', number: '1', label: 'Who we are' },
  { id: 'when-applies', number: '2', label: 'When this notice applies' },
  { id: 'roles', number: '3', label: 'Our data-protection roles' },
  { id: 'information-collected', number: '4', label: 'Information we collect' },
  { id: 'sources', number: '5', label: 'Where information comes from' },
  { id: 'purposes', number: '6', label: 'How and why we use information' },
  { id: 'garage-data', number: '7', label: 'Garage customer and vehicle data' },
  { id: 'payments', number: '8', label: 'Payments' },
  { id: 'communications', number: '9', label: 'Communications and marketing' },
  { id: 'cookies', number: '10', label: 'Cookies and similar technologies' },
  { id: 'recipients', number: '11', label: 'Who receives information' },
  { id: 'transfers', number: '12', label: 'International transfers' },
  { id: 'retention', number: '13', label: 'Retention' },
  { id: 'security', number: '14', label: 'Security' },
  { id: 'automated', number: '15', label: 'Automated decisions and AI' },
  { id: 'rights', number: '16', label: 'Individual rights' },
  { id: 'requests', number: '17', label: 'Privacy requests and complaints' },
  { id: 'children', number: '18', label: 'Children' },
  { id: 'changes', number: '19', label: 'Changes to this notice' },
  { id: 'contact', number: '20', label: 'Contact details' },
];

// =============================================================================
// Legal contact display helper
// =============================================================================
function LegalContact() {
  const hasAddress = legalIdentity.registeredAddress !== null;
  const hasCompanyNumber = legalIdentity.companyNumber !== null;
  const hasIcoReg = legalIdentity.icoRegistrationNumber !== null;
  const hasPrivacyEmail = legalIdentity.privacyEmail !== null;
  const hasDpo = legalIdentity.dpoAppointed && legalIdentity.dpoEmail !== null;

  return (
    <address className="not-italic text-sm text-foreground-700 leading-relaxed space-y-1">
      <p className="font-semibold text-foreground-900">
        {legalIdentity.legalBusinessName}
        {legalIdentity.legalBusinessName !== legalIdentity.tradingName && (
          <> (trading as {legalIdentity.tradingName})</>
        )}
      </p>
      {hasAddress && <p>{legalIdentity.registeredAddress}</p>}
      {hasCompanyNumber && <p>Company number: {legalIdentity.companyNumber}</p>}
      {hasIcoReg && <p>ICO registration: {legalIdentity.icoRegistrationNumber}</p>}
      {hasPrivacyEmail && (
        <p>
          Privacy enquiries:{' '}
          <a href={`mailto:${legalIdentity.privacyEmail}`} className="text-primary-600 hover:text-primary-700 underline">
            {legalIdentity.privacyEmail}
          </a>
        </p>
      )}
      {hasDpo && (
        <p>
          Data Protection Officer:{' '}
          <a href={`mailto:${legalIdentity.dpoEmail}`} className="text-primary-600 hover:text-primary-700 underline">
            {legalIdentity.dpoEmail}
          </a>
        </p>
      )}
      {!hasDpo && (
        <p className="text-foreground-500 text-xs">No Data Protection Officer has been formally appointed.</p>
      )}
      <p>
        <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">
          GarageFlow Support Centre
        </Link>
      </p>
    </address>
  );
}

// =============================================================================
// Section heading component
// =============================================================================
function SectionHeading({ id, number, label }: TocItem) {
  return (
    <h2
      id={id}
      className="text-lg font-semibold text-foreground-950 font-heading pt-2 mb-4 scroll-mt-28"
    >
      {number}. {label}
    </h2>
  );
}

// =============================================================================
// Mobile TOC dropdown
// =============================================================================
function MobileTOC() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [open]);

  const scrollToSection = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="lg:hidden relative mb-8" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-background-100 border border-background-200 rounded-lg text-sm font-medium text-foreground-900 hover:bg-background-200/70 transition-colors"
        aria-expanded={open}
      >
        <span>Table of contents</span>
        <i className={`ri-arrow-down-s-line text-lg transition-transform duration-200 ${open ? 'rotate-180' : ''}`}></i>
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-background-50 border border-background-200 rounded-lg shadow-lg z-40 max-h-72 overflow-y-auto">
          {TOC_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className="w-full text-left px-4 py-2.5 text-sm text-foreground-700 hover:bg-background-100 hover:text-foreground-950 transition-colors border-b border-background-100 last:border-b-0"
            >
              <span className="text-foreground-400 mr-2">{item.number}.</span>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// Desktop sticky sidebar TOC
// =============================================================================
function DesktopTOC() {
  const [activeId, setActiveId] = useState<string>('who-we-are');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-120px 0px -70% 0px', threshold: 0 },
    );

    TOC_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className="hidden lg:block sticky top-28 w-56 flex-shrink-0 self-start" aria-label="Table of contents">
      <h4 className="text-xs font-semibold text-foreground-400 uppercase tracking-wider mb-3">
        On this page
      </h4>
      <ul className="space-y-0.5">
        {TOC_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => scrollToSection(item.id)}
              className={`w-full text-left text-sm py-1.5 px-2 rounded transition-colors whitespace-nowrap ${
                activeId === item.id
                  ? 'text-primary-600 bg-primary-50 font-medium'
                  : 'text-foreground-600 hover:text-foreground-900 hover:bg-background-100'
              }`}
            >
              {item.number}. {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// =============================================================================
// Purpose / lawful basis table
// =============================================================================
const PURPOSE_ROWS = [
  {
    purpose: 'Responding to enquiries and demo requests',
    information: 'Name, work email, telephone, garage or business name, enquiry details, whether you are an existing customer',
    basis: 'Legitimate interests (responding to business enquiries) or steps requested before entering a contract',
    retention: 'Duration of enquiry handling plus a reasonable period for follow-up and records',
    recipients: 'Support and operations team; hosting provider',
  },
  {
    purpose: 'Reviewing founding applications',
    information: 'Contact details, garage information, workshop details, current workflow, software requirements, consent records, pilot programme answers',
    basis: 'Steps requested before entering a contract; legitimate interests (assessing suitability for the programme)',
    retention: 'Duration of the application process; unsuccessful applications retained for a reasonable period for programme records and improvement',
    recipients: 'GarageFlow founding programme team; hosting provider',
  },
  {
    purpose: 'Creating and managing accounts',
    information: 'Name, work email, garage details, role, permissions, invitation and verification status, sign-in activity',
    basis: 'Contract (account provision and management)',
    retention: 'Duration of the account relationship',
    recipients: 'Authentication and hosting providers',
  },
  {
    purpose: 'Providing the GarageFlow service',
    information: 'All Customer Data entered by the garage, including customer records, vehicle information, workshop bookings, job cards, quotes, invoices, images, documents, stock and payment-status records',
    basis: 'Contract (service provision)',
    retention: 'Duration of the Subscription Term plus any post-termination access period',
    recipients: 'Hosting, database, file storage and payment providers; authorised garage users',
  },
  {
    purpose: 'Managing subscriptions and billing',
    information: 'Subscription plan, billing contact, payment-provider references, invoice records, payment status',
    basis: 'Contract (subscription management); legal obligation (tax and accounting records)',
    retention: 'Duration of the subscription relationship plus legal retention period for financial records',
    recipients: 'Payment provider; hosting provider',
  },
  {
    purpose: 'Processing and reconciling payment status',
    information: 'Payment-provider transaction references, amounts, status, timestamps',
    basis: 'Contract; legitimate interests (accurate financial records and reconciliation)',
    retention: 'Duration of the relevant customer or subscription relationship plus legal retention period',
    recipients: 'Payment provider; hosting provider',
  },
  {
    purpose: 'Sending service messages',
    information: 'Work email, account status, security events, payment notifications, operational updates',
    basis: 'Contract (necessary service communications); legitimate interests (service security and operation)',
    retention: 'Duration of the account relationship',
    recipients: 'Email delivery provider',
  },
  {
    purpose: 'Providing customer support',
    information: 'Support enquiry details, account information, technical context, communications history',
    basis: 'Contract; legitimate interests (resolving issues and improving the service)',
    retention: 'Duration of the support relationship plus a reasonable period for reference and improvement',
    recipients: 'Support and operations team; hosting provider',
  },
  {
    purpose: 'Maintaining security and preventing misuse',
    information: 'IP address, sign-in activity, account events, error logs, security events, audit records',
    basis: 'Legitimate interests (protecting the service, data and users from security threats and misuse); legal obligation for certain security measures',
    retention: 'Duration determined by security requirements, up to the limitation period for relevant claims',
    recipients: 'Hosting and infrastructure providers; security team',
  },
  {
    purpose: 'Meeting tax, accounting and legal duties',
    information: 'Transaction records, invoices, subscription details, billing contact, payment references',
    basis: 'Legal obligation (tax, accounting and regulatory requirements)',
    retention: 'As required by applicable law (typically 6 years for UK financial records)',
    recipients: 'Professional advisers; government authorities where legally required',
  },
  {
    purpose: 'Improving the service',
    information: 'Usage patterns, feature activity, error reports, aggregated and anonymised analytics where available',
    basis: 'Legitimate interests (product improvement and development); you may object to this processing',
    retention: 'Duration determined by analytical relevance; personal identifiers removed where possible',
    recipients: 'Product and engineering team; hosting and analytics infrastructure',
  },
  {
    purpose: 'Sending optional marketing',
    information: 'Work email, name, marketing preferences, consent records',
    basis: 'Consent (where required); legitimate interests (business-to-business marketing where appropriate, with opt-out)',
    retention: 'Until consent is withdrawn or the individual opts out; consent records retained as evidence',
    recipients: 'Email delivery provider',
  },
  {
    purpose: 'Handling privacy requests and complaints',
    information: 'Request details, identity verification information, correspondence, resolution records',
    basis: 'Legal obligation (data-protection compliance); legitimate interests (managing and defending against claims)',
    retention: 'Duration of the request plus a reasonable period for records and any related proceedings',
    recipients: 'Privacy team; professional advisers; regulators where required',
  },
];

// =============================================================================
// Main Privacy Notice Page
// =============================================================================
export default function Privacy() {
  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const hasIcoReg = legalIdentity.icoRegistrationNumber !== null;
  const hasPrivacyEmail = legalIdentity.privacyEmail !== null;

  return (
    <PageLayout>
      {/* Print-only header */}
      <div className="hidden print:block print:mb-8 print:pb-4 print:border-b print:border-gray-300">
        <h1 className="text-xl font-bold">GarageFlow Privacy Notice</h1>
        <p className="text-sm text-gray-600 mt-1">Version {NOTICE_VERSION} — Effective {EFFECTIVE_DATE}</p>
      </div>

      <section className="pt-24 pb-16 md:pt-32 md:pb-20 print:pt-0 print:pb-0">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6 md:mb-8 print:hidden">
            <p className="text-xs font-semibold text-foreground-400 uppercase tracking-wider mb-2">
              Legal
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              GarageFlow Privacy Notice
            </h1>
            <p className="mt-3 text-sm text-foreground-600 max-w-2xl leading-relaxed">
              This notice explains how GarageFlow collects, uses, shares and protects personal
              information when you visit our website, apply for founding access, contact us or use
              the GarageFlow service.
            </p>

            {/* Metadata */}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-foreground-500">
              <span>Effective: {EFFECTIVE_DATE}</span>
              <span>Last updated: {LAST_UPDATED}</span>
              <span>Version: {NOTICE_VERSION}</span>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-medium transition-colors cursor-pointer"
              >
                <i className="ri-printer-line"></i>
                Print
              </button>
            </div>

            {/* Quick links */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <Link to="/cookies" className="text-primary-600 hover:text-primary-700 underline font-medium">
                Cookie Policy
              </Link>
              <Link to="/security" className="text-primary-600 hover:text-primary-700 underline font-medium">
                Security
              </Link>
              <Link to="/terms" className="text-primary-600 hover:text-primary-700 underline font-medium">
                Terms of Service
              </Link>
              <Link to="/support" className="text-primary-600 hover:text-primary-700 underline font-medium">
                Privacy request or complaint
              </Link>
            </div>

            {/* Pre-launch legal review notice — internal only */}
            <div className="mt-3 p-3 bg-background-100 border border-background-300 rounded text-xs text-foreground-500 leading-relaxed">
              <strong>Internal — production launch blocker:</strong> This Privacy Notice has not yet
              been reviewed by a UK data-protection specialist. Several values (registered legal
              name, address, company number, ICO registration, privacy contact email, DPO status,
              and specific retention periods) remain to be confirmed. Do not publish without legal
              approval.
            </div>
          </div>

          {/* Mobile TOC */}
          <MobileTOC />

          <div className="flex gap-10 lg:gap-14">
            {/* Desktop TOC sidebar */}
            <DesktopTOC />

            {/* Main content */}
            <div className="flex-1 min-w-0 max-w-[720px]">
              {/* ============================================================ */}
              {/* Layered summary */}
              {/* ============================================================ */}
              <div className="mb-10 p-5 md:p-6 bg-background-50 border border-background-200 rounded-xl print:hidden">
                <h2 className="text-base font-semibold text-foreground-950 mb-4 font-heading">
                  At a glance
                </h2>
                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="font-semibold text-foreground-900">Who operates GarageFlow?</dt>
                    <dd className="text-foreground-700 mt-0.5">
                      {legalIdentity.legalBusinessName}
                      {legalIdentity.legalBusinessName !== legalIdentity.tradingName && (
                        <> (trading as {legalIdentity.tradingName})</>
                      )}, established in the United Kingdom.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-foreground-900">What information is involved?</dt>
                    <dd className="text-foreground-700 mt-0.5">
                      Account, business-contact, garage, customer, vehicle, workshop, invoice,
                      payment-status, support and technical information — depending on how the
                      service is used.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-foreground-900">Why is it used?</dt>
                    <dd className="text-foreground-700 mt-0.5">
                      To provide the service, manage accounts, respond to enquiries, maintain
                      security, process subscriptions, meet legal obligations and improve the
                      product where lawful.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-foreground-900">Who is it shared with?</dt>
                    <dd className="text-foreground-700 mt-0.5">
                      Authorised garage users and verified service providers where necessary —
                      including hosting, payment processing and email delivery services. More
                      detail is provided in section 11.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-foreground-900">What choices do people have?</dt>
                    <dd className="text-foreground-700 mt-0.5">
                      Privacy rights depend on the information, purpose and lawful basis. Requests
                      can be submitted through the{' '}
                      <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Support Centre</Link>.
                      See sections 16 and 17 for more detail.
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 text-xs text-foreground-500">
                  This summary does not replace the detailed notice below. Please read the full
                  notice to understand how your information is handled.
                </p>
              </div>

              <div className="text-sm text-foreground-700 leading-relaxed space-y-10">
                {/* ============================================================ */}
                {/* 1. Who we are */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="who-we-are" number="1" label="Who we are" />
                  <p className="mb-3">
                    GarageFlow is operated by{' '}
                    <strong>{legalIdentity.legalBusinessName}</strong>
                    {legalIdentity.legalBusinessName !== legalIdentity.tradingName && (
                      <> (trading as {legalIdentity.tradingName})</>
                    )}, established in {legalIdentity.countryOfEstablishment}.
                  </p>
                  <p className="mb-3">
                    For the purposes of UK data-protection law,{' '}
                    {legalIdentity.legalBusinessName} determines how and why personal information
                    is used in the situations described in section 3 below. Where we decide the
                    purpose of processing, we act as a &ldquo;data controller.&rdquo;
                  </p>
                  {!hasIcoReg && (
                    <div className="p-3 bg-background-100 border border-background-300 rounded text-xs text-foreground-500">
                      <strong>Production launch blocker:</strong> ICO registration has not yet been
                      confirmed. If the operator is a data controller, an ICO registration number
                      should be obtained and displayed here before publication.
                    </div>
                  )}
                  {hasPrivacyEmail ? (
                    <p className="mt-3">
                      For privacy enquiries, contact{' '}
                      <a href={`mailto:${legalIdentity.privacyEmail}`} className="text-primary-600 hover:text-primary-700 underline">
                        {legalIdentity.privacyEmail}
                      </a>.
                    </p>
                  ) : (
                    <p className="mt-3">
                      For privacy enquiries, please use the{' '}
                      <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Support Centre</Link>.
                    </p>
                  )}
                </section>

                {/* ============================================================ */}
                {/* 2. When this notice applies */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="when-applies" number="2" label="When this notice applies" />
                  <p className="mb-3">
                    This notice applies when GarageFlow collects, uses or otherwise processes
                    personal information through:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
                    <li>Visits to the GarageFlow public website</li>
                    <li>Founding garage applications submitted through our website</li>
                    <li>Demo booking requests</li>
                    <li>Support enquiries and security reports</li>
                    <li>Account registration, invitations and setup</li>
                    <li>Subscription administration, billing and payment processing</li>
                    <li>Use of the GarageFlow web application by authorised users</li>
                    <li>Customer portal activity (for example, viewing estimates or approving work)</li>
                    <li>Quote, approval and invoice workflows</li>
                    <li>Payment-status tracking and reconciliation</li>
                    <li>Service monitoring, audit records and security activity</li>
                  </ul>
                  <p className="mb-3">
                    This notice also applies where we receive personal information through
                    connected service providers as described in section 5.
                  </p>
                  <div className="p-4 bg-accent-50 border border-accent-200/60 rounded-lg">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Important for garages:</strong> When you use GarageFlow, you may
                      enter information about vehicle owners, staff and other contacts. You should
                      provide your own privacy information to those people explaining how you
                      handle their data. This notice describes what GarageFlow does — it does not
                      replace your own privacy obligations to your customers and employees.
                    </p>
                  </div>
                </section>

                {/* ============================================================ */}
                {/* 3. Our data-protection roles */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="roles" number="3" label="Our data-protection roles" />
                  <p className="mb-4">
                    Under UK data-protection law, GarageFlow&apos;s role depends on the activity.
                  </p>
                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    When GarageFlow is a controller
                  </h3>
                  <p className="mb-3">
                    GarageFlow determines how and why personal information is processed for:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>Website visits and enquiry handling</li>
                    <li>Founding garage applications, demo bookings and support requests</li>
                    <li>Account creation, administration and access management</li>
                    <li>Subscription, billing and payment administration</li>
                    <li>Service security, monitoring and audit</li>
                    <li>Compliance with legal, tax and regulatory obligations</li>
                    <li>Direct marketing sent by GarageFlow (where permitted)</li>
                    <li>Product analytics configured by GarageFlow</li>
                    <li>Handling privacy requests and complaints</li>
                  </ul>
                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    The garage and GarageFlow relationship
                  </h3>
                  <p className="mb-3">
                    When a garage enters customer, vehicle, job-card, invoice or other workshop
                    information into GarageFlow, the garage will commonly decide why that
                    information is processed. GarageFlow processes that information to provide the
                    service under the applicable agreement. In these situations, the garage is
                    likely to be a controller (or acting on behalf of its customer) and GarageFlow
                    is likely to be a processor.
                  </p>
                  <p className="mb-3">
                    The exact roles depend on the specific activity and the agreement between the
                    garage and GarageFlow. This general notice does not replace any
                    data-processing agreement that may be required.
                  </p>
                  <p className="text-foreground-600 text-xs">
                    GarageFlow is not always only a processor or always only a controller. The
                    role is determined by the processing activity.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 4. Information we collect */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="information-collected" number="4" label="Information we collect" />
                  <p className="mb-4">
                    The information GarageFlow collects depends on how you interact with us. We
                    only collect information actually needed for the purposes described in this
                    notice.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Identity and contact information
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1 mb-4">
                    <li>Full name</li>
                    <li>Work email address</li>
                    <li>Telephone number (where provided)</li>
                    <li>Job role or position</li>
                    <li>Business or garage name</li>
                    <li>Communication and marketing preferences</li>
                  </ul>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Account information
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1 mb-4">
                    <li>User identifier</li>
                    <li>Invitation and verification status</li>
                    <li>Linked garage or organisation</li>
                    <li>Role, permissions and access settings</li>
                    <li>Sign-in activity and account-security events</li>
                  </ul>
                  <p className="text-xs text-foreground-500 mb-4">
                    Passwords and authentication credentials are protected using cryptographic
                    hashing. They are not visible to GarageFlow staff.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Garage information
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1 mb-4">
                    <li>Trading name and details</li>
                    <li>Location addresses</li>
                    <li>Services offered</li>
                    <li>Opening hours and workshop settings</li>
                    <li>Staff assignments and permissions</li>
                  </ul>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Customer and vehicle information
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1 mb-4">
                    <li>Vehicle-owner and contact details (entered by the garage)</li>
                    <li>Vehicle registration marks and vehicle details</li>
                    <li>Workshop booking information</li>
                    <li>Service history entered into GarageFlow</li>
                    <li>Workshop notes and technician observations</li>
                    <li>Images and documents uploaded by the garage</li>
                    <li>Quotes, estimates and customer approvals</li>
                    <li>Invoices, payment status and related references</li>
                  </ul>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Financial administration
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1 mb-4">
                    <li>Subscription plan and billing contact</li>
                    <li>Invoice references and amounts</li>
                    <li>Payment-provider customer or transaction references</li>
                    <li>Payment and refund status (not raw card details)</li>
                  </ul>
                  <div className="p-3 bg-accent-50 border border-accent-200/60 rounded-lg mb-4">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Payment card details:</strong> GarageFlow should not store raw
                      payment-card numbers or card security codes (CVV/CVC). Card information is
                      handled by our payment provider through its secure components.
                    </p>
                  </div>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Communications
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1 mb-4">
                    <li>Support messages and enquiry history</li>
                    <li>Demo requests</li>
                    <li>Founding garage application details</li>
                    <li>Feedback and product suggestions</li>
                    <li>Security reports</li>
                    <li>Email delivery status for service and transactional messages</li>
                  </ul>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Technical information
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1">
                    <li>IP address</li>
                    <li>Browser type and device information</li>
                    <li>Access timestamps</li>
                    <li>Page and feature activity within the GarageFlow application</li>
                    <li>Error, security and audit events</li>
                    <li>Cookie and tracking-technology preferences</li>
                  </ul>
                </section>

                {/* ============================================================ */}
                {/* 5. Where information comes from */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="sources" number="5" label="Where information comes from" />
                  <p className="mb-3">
                    Personal information may come from several sources, depending on the
                    relationship:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5">
                    <li>
                      <strong>Directly from individuals:</strong> when you fill in a form on our
                      website, apply to the Founding Programme, request a demo, contact support,
                      create an account or use the GarageFlow service.
                    </li>
                    <li>
                      <strong>From your employer or garage administrator:</strong> when a garage
                      manager or administrator creates a staff account, assigns roles or enters
                      your contact details as an Authorised User.
                    </li>
                    <li>
                      <strong>From vehicle owners and customers:</strong> when a garage shares a
                      customer link, a vehicle owner views an estimate or approves work through
                      the customer portal.
                    </li>
                    <li>
                      <strong>From connected providers:</strong> including Stripe for payment
                      transaction references and status, Xero for accounting connections (in
                      founding beta), and the AI receptionist provider for call-handling data.
                    </li>
                    <li>
                      <strong>System-generated records:</strong> including sign-in activity, error
                      and security events, feature usage and audit logs generated through normal
                      use of the service.
                    </li>
                  </ul>
                  <p className="mt-3 text-foreground-600">
                    GarageFlow does not buy or license personal-data lists from third-party data
                    brokers.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 6. How and why we use information — purpose table */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="purposes" number="6" label="How and why we use information" />
                  <p className="mb-4">
                    The table below explains the purposes for which GarageFlow processes personal
                    information, the types of information involved, the lawful basis, the general
                    retention approach and who may receive the information.
                  </p>
                  <p className="mb-4">
                    UK data-protection law requires us to have a lawful basis for each processing
                    activity. The bases we rely on are:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1 mb-4">
                    <li>
                      <strong>Contract:</strong> processing is necessary to perform a contract
                      with you or to take steps you have asked for before entering a contract.
                    </li>
                    <li>
                      <strong>Legal obligation:</strong> processing is necessary to comply with a
                      legal duty.
                    </li>
                    <li>
                      <strong>Legitimate interests:</strong> processing is necessary for our
                      legitimate interests or those of a third party, provided those interests
                      are not overridden by your rights and interests. Where we rely on
                      legitimate interests, you may object — see section 16.
                    </li>
                    <li>
                      <strong>Consent:</strong> you have given clear permission for a specific
                      purpose. You may withdraw consent at any time — see section 16.
                    </li>
                  </ul>

                  {/* Responsive table */}
                  <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
                    <div className="min-w-[700px]">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-background-100 text-left">
                            <th className="p-3 border border-background-200 font-semibold text-foreground-900 w-[20%]">
                              Purpose
                            </th>
                            <th className="p-3 border border-background-200 font-semibold text-foreground-900 w-[20%]">
                              Information used
                            </th>
                            <th className="p-3 border border-background-200 font-semibold text-foreground-900 w-[15%]">
                              Lawful basis
                            </th>
                            <th className="p-3 border border-background-200 font-semibold text-foreground-900 w-[20%]">
                              Retention approach
                            </th>
                            <th className="p-3 border border-background-200 font-semibold text-foreground-900 w-[25%]">
                              Who may receive it
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {PURPOSE_ROWS.map((row, i) => (
                            <tr key={i} className={i % 2 === 0 ? 'bg-background-50' : ''}>
                              <td className="p-3 border border-background-200 text-foreground-800 align-top">
                                {row.purpose}
                              </td>
                              <td className="p-3 border border-background-200 text-foreground-700 align-top text-xs leading-relaxed">
                                {row.information}
                              </td>
                              <td className="p-3 border border-background-200 text-foreground-700 align-top text-xs">
                                {row.basis}
                              </td>
                              <td className="p-3 border border-background-200 text-foreground-700 align-top text-xs leading-relaxed">
                                {row.retention}
                              </td>
                              <td className="p-3 border border-background-200 text-foreground-700 align-top text-xs leading-relaxed">
                                {row.recipients}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="mt-4 p-4 bg-accent-50 border border-accent-200/60 rounded-lg">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Marketing consent is separate from service terms.</strong>{' '}
                      Accepting our Terms of Service does not mean you consent to marketing.
                      Marketing consent is optional, does not affect your access to the service and
                      can be withdrawn at any time — as easily as it was given.
                    </p>
                  </div>
                </section>

                {/* ============================================================ */}
                {/* 7. Garage customer and vehicle data */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="garage-data" number="7" label="Garage customer and vehicle data" />
                  <p className="mb-3">
                    When a garage uses GarageFlow, it may enter information about its customers,
                    vehicle owners and other contacts. The garage is responsible for:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>Having an appropriate lawful basis for processing that information</li>
                    <li>Providing suitable privacy information to the people concerned</li>
                    <li>Entering only the information that is necessary</li>
                    <li>Keeping records accurate and up to date</li>
                    <li>Managing staff access and permissions appropriately</li>
                    <li>Responding to privacy requests from its customers and staff</li>
                    <li>Applying appropriate retention rules to records it controls</li>
                  </ul>
                  <p className="mb-3">
                    Where GarageFlow processes that information to provide the service under the
                    garage&apos;s instructions, we do so in accordance with the applicable service
                    agreement and our contractual obligations.
                  </p>
                  <div className="p-4 bg-accent-50 border border-accent-200/60 rounded-lg">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Please be careful with free-text fields.</strong> Workshop notes,
                      job-card comments and other free-text areas should not contain unnecessary
                      special-category data (such as health information), financial details beyond
                      what is needed, or information about criminal offences — unless you have a
                      clear lawful basis for entering that information.
                    </p>
                  </div>
                </section>

                {/* ============================================================ */}
                {/* 8. Payments */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="payments" number="8" label="Payments" />
                  <p className="mb-3">
                    Subscription payments and garage customer card payments are processed through
                    Stripe, our configured payment provider.
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>
                      Card information is entered into Stripe&apos;s secure payment interface — it is
                      not handled or stored by GarageFlow servers.
                    </li>
                    <li>
                      GarageFlow receives limited references and status information from Stripe
                      that are needed for the workflow — such as transaction references, payment
                      status, amounts and timestamps.
                    </li>
                    <li>
                      Stripe acts under its own privacy notice for some elements of payment
                      processing. You should review Stripe&apos;s privacy policy to understand how
                      your payment data is handled.
                    </li>
                    <li>
                      Pending, failed, disputed or refunded payments remain different from
                      confirmed payments. The payment provider&apos;s status is authoritative.
                    </li>
                  </ul>
                  <p>
                    For more information, see our{' '}
                    <Link to="/payments" className="text-primary-600 hover:text-primary-700 underline">Payments page</Link>.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 9. Communications and marketing */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="communications" number="9" label="Communications and marketing" />
                  <p className="mb-4">
                    GarageFlow may send different types of messages, depending on your
                    relationship with us.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Service messages
                  </h3>
                  <p className="mb-3">
                    Necessary messages about your account, security, payments, service incidents
                    and important operational changes. You cannot opt out of these messages while
                    you hold an active account because they are essential to the service.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Product communication
                  </h3>
                  <p className="mb-3">
                    Support replies, onboarding messages, responses to demo requests, and
                    information relating to your Founding Programme application. These are
                    sent in connection with your enquiry or account relationship.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Marketing
                  </h3>
                  <p className="mb-4">
                    Optional promotional messages about GarageFlow products, features and offers.
                    Marketing messages are only sent where we have the appropriate permission or
                    another lawful basis. Every marketing email includes an unsubscribe link. You
                    can also update your preferences through your Account settings or by contacting
                    support.
                  </p>
                  <p className="text-foreground-600 text-xs">
                    Opting out of marketing does not prevent service messages. GarageFlow does not
                    currently send SMS or telephone marketing.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 10. Cookies and similar technologies */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="cookies" number="10" label="Cookies and similar technologies" />
                  <p className="mb-3">
                    The GarageFlow website and application may use cookies and similar
                    technologies for the following purposes:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
                    <li>
                      <strong>Strictly necessary:</strong> essential cookies required for the
                      website and application to function — including authentication, security,
                      session management and load balancing.
                    </li>
                    <li>
                      <strong>Preferences:</strong> cookies that remember choices you make, such
                      as display preferences and cookie consent settings.
                    </li>
                    <li>
                      <strong>Analytics:</strong> where enabled, cookies that help us understand
                      how visitors and users interact with the service so we can improve it.
                    </li>
                  </ul>
                  <p className="mb-3">
                    Full details — including individual cookie names, durations and how to manage
                    your preferences — are available in our{' '}
                    <Link to="/cookies" className="text-primary-600 hover:text-primary-700 underline">Cookie Policy</Link>.
                  </p>
                  <p className="text-foreground-600 text-xs">
                    Non-essential technologies (such as analytics or marketing cookies) are not
                    set without your consent where required.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 11. Who receives information */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="recipients" number="11" label="Who receives information" />
                  <p className="mb-4">
                    GarageFlow does not sell personal information. We may share information with
                    the following categories of recipient where necessary for the purposes
                    described in this notice.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Service providers
                  </h3>
                  <div className="space-y-4 mb-4">
                    <div className="p-4 bg-background-50 border border-background-200 rounded-lg">
                      <p className="font-semibold text-foreground-900 text-sm">Supabase</p>
                      <p className="text-xs text-foreground-600 mt-1">
                        Hosting, database, authentication and file-storage infrastructure.
                        Personal information including account data, garage records, customer
                        information and uploaded files is stored on Supabase infrastructure.
                      </p>
                    </div>
                    <div className="p-4 bg-background-50 border border-background-200 rounded-lg">
                      <p className="font-semibold text-foreground-900 text-sm">Stripe</p>
                      <p className="text-xs text-foreground-600 mt-1">
                        Payment processing for subscriptions and garage customer card payments.
                        Stripe receives payment information through its secure interface and
                        returns transaction references and status to GarageFlow. Stripe acts under
                        its own privacy notice for elements of payment processing.
                      </p>
                    </div>
                    <div className="p-4 bg-background-50 border border-background-200 rounded-lg">
                      <p className="font-semibold text-foreground-900 text-sm">Resend</p>
                      <p className="text-xs text-foreground-600 mt-1">
                        Email delivery for service messages, transactional notifications and
                        optional marketing communications. Resend processes recipient email
                        addresses, message content and delivery-status information.
                      </p>
                    </div>
                    <div className="p-4 bg-background-50 border border-background-200 rounded-lg">
                      <p className="font-semibold text-foreground-900 text-sm">AI Receptionist provider</p>
                      <p className="text-xs text-foreground-600 mt-1">
                        Call-handling, transcription and AI-assisted call-summary generation for
                        garages that enable the AI Receptionist add-on. The provider processes
                        call audio, caller telephone numbers and generated summaries.
                      </p>
                    </div>
                    <div className="p-4 bg-background-50 border border-background-200 rounded-lg">
                      <p className="font-semibold text-foreground-900 text-sm">Xero</p>
                      <p className="text-xs text-foreground-600 mt-1">
                        Accounting integration for participating founding garages. When a garage
                        connects Xero, customer records, invoice references, VAT totals and
                        payment-status information may be exchanged as configured by the garage.
                        This integration is currently in founding beta.
                      </p>
                    </div>
                  </div>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Authorised garage users
                  </h3>
                  <p className="mb-4">
                    Within a garage, personal information (such as customer records, vehicle
                    details and workshop information) is accessible to staff members with
                    appropriate permissions set by the garage administrator.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Other recipients
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1.5">
                    <li>
                      <strong>Professional advisers:</strong> lawyers, accountants and auditors
                      where necessary for legal, regulatory or business purposes.
                    </li>
                    <li>
                      <strong>Government, regulators and law enforcement:</strong> where we are
                      legally required to disclose information — for example, to HMRC, the
                      Information Commissioner&apos;s Office, or law enforcement authorities.
                    </li>
                    <li>
                      <strong>Business transfers:</strong> in connection with a merger,
                      acquisition, reorganisation or sale of assets, personal information may be
                      disclosed to the prospective or actual buyer under appropriate
                      confidentiality protections.
                    </li>
                  </ul>
                </section>

                {/* ============================================================ */}
                {/* 12. International transfers */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="transfers" number="12" label="International transfers" />
                  <p className="mb-4">
                    GarageFlow uses service providers that may process personal information
                    outside the United Kingdom, including in the European Economic Area and the
                    United States.
                  </p>
                  <p className="mb-3">
                    Where personal information is transferred outside the UK, we put in place
                    appropriate safeguards as required by UK data-protection law. Depending on the
                    transfer, these may include:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>UK adequacy regulations (where the destination country has been assessed as providing an adequate level of protection)</li>
                    <li>The UK International Data Transfer Agreement (IDTA)</li>
                    <li>The UK Addendum to the EU-approved standard contractual clauses (SCCs)</li>
                    <li>Another lawful transfer mechanism under UK GDPR</li>
                  </ul>
                  <p className="mb-3">
                    You may request information about the specific safeguards that apply to your
                    personal information by contacting us through the{' '}
                    <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Support Centre</Link>.
                  </p>
                  <div className="p-3 bg-background-100 border border-background-300 rounded text-xs text-foreground-500">
                    <strong>Production launch blocker:</strong> The specific hosting regions for
                    Supabase, Resend, Stripe and the AI receptionist provider, and the applicable
                    transfer mechanisms for any UK-to-third-country transfers, must be confirmed
                    and documented before publication. Do not claim that all data remains in the
                    UK unless infrastructure and every provider confirm that.
                  </div>
                </section>

                {/* ============================================================ */}
                {/* 13. Retention */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="retention" number="13" label="Retention" />
                  <p className="mb-4">
                    GarageFlow retains personal information only for as long as necessary for the
                    purposes described in this notice, or as required by law. The specific
                    retention period depends on the type of information and the purpose.
                  </p>
                  <div className="space-y-3 mb-4">
                    {[
                      { category: 'Public enquiries and demo requests', period: 'Duration of enquiry handling plus a reasonable period for follow-up and record-keeping.' },
                      { category: 'Unsuccessful founding applications', period: 'Retained for a reasonable period for programme records and service improvement. Exact period to be confirmed.' },
                      { category: 'Active account records', period: 'Retained for the duration of the account relationship.' },
                      { category: 'Garage operational data', period: 'Retained for the Subscription Term and any agreed post-termination access period.' },
                      { category: 'Subscription and tax records', period: 'Retained for the period required by UK tax and accounting law (typically six years from the end of the relevant financial period).' },
                      { category: 'Support tickets and communications', period: 'Retained for the duration of the support relationship plus a reasonable period for reference.' },
                      { category: 'Security and audit logs', period: 'Retained according to security requirements, up to the limitation period for relevant legal claims.' },
                      { category: 'Marketing preferences and consent records', period: 'Consent records retained while valid and for a reasonable period after withdrawal as evidence of compliance.' },
                      { category: 'Payment transaction references', period: 'Retained alongside the related financial records for the legal retention period.' },
                      { category: 'Deleted or closed accounts', period: 'Core account information may be retained for a limited period after closure before deletion. Certain records (such as financial and audit data) are retained for legal and security purposes.' },
                      { category: 'Backup copies', period: 'Backup data is retained according to a rotation schedule and securely deleted when the backup cycle completes.' },
                    ].map((item) => (
                      <div key={item.category} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 p-3 bg-background-50 border border-background-200 rounded-lg">
                        <span className="font-semibold text-foreground-900 text-sm sm:w-52 flex-shrink-0">{item.category}</span>
                        <span className="text-sm text-foreground-700">{item.period}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mb-3">
                    Where no fixed retention period is specified, GarageFlow uses these criteria
                    to determine how long information is kept:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1">
                    <li>Duration of the customer or user relationship</li>
                    <li>Whether the information is needed to provide the service</li>
                    <li>Legal, tax or regulatory obligations</li>
                    <li>Security and audit requirements</li>
                    <li>Applicable limitation periods for legal claims</li>
                    <li>User or customer instructions</li>
                    <li>Backup rotation and deletion cycles</li>
                  </ul>
                  <div className="mt-4 p-3 bg-background-100 border border-background-300 rounded text-xs text-foreground-500">
                    <strong>Production launch blocker:</strong> Several retention periods above
                    use criteria-based language. Where UK law, commercial policy or the
                    data-processing agreement requires fixed periods, those periods must be
                    confirmed, documented and applied before launch.
                  </div>
                </section>

                {/* ============================================================ */}
                {/* 14. Security */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="security" number="14" label="Security" />
                  <p className="mb-3">
                    GarageFlow implements organisational and technical measures designed to
                    protect personal information against unauthorised access, alteration,
                    disclosure or destruction. These include:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>Authentication controls to verify user identity</li>
                    <li>Role-based access — users can only access information their role permits</li>
                    <li>Garage-level data separation so that garages cannot access each other&apos;s records</li>
                    <li>Restricted administrative access with audit logging</li>
                    <li>Encrypted connections for data in transit (HTTPS/TLS)</li>
                    <li>Protected integration endpoints with server-side secret storage</li>
                    <li>Private file access — uploaded files are not publicly accessible by default</li>
                    <li>Backup and recovery procedures</li>
                    <li>Incident management processes</li>
                  </ul>
                  <p className="mb-3">
                    However, no online service can guarantee complete security. You also play an
                    important role: keep your credentials secure, use strong passwords, log out of
                    shared devices and report any suspected security issues promptly.
                  </p>
                  <p>
                    For a more detailed overview of our security approach, please read our{' '}
                    <Link to="/security" className="text-primary-600 hover:text-primary-700 underline">Security page</Link>.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 15. Automated decisions and AI */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="automated" number="15" label="Automated decisions and AI" />
                  <p className="mb-4">
                    GarageFlow does not currently make decisions based solely on automated
                    processing (including profiling) that produce legal effects concerning
                    individuals or similarly significantly affect them.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    AI-assisted features
                  </h3>
                  <p className="mb-3">
                    GarageFlow includes an optional AI Receptionist add-on. When enabled by a
                    garage, this feature:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
                    <li>Answers incoming calls and identifies itself as an AI working for the garage</li>
                    <li>Collects caller details and the reason for the call</li>
                    <li>Generates an internal summary for garage staff to review</li>
                    <li>May create draft booking requests, which garage staff review and confirm</li>
                    <li>Does not make final booking decisions, diagnostic conclusions or repair recommendations without human review</li>
                  </ul>
                  <p className="mb-3">
                    Call audio and generated summaries are processed by the AI Receptionist
                    provider. Garage staff should review AI-generated summaries and booking
                    suggestions before acting on them. The AI is designed to escalate calls
                    involving safety concerns to garage staff.
                  </p>
                  <p className="mb-3">
                    GarageFlow does not use Customer Data entered by garages to train general
                    AI models.
                  </p>
                  <p className="text-foreground-600 text-xs">
                    If you believe an AI-assisted output has produced an inaccurate or unfair
                    result, you can raise it through the{' '}
                    <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Support Centre</Link>.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 16. Individual rights */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="rights" number="16" label="Individual rights" />
                  <p className="mb-4">
                    Under UK data-protection law, individuals have rights regarding their personal
                    information. These rights depend on the circumstances and the lawful basis for
                    processing. Not all rights apply in every situation.
                  </p>
                  <div className="space-y-3 mb-4">
                    {[
                      { right: 'Access', desc: 'You may request a copy of the personal information GarageFlow holds about you, together with information about how it is processed.' },
                      { right: 'Correction', desc: 'You may ask us to correct inaccurate or incomplete personal information. Many account details can also be updated directly through your Account settings.' },
                      { right: 'Erasure', desc: 'You may ask us to delete personal information in certain circumstances — for example, where the information is no longer needed for the purpose it was collected, or where you have withdrawn consent. This right is not absolute: we may need to retain certain information to comply with legal obligations.' },
                      { right: 'Restriction', desc: 'You may ask us to restrict processing in certain circumstances — for example, while we verify the accuracy of information you have challenged.' },
                      { right: 'Objection', desc: 'You have the right to object to processing based on legitimate interests. Where we rely on legitimate interests as the lawful basis, we will stop processing unless we can demonstrate compelling legitimate grounds that override your interests, rights and freedoms, or where the processing is needed for legal claims. You also have an absolute right to object to direct marketing at any time.' },
                      { right: 'Data portability', desc: 'Where processing is based on consent or a contract and is carried out by automated means, you may request your information in a structured, commonly used and machine-readable format.' },
                      { right: 'Withdraw consent', desc: 'Where processing is based on your consent, you may withdraw that consent at any time. Withdrawal does not affect the lawfulness of processing carried out before withdrawal.' },
                      { right: 'Automated decisions', desc: 'You have rights relating to decisions based solely on automated processing that have legal or similarly significant effects. As described in section 15, GarageFlow does not currently make such decisions.' },
                      { right: 'Complain to the ICO', desc: 'You have the right to lodge a complaint with the UK Information Commissioner\'s Office (ICO). See section 17 for contact details.' },
                    ].map((item) => (
                      <div key={item.right} className="p-4 bg-background-50 border border-background-200 rounded-lg">
                        <p className="font-semibold text-foreground-900 text-sm mb-1">{item.right}</p>
                        <p className="text-sm text-foreground-700 leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 bg-accent-50 border border-accent-200/70 rounded-lg">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Your right to object — brought clearly to your attention.</strong>{' '}
                      Where we process your personal information based on legitimate interests
                      (see the table in section 6), you have the right to object to that
                      processing. You also have an absolute right to object to direct marketing
                      at any time. To exercise your right to object, contact us through the{' '}
                      <Link to="/support" className="text-accent-700 hover:text-accent-800 underline font-medium">Support Centre</Link>.
                    </p>
                  </div>
                  <p className="mt-4 text-sm text-foreground-600">
                    We may need to verify your identity before fulfilling a rights request. We
                    will respond within the period required by law — normally one month, which may
                    be extended by up to two further months for complex or numerous requests.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 17. Privacy requests and complaints */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="requests" number="17" label="Privacy requests and complaints" />
                  <div className="p-5 bg-background-50 border border-background-200 rounded-xl mb-4">
                    <h3 className="text-base font-semibold text-foreground-950 mb-3">
                      Make a privacy request or complaint
                    </h3>
                    <p className="text-sm text-foreground-700 mb-4">
                      To exercise any of your data-protection rights or to raise a concern about
                      how your personal information has been handled, please contact us through the
                      GarageFlow Support Centre.
                    </p>
                    <Link
                      to="/support"
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-shield-check-line"></i>
                      Contact the Privacy Team
                    </Link>
                    <p className="mt-3 text-xs text-foreground-500">
                      When submitting your request, please select &ldquo;Privacy or data request&rdquo;
                      as the enquiry type. We may need to verify your identity.
                    </p>
                  </div>

                  <p className="mb-3">
                    You may use this route to make a request or complaint concerning:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1 mb-4">
                    <li>Access to your personal information</li>
                    <li>Correction of inaccurate data</li>
                    <li>Erasure of your information</li>
                    <li>Restriction of processing</li>
                    <li>Objection to processing (including direct marketing)</li>
                    <li>Data portability</li>
                    <li>Marketing preferences</li>
                    <li>How your personal information has been handled</li>
                  </ul>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Our complaint-handling process
                  </h3>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>Your complaint will be acknowledged within the legally required period.</li>
                    <li>It will be investigated appropriately and fairly.</li>
                    <li>The outcome will be communicated to you without undue delay.</li>
                    <li>A record of the complaint and our response may be retained for compliance and improvement purposes.</li>
                  </ul>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Your right to complain to the ICO
                  </h3>
                  <p className="mb-3">
                    If you are dissatisfied with our response, or if you prefer to raise your
                    concern directly with the regulator, you have the right to lodge a complaint
                    with the UK Information Commissioner&apos;s Office (ICO).
                  </p>
                  <div className="p-4 bg-background-50 border border-background-200 rounded-lg">
                    <p className="text-sm text-foreground-700 leading-relaxed">
                      <strong>Information Commissioner&apos;s Office</strong><br />
                      Wycliffe House, Water Lane, Wilmslow, Cheshire SK9 5AF<br />
                      Telephone: 0303 123 1113<br />
                      Website:{' '}
                      <a
                        href="https://ico.org.uk/make-a-complaint/"
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="text-primary-600 hover:text-primary-700 underline"
                      >
                        ico.org.uk/make-a-complaint
                      </a>
                    </p>
                  </div>
                </section>

                {/* ============================================================ */}
                {/* 18. Children */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="children" number="18" label="Children" />
                  <p className="mb-3">
                    GarageFlow is a business workshop-management service designed for garages,
                    workshops and their authorised business users. The service is not directed at
                    children and we do not knowingly collect personal information from children
                    through our public website or marketing activities.
                  </p>
                  <p>
                    However, a garage may lawfully enter a vehicle owner&apos;s or contact&apos;s details
                    into GarageFlow, and those records could relate to a person under 18. Garages
                    should avoid entering children&apos;s personal information unless it is necessary
                    for the service being provided and the garage has a lawful basis for doing so.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 19. Changes to this notice */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="changes" number="19" label="Changes to this notice" />
                  <p className="mb-3">
                    This Privacy Notice may be updated from time to time — for example, when our
                    services, service providers, data-processing activities or the law changes.
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
                    <li>The version number and effective date at the top of this page will be updated when changes are made.</li>
                    <li>Material changes will be communicated to active account holders through the Service or by email.</li>
                    <li>Where appropriate, previous versions will be retained internally or made available on request.</li>
                    <li>We will not apply changes retrospectively without a lawful basis.</li>
                  </ul>
                  <p>
                    Please check this page periodically to stay informed about how we handle
                    personal information.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 20. Contact details */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="contact" number="20" label="Contact details" />
                  <p className="mb-4">
                    If you have questions about this Privacy Notice or wish to exercise your
                    data-protection rights, please contact us using the details below.
                  </p>
                  <LegalContact />
                  {!hasIcoReg && (
                    <div className="mt-4 p-3 bg-background-100 border border-background-300 rounded text-xs text-foreground-500 leading-relaxed">
                      <strong>Production launch blocker:</strong> ICO registration has not yet been
                      confirmed. If the operator is a data controller, an ICO registration number
                      should be obtained and displayed. A dedicated privacy contact email is also
                      required before launch.
                    </div>
                  )}
                </section>
              </div>

              {/* ============================================================ */}
              {/* Legal review notice */}
              {/* ============================================================ */}
              <div className="mt-12 p-5 bg-accent-50 border border-accent-200/70 rounded-lg print:hidden">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="ri-information-line text-accent-600 text-lg"></i>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-accent-900 mb-1">
                      This Privacy Notice requires final UK data-protection review before production launch
                    </p>
                    <p className="text-sm text-accent-800 leading-relaxed">
                      This notice has been drafted to reflect the GarageFlow platform as it
                      actually operates. However, several values — including the registered legal
                      entity name, registered address, ICO registration number, privacy contact
                      email, DPO status, specific retention periods and international transfer
                      mechanisms — must be confirmed and reviewed by a UK data-protection
                      specialist before publication. GarageFlow does not provide legal advice,
                      and this notice should not be published without professional review.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Print styles */}
      <style>{`
        @media print {
          header, footer, nav, .print\\:hidden {
            display: none !important;
          }
          body {
            font-size: 11pt;
            line-height: 1.6;
            color: #000;
          }
          h1 { font-size: 16pt; }
          h2 { font-size: 13pt; }
          h3 { font-size: 11.5pt; }
          a { color: #000; text-decoration: none; }
          .print\\:block { display: block !important; }
          table { font-size: 9pt; }
        }
      `}</style>
    </PageLayout>
  );
}