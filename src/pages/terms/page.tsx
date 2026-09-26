import { useEffect } from 'react';
import { useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import legalIdentity from '@/data/legalIdentity';

// =============================================================================
// Terms version metadata
// =============================================================================
const TERMS_VERSION = '1.0';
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
  { id: 'about', number: '1', label: 'About these Terms' },
  { id: 'definitions', number: '2', label: 'Definitions' },
  { id: 'eligibility', number: '3', label: 'Business eligibility and authority' },
  { id: 'applications', number: '4', label: 'Applications and account creation' },
  { id: 'founding', number: '5', label: 'Founding programme' },
  { id: 'subscription', number: '6', label: 'Subscription and charges' },
  { id: 'licence', number: '7', label: 'Licence and authorised users' },
  { id: 'customer-responsibilities', number: '8', label: 'Customer responsibilities' },
  { id: 'acceptable-use', number: '9', label: 'Acceptable use' },
  { id: 'customer-data', number: '10', label: 'Customer data and privacy' },
  { id: 'third-party-services', number: '11', label: 'Third-party services' },
  { id: 'garage-payments', number: '12', label: 'Garage payments and end customers' },
  { id: 'availability', number: '13', label: 'Availability, maintenance and support' },
  { id: 'intellectual-property', number: '14', label: 'Intellectual property' },
  { id: 'confidentiality', number: '15', label: 'Confidentiality' },
  { id: 'suspension', number: '16', label: 'Suspension and termination' },
  { id: 'data-after-termination', number: '17', label: 'Data access after termination' },
  { id: 'warranties', number: '18', label: 'Warranties and disclaimers' },
  { id: 'liability', number: '19', label: 'Liability' },
  { id: 'changes', number: '20', label: 'Changes to the service or Terms' },
  { id: 'general', number: '21', label: 'General legal provisions' },
  { id: 'governing-law', number: '22', label: 'Governing law and disputes' },
  { id: 'contact', number: '23', label: 'Contact details' },
];

// =============================================================================
// Legal contact display helper
// =============================================================================
function LegalContact() {
  const hasAddress = legalIdentity.registeredAddress !== null;
  const hasCompanyNumber = legalIdentity.companyNumber !== null;
  const hasVatNumber = legalIdentity.vatNumber !== null;
  const hasContactEmail = legalIdentity.contactEmail !== null;

  return (
    <address className="not-italic text-sm text-foreground-700 leading-relaxed space-y-1">
      <p className="font-semibold text-foreground-900">
        {legalIdentity.legalBusinessName}
        {legalIdentity.legalBusinessName !== legalIdentity.tradingName && (
          <> (trading as {legalIdentity.tradingName})</>
        )}
      </p>
      {hasAddress && <p>{legalIdentity.registeredAddress}</p>}
      {hasCompanyNumber && (
        <p>Company number: {legalIdentity.companyNumber}</p>
      )}
      {hasVatNumber && (
        <p>VAT number: {legalIdentity.vatNumber}</p>
      )}
      {hasContactEmail && (
        <p>
          Email:{' '}
          <a
            href={`mailto:${legalIdentity.contactEmail}`}
            className="text-primary-600 hover:text-primary-700 underline"
          >
            {legalIdentity.contactEmail}
          </a>
        </p>
      )}
      <p>
        <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">
          GarageFlow Support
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
  const [activeId, setActiveId] = useState<string>('about');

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
// Main Terms Page
// =============================================================================
export default function Terms() {
  // Print handler
  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return (
    <PageLayout>
      {/* Print-only header */}
      <div className="hidden print:block print:mb-8 print:pb-4 print:border-b print:border-gray-300">
        <h1 className="text-xl font-bold">GarageFlow Terms of Service</h1>
        <p className="text-sm text-gray-600 mt-1">Version {TERMS_VERSION} — Effective {EFFECTIVE_DATE}</p>
      </div>

      <section className="pt-24 pb-16 md:pt-32 md:pb-20 print:pt-0 print:pb-0">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6 md:mb-8 print:hidden">
            <p className="text-xs font-semibold text-foreground-400 uppercase tracking-wider mb-2">
              Legal
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              GarageFlow Terms of Service
            </h1>
            <p className="mt-3 text-sm text-foreground-600 max-w-2xl leading-relaxed">
              These Terms govern business access to and use of GarageFlow. Please read them carefully
              before applying for, subscribing to or using the service.
            </p>

            {/* Metadata */}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-foreground-500">
              <span>Effective: {EFFECTIVE_DATE}</span>
              <span>Last updated: {LAST_UPDATED}</span>
              <span>Version: {TERMS_VERSION}</span>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-medium transition-colors cursor-pointer"
              >
                <i className="ri-printer-line"></i>
                Download or print
              </button>
            </div>

            {/* Business use notice */}
            <div className="mt-5 p-4 bg-accent-50 border border-accent-200/60 rounded-lg">
              <p className="text-sm text-accent-900 leading-relaxed">
                <strong>Important:</strong> GarageFlow is intended for business use by garages,
                workshops and authorised business users. If you are acting as a consumer, contact us
                before purchasing a subscription.
              </p>
            </div>

            {/* Pre-launch legal review notice — internal only */}
            <div className="mt-3 p-3 bg-background-100 border border-background-300 rounded text-xs text-foreground-500 leading-relaxed">
              <strong>Internal — production launch blocker:</strong> These Terms have not yet been
              reviewed by a UK solicitor. Several legal-identity values (registered company name,
              company number, registered address, contact email, confirmed jurisdiction, and
              liability cap) remain to be confirmed. Do not publish without legal approval.
            </div>
          </div>

          {/* Mobile TOC */}
          <MobileTOC />

          <div className="flex gap-10 lg:gap-14">
            {/* Desktop TOC sidebar */}
            <DesktopTOC />

            {/* Main content */}
            <div className="flex-1 min-w-0 max-w-[720px]">
              <div className="text-sm text-foreground-700 leading-relaxed space-y-10">

                {/* ================================================================ */}
                {/* 1. About these Terms */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="about" number="1" label="About these Terms" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      These Terms of Service (&ldquo;Terms&rdquo;) form a legal agreement between{' '}
                      <strong>{legalIdentity.legalBusinessName}</strong>
                      {legalIdentity.legalBusinessName !== legalIdentity.tradingName && (
                        <> (trading as {legalIdentity.tradingName})</>
                      )}{' '}
                      (&ldquo;GarageFlow&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;)
                      and the business entity or person (&ldquo;Customer&rdquo;, &ldquo;you&rdquo;,
                      &ldquo;your&rdquo;) that applies for, subscribes to or uses the GarageFlow
                      service.
                    </li>
                    <li>
                      These Terms apply to the GarageFlow website, web application, related services,
                      APIs, documentation and any other software or content made available by
                      GarageFlow (together, the &ldquo;Service&rdquo;).
                    </li>
                    <li>
                      Where you have signed a separate order form, commercial schedule or written
                      agreement with GarageFlow (&ldquo;Order Form&rdquo;), that document may
                      contain additional or different terms. If there is a conflict between these
                      Terms and a signed Order Form, the Order Form takes priority unless the Order
                      Form states otherwise.
                    </li>
                    <li>
                      Our{' '}
                      <Link to="/privacy" className="text-primary-600 hover:text-primary-700 underline">
                        Privacy Notice
                      </Link>{' '}
                      describes how we handle personal information. Where required by law, a
                      separate data-processing agreement may also apply. These documents are
                      related but separate from these Terms.
                    </li>
                    <li>
                      These Terms do not replace or modify any agreement you have with your own
                      customers. Your relationship with your customers, including your own terms,
                      pricing, refunds, notices and data practices, remains your responsibility.
                    </li>
                    <li>
                      By applying for, subscribing to or using the Service, you confirm that you
                      accept these Terms. If you do not accept these Terms, you must not apply for,
                      subscribe to or use the Service.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 2. Definitions */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="definitions" number="2" label="Definitions" />
                  <dl className="space-y-4">
                    {[
                      { term: 'Account', def: 'The registered GarageFlow workspace created for a Customer, including all associated data, users, settings and configuration.' },
                      { term: 'Authorised User', def: 'A person whom the Customer has authorised to access the Service using credentials linked to the Customer\'s Account, such as an employee, contractor, director or service provider.' },
                      { term: 'Customer', def: 'The business entity or person that enters into these Terms with GarageFlow.' },
                      { term: 'Customer Data', def: 'Any information, records, files, documents, images or other content that the Customer or its Authorised Users upload, enter, store or process using the Service.' },
                      { term: 'Documentation', def: 'The user guides, help articles, API references and other written materials that GarageFlow makes available describing the Service.' },
                      { term: 'Founding Programme', def: 'The limited-access early testing programme described in Section 5, under which selected garages may use the Service before general availability.' },
                      { term: 'GarageFlow', def: legalIdentity.legalBusinessName + (legalIdentity.legalBusinessName !== legalIdentity.tradingName ? ' (trading as ' + legalIdentity.tradingName + ')' : '') + ', the provider of the Service.' },
                      { term: 'Order Form', def: 'A separate signed document, commercial schedule or written agreement that sets out specific commercial terms for a Customer\'s use of the Service.' },
                      { term: 'Service', def: 'The GarageFlow website, web application, APIs, related services and any other software or content made available by GarageFlow.' },
                      { term: 'Subscription', def: 'The right for a Customer to access and use the Service during a Subscription Term, subject to these Terms and any applicable plan limits.' },
                      { term: 'Subscription Term', def: 'The period during which a Customer is entitled to access the Service, as described in Section 6.' },
                      { term: 'Third-Party Service', def: 'Any separate product, service, integration or software provided by a third party that may connect to, interact with or be used alongside the Service.' },
                    ].map(({ term, def }) => (
                      <div key={term} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-1 sm:gap-4">
                        <dt className="font-semibold text-foreground-900 sm:text-right">{term}</dt>
                        <dd className="text-foreground-700">{def}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                {/* ================================================================ */}
                {/* 3. Business eligibility */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="eligibility" number="3" label="Business eligibility and authority" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      The Service is intended for business customers. By accepting these Terms, the
                      person doing so confirms that they are acting for a business, trade or
                      profession and not as an individual consumer.
                    </li>
                    <li>
                      The person accepting these Terms confirms that they have the authority to
                      bind the Customer business to these Terms. If you do not have that authority,
                      you must not accept these Terms on behalf of the business.
                    </li>
                    <li>
                      You confirm that the business, contact and billing information you provide to
                      GarageFlow is accurate, complete and kept up to date. GarageFlow may rely on
                      the contact details associated with your Account for all communications under
                      these Terms.
                    </li>
                    <li>
                      You are responsible for ensuring that your Authorised Users understand and
                      follow these Terms. Any act or omission by an Authorised User that would
                      breach these Terms if performed by you will be treated as your breach.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 4. Applications and account creation */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="applications" number="4" label="Applications and account creation" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      Submitting a founding application, enquiry or registration does not create an
                      Account. GarageFlow may review suitability, capacity and eligibility before
                      granting access to the Service. Acceptance is at our discretion and we are
                      not obliged to provide access to any applicant.
                    </li>
                    <li>
                      Access to the Service should only begin after we have approved your
                      application, issued an invitation and any required agreement has been
                      completed. Do not rely on access to the Service before receiving written
                      confirmation.
                    </li>
                    <li>
                      Login credentials (including passwords, one-time codes and any other
                      authentication factors) are personal to each Authorised User and must not
                      be shared. Each Authorised User must use their own credentials.
                    </li>
                    <li>
                      You are responsible for managing staff access to your Account, including
                      assigning appropriate roles, reviewing permissions regularly and promptly
                      removing access when someone leaves or changes responsibilities.
                    </li>
                    <li>
                      You must notify GarageFlow promptly through{' '}
                      <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Support</Link>{' '}
                      if you suspect unauthorised access to your Account or credentials.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 5. Founding programme */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="founding" number="5" label="Founding programme" />
                  <div className="p-4 bg-accent-50 border border-accent-200/60 rounded-lg mb-4">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Founding beta status:</strong> At the effective date of these Terms,
                      GarageFlow operates an invitation-only Founding Programme. Not all features
                      described in our public materials are available to all garages at this stage.
                    </p>
                  </div>
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      Participation in the Founding Programme is by invitation only. Access may be
                      limited to selected garages, and GarageFlow may accept or decline
                      applications at its discretion.
                    </li>
                    <li>
                      During the Founding Programme, some features may be incomplete, restricted,
                      changed, withdrawn or temporarily unavailable. GarageFlow will aim to
                      communicate material changes, but the Service during this period is a
                      pre-release product under active development.
                    </li>
                    <li>
                      The Founding Programme includes a 60-day free pilot period for accepted
                      garages. No payment card is required to apply. After the pilot period,
                      accepted founding garages may continue on the GarageFlow Workshop plan for
                      £69 per month, excluding VAT, for the first 12 paid months. Standard pricing
                      applies after that period. These commercial terms are subject to the specific
                      offer communicated at the time of acceptance.
                    </li>
                    <li>
                      Founding garages may be asked to provide feedback, report issues and
                      participate in product discussions. GarageFlow may use this feedback to
                      improve the Service without payment or restriction. Submitting feedback does
                      not transfer ownership of your existing intellectual property.
                    </li>
                    <li>
                      Feature requests, suggestions and improvement ideas are welcome, but
                      GarageFlow does not guarantee that any specific feature will be developed or
                      delivered on a particular timeline.
                    </li>
                    <li>
                      Founding garages must follow any test instructions, usage guidelines and
                      reasonable restrictions communicated by GarageFlow during the programme.
                    </li>
                    <li>
                      Destructive security testing, reverse engineering, penetration testing and
                      any activity that could harm the Service, its infrastructure or other
                      Customers&apos; data is strictly prohibited.
                    </li>
                    <li>
                      Where GarageFlow identifies information as confidential or pre-release
                      (including roadmaps, unreleased features, pricing discussions and programme
                      communications), founding garages must not disclose that information outside
                      their own garage without our prior written agreement.
                    </li>
                    <li>
                      GarageFlow will aim to disclose material risks and limitations associated
                      with the Founding Programme before onboarding, but founding garages should
                      understand that a pre-release service carries inherent uncertainty.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 6. Subscription and charges */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="subscription" number="6" label="Subscription and charges" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      Your Subscription begins on the date access is activated (&ldquo;Start Date&rdquo;).
                      The Subscription Term is determined by the billing period you select (monthly
                      or annual) or as set out in your Order Form.
                    </li>
                    <li>
                      Subscription fees are published on our{' '}
                      <Link to="/pricing" className="text-primary-600 hover:text-primary-700 underline">Pricing page</Link>{' '}
                      or set out in your Order Form. All displayed prices exclude VAT. VAT will be
                      added at the applicable rate.
                    </li>
                    <li>
                      You must provide and maintain a valid payment method. By providing payment
                      details, you authorise GarageFlow (or our payment provider) to charge the
                      applicable fees at the start of each billing period.
                    </li>
                    <li>
                      Invoices and receipts will be made available through your Account. It is your
                      responsibility to download and retain copies for your records.
                    </li>
                    <li>
                      If a payment fails, GarageFlow may suspend or restrict access to the Service
                      after providing reasonable notice. Access will be restored once the
                      outstanding amount is paid.
                    </li>
                    <li>
                      A Subscription automatically renews at the end of each Subscription Term
                      unless cancelled beforehand. The renewal price will be the price in effect at
                      the time of renewal.
                    </li>
                    <li>
                      You may change your plan. An upgrade takes effect immediately, and you will
                      be charged the prorated difference for the remainder of the current billing
                      period. A downgrade takes effect at the start of the next billing period and
                      may require you to reduce your usage to the new plan&apos;s limits.
                    </li>
                    <li>
                      You may cancel your Subscription at any time. Cancellation takes effect at the
                      end of the current billing period, and you will retain access until that date.
                      No refunds are provided for partial billing periods, except where required
                      by law.
                    </li>
                    <li>
                      GarageFlow may change its prices. We will give you reasonable notice of any
                      price increase before it applies to your next renewal. If you do not accept
                      the new price, you may cancel your Subscription before the increase takes
                      effect.
                    </li>
                    <li>
                      Optional add-ons (such as AI Receptionist minutes, SMS bundles and additional
                      staff or location seats) are charged as described at the time of purchase.
                      Usage-based charges are calculated from provider records and added to your
                      next invoice.
                    </li>
                    <li>
                      You are responsible for all taxes, duties and charges associated with your use
                      of the Service, other than tax on GarageFlow&apos;s own income.
                    </li>
                    <li>
                      <strong>Payment obligation:</strong> Clicking a &ldquo;Subscribe&rdquo;,
                      &ldquo;Pay&rdquo;, &ldquo;Confirm payment&rdquo; or similar button that
                      references a paid plan creates a binding payment obligation for the displayed
                      amount and billing period.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 7. Licence and authorised users */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="licence" number="7" label="Licence and authorised users" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      Subject to your compliance with these Terms and payment of applicable fees,
                      GarageFlow grants you a limited, non-exclusive, non-transferable right during
                      the Subscription Term to access and use the Service for your internal
                      business operations.
                    </li>
                    <li>
                      You may allow your employees, contractors and service providers to use the
                      Service as Authorised Users, provided each person uses their own credentials
                      and you remain within any applicable user limit for your plan.
                    </li>
                    <li>
                      Each Authorised User login is for a single named individual. You must not
                      share a single login between multiple people, and each person who needs
                      access must have their own Authorised User account.
                    </li>
                    <li>
                      You are responsible for all activity under your Account and under each
                      Authorised User&apos;s credentials. You must promptly remove access for anyone
                      who leaves your organisation or no longer requires it.
                    </li>
                    <li>
                      You must not resell, sublicense, rent, lease or otherwise make the Service
                      available to any third party other than your Authorised Users, unless
                      expressly agreed in writing by GarageFlow.
                    </li>
                    <li>
                      Subject to rights that cannot lawfully be restricted, you must not copy,
                      modify, adapt, translate, reverse-engineer, decompile or disassemble the
                      Service or any part of it, nor attempt to derive source code or underlying
                      structures.
                    </li>
                    <li>
                      GarageFlow does not claim ownership of your Customer Data. You retain all
                      rights in the data, records and content you upload to or create within the
                      Service.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 8. Customer responsibilities */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="customer-responsibilities" number="8" label="Customer responsibilities" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      You are responsible for the accuracy, completeness and lawfulness of all
                      Customer Data. This includes ensuring you have appropriate permission to
                      enter, store and process customer contact information, vehicle details,
                      staff information and any other personal or business data.
                    </li>
                    <li>
                      You must maintain appropriate privacy notices, consents and lawful bases
                      for processing personal information relating to your customers, staff and
                      other individuals whose data you enter into the Service.
                    </li>
                    <li>
                      You are responsible for correctly configuring your Account settings, including
                      VAT rates, services, labour rates, working hours, business details and
                      plan-specific settings. Incorrect configuration may result in inaccurate
                      quotes, invoices or reports.
                    </li>
                    <li>
                      You must review quotes, job cards, estimates and invoices for accuracy before
                      issuing them to your customers. GarageFlow provides workflow tools, not a
                      substitute for your professional judgement.
                    </li>
                    <li>
                      Vehicle, parts, technical and MOT data may come from external sources or be
                      entered by your staff. You must verify all information before relying on it
                      for repair, diagnostic or safety decisions.
                    </li>
                    <li>
                      You are responsible for managing staff permissions appropriately and
                      reviewing them whenever a team member joins, changes role or leaves.
                    </li>
                    <li>
                      You must maintain appropriate local procedures for your business, including
                      health-and-safety practices, data backups, insurance, employment obligations
                      and consumer-law compliance.
                    </li>
                    <li>
                      You must keep your devices, email accounts and network access secure.
                      Compromised devices or accounts may put your GarageFlow Account at risk.
                    </li>
                    <li>
                      GarageFlow is a software platform. GarageFlow does not perform vehicle
                      repairs, provide diagnostic opinions, guarantee the accuracy of
                      user-entered or third-party information, or act as your business adviser.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 9. Acceptable use */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="acceptable-use" number="9" label="Acceptable use" />
                  <p className="mb-3">You must not use the Service in any way that:</p>
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>Is unlawful, fraudulent, deceptive or infringes any person&apos;s rights.</li>
                    <li>
                      Uploads, transmits or distributes viruses, malware, ransomware or any other
                      malicious or harmful code.
                    </li>
                    <li>
                      Attempts to gain unauthorised access to any part of the Service, other
                      Accounts, systems or networks connected to the Service.
                    </li>
                    <li>Circumvents, disables or interferes with access restrictions or security features.</li>
                    <li>Performs destructive or unapproved security testing (including penetration testing, vulnerability scanning or denial-of-service attacks).</li>
                    <li>Harasses, abuses, defames or threatens any person through the Service.</li>
                    <li>Infringes any person&apos;s intellectual-property rights.</li>
                    <li>Processes personal information without lawful authority.</li>
                    <li>Uses automated means (bots, scrapers, scripts) in a way that places excessive load on, disrupts or degrades the Service for other users.</li>
                    <li>Accesses, views or uses another garage&apos;s Customer Data or Account information.</li>
                    <li>
                      Stores raw payment-card numbers, card security codes (CVV/CVC), payment
                      authentication secrets or similar sensitive financial credentials within the
                      Service outside the designated payment fields provided by our payment
                      provider.
                    </li>
                  </ol>
                  <p className="mt-3">
                    Reasonable good-faith reporting of possible security issues through{' '}
                    <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Support</Link>{' '}
                    is permitted and encouraged. See our{' '}
                    <Link to="/security" className="text-primary-600 hover:text-primary-700 underline">Security page</Link>{' '}
                    for guidance on responsible reporting.
                  </p>
                </section>

                {/* ================================================================ */}
                {/* 10. Customer data and privacy */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="customer-data" number="10" label="Customer data and privacy" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      You retain all rights in your Customer Data. GarageFlow does not claim
                      ownership of the data, records, files or content you upload, create or store
                      using the Service.
                    </li>
                    <li>
                      You grant GarageFlow the right to process Customer Data as reasonably
                      necessary to provide, secure, support and improve the Service, and as
                      otherwise permitted by these Terms and our{' '}
                      <Link to="/privacy" className="text-primary-600 hover:text-primary-700 underline">Privacy Notice</Link>.
                    </li>
                    <li>
                      Personal information is handled in accordance with our Privacy Notice. Where
                      required by applicable data-protection law, the parties will put in place a
                      separate data-processing agreement addressing controller and processor
                      obligations, subject matter, duration, nature and purpose of processing,
                      types of personal data and categories of data subjects.
                    </li>
                    <li>
                      You must not instruct GarageFlow to process personal data in a way you know
                      or ought to know would breach applicable data-protection law.
                    </li>
                    <li>
                      GarageFlow may engage approved service providers to assist in delivering the
                      Service. These providers may process Customer Data on our instructions and
                      subject to appropriate safeguards.
                    </li>
                    <li>
                      Where Customer Data is transferred outside the United Kingdom, GarageFlow
                      will put in place appropriate safeguards as required by applicable data-
                      protection law.
                    </li>
                    <li>
                      Publishing these Terms alone does not fulfil all processor-contract
                      requirements under UK GDPR. Where a data-processing agreement is required, it
                      must be agreed separately.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 11. Third-party services */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="third-party-services" number="11" label="Third-party services" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      The Service may allow or require connection to Third-Party Services (such as
                      payment providers, accounting software and communication platforms). Use of
                      a Third-Party Service may be governed by that provider&apos;s own terms, privacy
                      policy and acceptable-use policy.
                    </li>
                    <li>
                      You are responsible for reviewing and accepting any applicable third-party
                      terms before connecting a Third-Party Service to your Account.
                    </li>
                    <li>
                      Some Third-Party Services require you to hold your own account with the
                      provider and complete setup or authorisation before the connection works.
                    </li>
                    <li>
                      Third-Party Services may charge their own fees, which are separate from your
                      GarageFlow Subscription and are your responsibility.
                    </li>
                    <li>
                      When you connect a Third-Party Service, certain Customer Data may be exchanged
                      with that provider as described in the integration information. You should
                      review what data is exchanged before connecting.
                    </li>
                    <li>
                      A Third-Party Service provider may change, withdraw or discontinue its service
                      at any time. GarageFlow is not responsible for the availability,
                      functionality or security of any Third-Party Service.
                    </li>
                    <li>
                      You may disconnect a Third-Party Service through your Account settings.
                      GarageFlow will aim to make the consequences of disconnection clear, but you
                      are responsible for understanding the impact before disconnecting.
                    </li>
                    <li>
                      For more information about available integrations, see our{' '}
                      <Link to="/integrations" className="text-primary-600 hover:text-primary-700 underline">Integrations page</Link>.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 12. Garage payments and end customers */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="garage-payments" number="12" label="Garage payments and end customers" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      You supply vehicle repair and maintenance services to your own customers.
                      You determine the services offered, the amounts charged and the terms on
                      which you trade. GarageFlow provides the software used to manage those
                      workflows.
                    </li>
                    <li>
                      Online card payments made through the Service are processed by Stripe, our
                      configured payment provider. Stripe&apos;s terms and privacy policy apply to those
                      transactions. GarageFlow is not a bank, payment institution, lender or
                      financial adviser.
                    </li>
                    <li>
                      GarageFlow should not store raw card numbers or card security codes. Card
                      details are handled by the payment provider through its secure components.
                    </li>
                    <li>
                      The payment provider&apos;s confirmation of a successful transaction is the
                      authoritative record of payment. Pending, failed, disputed or refunded
                      payments are not completed payments and must be treated accordingly within
                      the Service.
                    </li>
                    <li>
                      You remain responsible for refunds, payment disputes, chargebacks, VAT,
                      invoices, consumer rights and all other obligations relating to your repair
                      services and your relationship with your customers.
                    </li>
                    <li>
                      Nothing in these Terms makes GarageFlow the vehicle repairer, your
                      customer&apos;s contractor, your accountant or your legal or tax adviser.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 13. Availability, maintenance and support */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="availability" number="13" label="Availability, maintenance and support" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      GarageFlow aims to provide a reliable Service, but we do not guarantee that
                      the Service will be available without interruption, error-free or free from
                      defects. The Service is provided on an &ldquo;as available&rdquo; basis, subject to
                      these Terms.
                    </li>
                    <li>
                      Planned maintenance may occasionally be required. Where practical, GarageFlow
                      will aim to schedule maintenance during lower-usage periods and provide
                      advance notice.
                    </li>
                    <li>
                      The Service is under active development. Features, functionality and the user
                      interface may change over time as the product evolves.
                    </li>
                    <li>
                      Some functions depend on Third-Party Services (such as payment processing,
                      email delivery, accounting connections and telephony). GarageFlow is not
                      responsible for unavailability caused by those providers.
                    </li>
                    <li>
                      Service incidents and planned maintenance may be published at our{' '}
                      <Link to="/status" className="text-primary-600 hover:text-primary-700 underline">Status page</Link>.
                    </li>
                    <li>
                      Support is available through{' '}
                      <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">GarageFlow Support</Link>.
                      Unless you have a separate service-level agreement, GarageFlow does not
                      guarantee specific response times or recovery targets.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 14. Intellectual property */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="intellectual-property" number="14" label="Intellectual property" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      GarageFlow and its licensors retain all rights, title and interest in and to
                      the Service, including all software, code, design, user interface, branding,
                      logos, Documentation and any improvements, modifications or derivative works.
                    </li>
                    <li>
                      You retain all rights in your Customer Data, including customer lists,
                      workshop records, vehicle information, uploaded documents and business
                      content created within the Service.
                    </li>
                    <li>
                      GarageFlow may use feedback, suggestions and ideas you provide to improve the
                      Service without payment or restriction. This does not transfer ownership of
                      your existing intellectual property or Customer Data to GarageFlow.
                    </li>
                    <li>
                      You must not remove, obscure or alter any copyright, trademark or other
                      proprietary notice displayed within the Service.
                    </li>
                    <li>
                      You must not use GarageFlow&apos;s name, logo or branding in a way that suggests
                      endorsement, partnership or affiliation without our prior written agreement,
                      except as expressly permitted by these Terms or our published brand
                      guidelines.
                    </li>
                    <li>
                      The &ldquo;GarageFlow&rdquo; name and logo are trademarks of{' '}
                      {legalIdentity.legalBusinessName}. Other product and company names mentioned
                      in the Service may be trademarks of their respective owners.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 15. Confidentiality */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="confidentiality" number="15" label="Confidentiality" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      &ldquo;Confidential Information&rdquo; means non-public information relating to a
                      party&apos;s business, products, technology, customers, finances or operations
                      that is identified as confidential or would reasonably be understood to be
                      confidential. For GarageFlow, this includes the Service&apos;s underlying
                      technology, roadmaps, unreleased features, security information and pricing
                      discussions. For you, this includes your Customer Data.
                    </li>
                    <li>
                      Each party must use reasonable measures to protect the other&apos;s Confidential
                      Information and must only use it for the purposes of these Terms.
                    </li>
                    <li>
                      A party may disclose Confidential Information to its employees, contractors
                      and professional advisers who need to know it and who are bound by
                      confidentiality obligations at least as protective as this section.
                    </li>
                    <li>
                      Confidentiality obligations do not apply to information that: (a) is or
                      becomes publicly available without breach; (b) was lawfully known before
                      receipt; (c) is received from a third party without restriction; (d) is
                      independently developed without use of the Confidential Information; or (e) is
                      required to be disclosed by law, regulation or court order, provided the
                      disclosing party gives reasonable notice where permitted.
                    </li>
                    <li>
                      These confidentiality obligations survive termination of these Terms for as
                      long as the information remains confidential.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 16. Suspension and termination */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="suspension" number="16" label="Suspension and termination" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      GarageFlow may suspend or restrict access to the Service without notice
                      where there is a serious security risk, suspected unlawful use, or a genuine
                      belief that continued access would cause harm to the Service, its
                      infrastructure or other Customers.
                    </li>
                    <li>
                      GarageFlow may suspend access or terminate a Subscription on reasonable
                      notice for: (a) material breach of these Terms where the breach is not
                      remedied within a reasonable period after notice; (b) non-payment of
                      undisputed fees; or (c) where required by law or regulatory authority.
                    </li>
                    <li>
                      You may cancel your Subscription as described in Section 6. Cancellation
                      takes effect at the end of the current billing period.
                    </li>
                    <li>
                      Either party may terminate the Subscription immediately if the other party
                      becomes insolvent, enters liquidation or administration, or ceases trading.
                    </li>
                    <li>
                      On termination of your Subscription for any reason: (a) your right to access
                      the Service ends; (b) any fees due remain payable; and (c) the provisions of
                      these Terms that are intended to survive termination will continue to apply.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 17. Data access after termination */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="data-after-termination" number="17" label="Data access after termination" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      After your Subscription ends, your access to the Service and your Customer
                      Data through the Service will cease.
                    </li>
                    <li>
                      Subject to the operational capabilities available at the time, you may be
                      able to request an export of certain Customer Data before your access ends.
                      GarageFlow does not guarantee that all data will be exportable or that a
                      specific export format will be available.
                    </li>
                    <li>
                      GarageFlow may retain Customer Data for a limited period after termination
                      before deletion. The retention period, deletion timeline and any export
                      process are subject to the operational configuration in effect at the time.
                      These values are production launch items to be confirmed and documented.
                    </li>
                    <li>
                      Certain information may be retained after termination for legal, regulatory,
                      security or financial-record purposes, including audit logs, billing records
                      and information required for tax or dispute-resolution purposes.
                    </li>
                    <li>
                      <strong>Your responsibility:</strong> You should obtain any records, data,
                      invoices, reports and documents you need before your access to the Service
                      ends. GarageFlow is not responsible for data you fail to export before
                      termination.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 18. Warranties and disclaimers */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="warranties" number="18" label="Warranties and disclaimers" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      Each party warrants that it has the right and authority to enter into these
                      Terms.
                    </li>
                    <li>
                      GarageFlow warrants that it will provide the Service with reasonable skill
                      and care, consistent with generally accepted industry standards for
                      software-as-a-service.
                    </li>
                    <li>
                      <strong>Important disclaimers:</strong> GarageFlow provides workflow and
                      management software. The Service is not:
                      <ul className="list-disc list-inside mt-2 space-y-1 ml-2">
                        <li>Legal advice, and must not be relied on as a substitute for qualified legal advice.</li>
                        <li>Tax or accounting advice, and must not be relied on for tax treatment, VAT classification or accounting decisions.</li>
                        <li>Vehicle-repair advice, diagnostic guidance or a substitute for qualified technical judgement.</li>
                        <li>A guarantee of garage revenue, productivity, customer bookings or successful payments.</li>
                      </ul>
                    </li>
                    <li>
                      To the fullest extent permitted by law, and except as expressly stated in these
                      Terms, GarageFlow disclaims all warranties, conditions and representations
                      (express or implied), including any implied warranties of merchantability,
                      fitness for a particular purpose, non-infringement or that the Service will
                      be uninterrupted or error-free.
                    </li>
                    <li>
                      Nothing in these Terms excludes or limits any warranty, condition or liability
                      that cannot lawfully be excluded or limited.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 19. Liability */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="liability" number="19" label="Liability" />
                  <div className="p-4 bg-accent-50 border border-accent-200/60 rounded-lg mb-4">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Important:</strong> This section sets out important limitations on
                      liability. Please read it carefully. Certain liabilities cannot be excluded
                      or limited by law, and nothing in this section attempts to do so.
                    </p>
                  </div>
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      <strong>Non-excludable liability:</strong> Nothing in these Terms excludes or
                      limits either party&apos;s liability for: (a) death or personal injury caused by
                      negligence; (b) fraud or fraudulent misrepresentation; or (c) any other
                      liability that cannot lawfully be excluded or limited.
                    </li>
                    <li>
                      <strong>Excluded losses:</strong> Subject to clause 19.1, neither party will
                      be liable to the other for any indirect, special or consequential loss or
                      damage, or for any loss of profit, revenue, goodwill, business opportunity,
                      anticipated savings, or loss of or corruption of data, in each case whether
                      arising in contract, tort (including negligence), breach of statutory duty or
                      otherwise, and even if the party has been advised of the possibility of such
                      loss.
                    </li>
                    <li>
                      <strong>Data loss:</strong> You are responsible for maintaining your own
                      backups and verifying the accuracy of exported data. GarageFlow&apos;s liability
                      for loss of or damage to Customer Data is subject to the limitations in this
                      section.
                    </li>
                    <li>
                      <strong>Liability cap:</strong> Subject to clause 19.1, each party&apos;s total
                      aggregate liability to the other under or in connection with these Terms
                      (whether in contract, tort, negligence, breach of statutory duty or
                      otherwise) in any 12-month period will not exceed an agreed monetary cap.
                      The applicable cap amount is a commercial and legal decision that must be
                      confirmed before production launch.{' '}
                      <em>Production launch blocker: the liability cap requires approval.</em>
                    </li>
                    <li>
                      GarageFlow&apos;s liability for matters caused by a Third-Party Service is limited
                      to the extent GarageFlow is able to recover from that provider on your
                      behalf.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 20. Changes to the service or Terms */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="changes" number="20" label="Changes to the service or Terms" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      GarageFlow may modify the Service, add or remove features, and update the
                      user interface as part of ongoing product development. We will aim to
                      communicate material changes that significantly affect your use of the
                      Service.
                    </li>
                    <li>
                      GarageFlow may update these Terms from time to time. When we make material
                      changes, we will publish the updated Terms with a new effective date and
                      version number and provide notice to active Customers through the Service or
                      by email.
                    </li>
                    <li>
                      Changes to these Terms will not apply retrospectively without a lawful basis.
                      You should review the Terms whenever they are updated.
                    </li>
                    <li>
                      For material changes, you will receive suitable notice before the changes take
                      effect. If you do not accept the updated Terms, you may cancel your
                      Subscription before the changes take effect. Continued use of the Service
                      after the effective date of updated Terms will be treated as acceptance of
                      those changes, subject to applicable law.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 21. General legal provisions */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="general" number="21" label="General legal provisions" />
                  <ol className="list-decimal list-outside ml-5 space-y-2.5 marker:text-foreground-500 marker:text-sm">
                    <li>
                      <strong>Entire agreement:</strong> These Terms, together with any Order Form,
                      Privacy Notice and data-processing agreement (where applicable), constitute
                      the entire agreement between the parties relating to the Service and replace
                      all previous agreements, representations and understandings.
                    </li>
                    <li>
                      <strong>Assignment:</strong> You may not assign or transfer your rights or
                      obligations under these Terms without GarageFlow&apos;s prior written agreement.
                      GarageFlow may assign or transfer these Terms to a successor in connection
                      with a merger, acquisition or sale of substantially all of its relevant
                      assets.
                    </li>
                    <li>
                      <strong>Subcontracting:</strong> GarageFlow may use subcontractors to assist
                      in providing the Service. GarageFlow remains responsible for their
                      performance.
                    </li>
                    <li>
                      <strong>Force majeure:</strong> Neither party will be liable for delay or
                      failure to perform caused by events beyond its reasonable control, including
                      natural disasters, acts of government, war, terrorism, cyber-attacks not
                      caused by the affected party&apos;s negligence, utility failures, or internet or
                      telecommunications disruptions.
                    </li>
                    <li>
                      <strong>Severability:</strong> If any part of these Terms is found to be
                      unenforceable, the remaining provisions will continue in full effect and the
                      unenforceable part will be modified to the minimum extent necessary to make
                      it enforceable.
                    </li>
                    <li>
                      <strong>Waiver:</strong> A party&apos;s failure or delay in enforcing any right
                      under these Terms does not operate as a waiver of that right. Any waiver
                      must be in writing.
                    </li>
                    <li>
                      <strong>No partnership or agency:</strong> Nothing in these Terms creates a
                      partnership, joint venture, agency or employment relationship between the
                      parties. Neither party has authority to bind the other.
                    </li>
                    <li>
                      <strong>Third-party rights:</strong> Except as expressly stated, a person who
                      is not a party to these Terms has no right under the Contracts (Rights of
                      Third Parties) Act 1999 to enforce any term.
                    </li>
                    <li>
                      <strong>Notices:</strong> Notices to GarageFlow must be sent through{' '}
                      <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Support</Link>{' '}
                      {legalIdentity.contactEmail ? (
                        <>or to <a href={`mailto:${legalIdentity.contactEmail}`} className="text-primary-600 hover:text-primary-700 underline">{legalIdentity.contactEmail}</a></>
                      ) : (
                        '(contact email to be confirmed before production launch)'
                      )}. Notices to you will be sent to the email address associated with your
                      Account or displayed through the Service.
                    </li>
                    <li>
                      <strong>Document priority:</strong> If there is a conflict between documents,
                      the following order of priority applies (highest first): (1) any signed Order
                      Form; (2) these Terms; (3) the Documentation; (4) any other policy or
                      guideline published on our website.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 22. Governing law and disputes */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="governing-law" number="22" label="Governing law and disputes" />
                  {legalIdentity.jurisdictionConfirmed ? (
                    <p className="mb-3">
                      These Terms are governed by and interpreted in accordance with the laws of{' '}
                      <strong>{legalIdentity.governingJurisdiction}</strong>.
                    </p>
                  ) : (
                    <div className="p-3 bg-background-100 border border-background-300 rounded mb-3">
                      <p className="text-sm text-foreground-600">
                        <strong>Production launch blocker:</strong> The governing jurisdiction has
                        not yet been confirmed by legal review. The intended jurisdiction is
                        displayed below but must be verified before publication.
                      </p>
                    </div>
                  )}
                  <p className="mb-3">
                    Subject to legal confirmation, these Terms are governed by and interpreted in
                    accordance with the laws of{' '}
                    <strong>{legalIdentity.governingJurisdiction || 'England and Wales'}</strong>.
                    The courts of{' '}
                    {legalIdentity.governingJurisdiction || 'England and Wales'} will have
                    exclusive jurisdiction over any dispute relating to these Terms, subject to the
                    escalation route below.
                  </p>
                  <p className="font-semibold text-foreground-900 mb-2">Dispute resolution</p>
                  <ol className="list-decimal list-outside ml-5 space-y-2 marker:text-foreground-500 marker:text-sm">
                    <li>
                      Contact GarageFlow through{' '}
                      <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Support</Link>{' '}
                      describing the issue in reasonable detail.
                    </li>
                    <li>
                      Both parties will attempt in good faith to resolve the dispute through
                      business discussion before taking formal steps.
                    </li>
                    <li>
                      If the dispute is not resolved through discussion, either party may use any
                      agreed formal dispute-resolution process.
                    </li>
                    <li>
                      If the dispute remains unresolved, either party may bring proceedings in the
                      courts identified above. Nothing in this section prevents a party from
                      seeking urgent injunctive relief where necessary.
                    </li>
                  </ol>
                </section>

                {/* ================================================================ */}
                {/* 23. Contact details */}
                {/* ================================================================ */}
                <section>
                  <SectionHeading id="contact" number="23" label="Contact details" />
                  <p className="mb-4">
                    If you have questions about these Terms or need to contact GarageFlow for a
                    legal or contractual matter, please use the details below.
                  </p>
                  <LegalContact />
                  <div className="mt-4 p-4 bg-background-100 rounded-lg">
                    <p className="text-sm text-foreground-600">
                      <strong>Support:</strong> For account, technical or billing questions, visit{' '}
                      <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">GarageFlow Support</Link>.
                    </p>
                  </div>
                </section>

              </div>

              {/* ================================================================ */}
              {/* Legal review notice */}
              {/* ================================================================ */}
              <div className="mt-12 p-5 bg-accent-50 border border-accent-200/70 rounded-lg print:hidden">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="ri-information-line text-accent-600 text-lg"></i>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-accent-900 mb-1">
                      These Terms require final legal review before production launch
                    </p>
                    <p className="text-sm text-accent-800 leading-relaxed">
                      This page has been drafted as a production-ready template. However, several
                      values — including the registered legal entity name, company number,
                      registered address, contact email, confirmed governing jurisdiction, and
                      the applicable liability cap — must be confirmed and reviewed by a UK
                      solicitor before these Terms are published as a binding legal document.
                      GarageFlow does not provide legal advice, and these Terms should not be
                      published without approval.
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
          a { color: #000; text-decoration: none; }
          .print\\:block { display: block !important; }
        }
      `}</style>
    </PageLayout>
  );
}