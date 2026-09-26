import { useEffect } from 'react';
// =============================================================================
// GarageFlow — Cookie and Storage Technology Policy
// =============================================================================
// Public Cookie Policy page at /cookies.
// All technology data is generated from the central cookieRegistry so the
// public policy and consent manager cannot drift apart.
// =============================================================================

import { useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import legalIdentity from '@/data/legalIdentity';
import cookieRegistry, {
  type TechnologyCategory,
  type CookieEntry,
  CATEGORY_META,
  getEntriesByCategory,
  getTotalEntryCount,
} from '@/data/cookieRegistry';
import { useConsent, CONSENT_VERSION, REVIEW_MONTHS } from '@/hooks/useConsent';

// =============================================================================
// Policy metadata
// =============================================================================
const POLICY_VERSION = '1.0';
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
  { id: 'what-are', number: '1', label: 'What these technologies are' },
  { id: 'how-used', number: '2', label: 'How GarageFlow uses them' },
  { id: 'necessary', number: '3', label: 'Strictly necessary technologies' },
  { id: 'preferences', number: '4', label: 'Preference technologies' },
  { id: 'analytics', number: '5', label: 'Analytics technologies' },
  { id: 'marketing', number: '6', label: 'Marketing technologies' },
  { id: 'third-party', number: '7', label: 'Third-party content' },
  { id: 'choices', number: '8', label: 'Your choices' },
  { id: 'duration', number: '9', label: 'How long choices last' },
  { id: 'browser', number: '10', label: 'Browser controls' },
  { id: 'changes', number: '11', label: 'Changes to this policy' },
  { id: 'contact', number: '12', label: 'Contact details' },
];

// =============================================================================
// Legal contact display
// =============================================================================
function LegalContact() {
  const hasAddress = legalIdentity.registeredAddress !== null;
  const hasCompanyNumber = legalIdentity.companyNumber !== null;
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
// Section heading
// =============================================================================
function SectionHeading({ id, number, label }: TocItem) {
  return (
    <h2 id={id} className="text-lg font-semibold text-foreground-950 font-heading pt-2 mb-4 scroll-mt-28">
      {number}. {label}
    </h2>
  );
}

// =============================================================================
// Mobile TOC dropdown
// =============================================================================
function MobileTOC({ onNavigate }: { onNavigate: () => void }) {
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
    onNavigate();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  const [activeId, setActiveId] = useState<string>('what-are');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) setActiveId(visible[0].target.id);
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
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav className="hidden lg:block sticky top-28 w-56 flex-shrink-0 self-start" aria-label="Table of contents">
      <h4 className="text-xs font-semibold text-foreground-400 uppercase tracking-wider mb-3">On this page</h4>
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
// Technology inventory table (generated from registry)
// =============================================================================
function TechnologyTable() {
  const [filter, setFilter] = useState<TechnologyCategory | 'all'>('all');

  const filterOptions: { key: TechnologyCategory | 'all'; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'necessary', label: 'Necessary' },
    { key: 'preferences', label: 'Preferences' },
    { key: 'analytics', label: 'Analytics' },
    { key: 'marketing', label: 'Marketing' },
  ];

  const filteredEntries: CookieEntry[] =
    filter === 'all' ? cookieRegistry : getEntriesByCategory(filter);

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex flex-wrap items-center gap-1.5 mb-5">
        {filterOptions.map((opt) => {
          const count = opt.key === 'all' ? getTotalEntryCount() : getEntriesByCategory(opt.key).length;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setFilter(opt.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                filter === opt.key
                  ? 'bg-primary-500 text-background-50'
                  : 'bg-background-100 text-foreground-600 hover:bg-background-200'
              }`}
            >
              {opt.label}
              <span className="ml-1 opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {filteredEntries.length === 0 ? (
        <p className="text-sm text-foreground-500 italic py-4">
          GarageFlow does not currently use technologies in this category.
        </p>
      ) : (
        <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
          <div className="min-w-[700px]">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-background-100 text-left">
                  <th className="p-3 border border-background-200 font-semibold text-foreground-900">Name</th>
                  <th className="p-3 border border-background-200 font-semibold text-foreground-900">Provider</th>
                  <th className="p-3 border border-background-200 font-semibold text-foreground-900">Purpose</th>
                  <th className="p-3 border border-background-200 font-semibold text-foreground-900">Type</th>
                  <th className="p-3 border border-background-200 font-semibold text-foreground-900">Category</th>
                  <th className="p-3 border border-background-200 font-semibold text-foreground-900">Duration</th>
                  <th className="p-3 border border-background-200 font-semibold text-foreground-900">Party</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry, i) => (
                  <tr key={entry.id} className={i % 2 === 0 ? 'bg-background-50' : ''}>
                    <td className="p-3 border border-background-200 font-medium text-foreground-900 align-top text-xs">
                      {entry.name}
                    </td>
                    <td className="p-3 border border-background-200 text-foreground-700 align-top text-xs">
                      {entry.provider}
                    </td>
                    <td className="p-3 border border-background-200 text-foreground-700 align-top text-xs leading-relaxed">
                      {entry.purpose}
                    </td>
                    <td className="p-3 border border-background-200 text-foreground-600 align-top text-xs capitalize">
                      {entry.technologyType}
                    </td>
                    <td className="p-3 border border-background-200 align-top text-xs">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        entry.category === 'necessary'
                          ? 'bg-primary-100 text-primary-700'
                          : entry.category === 'preferences'
                            ? 'bg-secondary-100 text-secondary-700'
                            : 'bg-foreground-100 text-foreground-600'
                      }`}>
                        {CATEGORY_META[entry.category].label}
                      </span>
                    </td>
                    <td className="p-3 border border-background-200 text-foreground-600 align-top text-xs">
                      {entry.duration}
                    </td>
                    <td className="p-3 border border-background-200 text-foreground-600 align-top text-xs capitalize">
                      {entry.partyType === 'first' ? 'First' : 'Third'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// Main Cookie Policy Page
// =============================================================================
export default function CookiesPage() {
  const { openPreferences } = useConsent();

  const handlePrint = useCallback(() => window.print(), []);

  return (
    <PageLayout>
      {/* Print-only header */}
      <div className="hidden print:block print:mb-8 print:pb-4 print:border-b print:border-gray-300">
        <h1 className="text-xl font-bold">GarageFlow Cookie and Storage Technology Policy</h1>
        <p className="text-sm text-gray-600 mt-1">Version {POLICY_VERSION} — Effective {EFFECTIVE_DATE}</p>
      </div>

      <section className="pt-24 pb-16 md:pt-32 md:pb-20 print:pt-0 print:pb-0">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6 md:mb-8 print:hidden">
            <p className="text-xs font-semibold text-foreground-400 uppercase tracking-wider mb-2">Legal</p>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Cookie and Storage Technology Policy
            </h1>
            <p className="mt-3 text-sm text-foreground-600 max-w-2xl leading-relaxed">
              This policy explains how GarageFlow uses cookies, browser storage, scripts and similar
              technologies, why they are used and how you can control them.
            </p>

            {/* Metadata */}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-foreground-500">
              <span>Effective: {EFFECTIVE_DATE}</span>
              <span>Last updated: {LAST_UPDATED}</span>
              <span>Version: {POLICY_VERSION}</span>
              <button
                type="button"
                onClick={openPreferences}
                className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-medium transition-colors cursor-pointer"
              >
                <i className="ri-settings-3-line"></i>
                Cookie Settings
              </button>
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
              <Link to="/privacy" className="text-primary-600 hover:text-primary-700 underline font-medium">
                Privacy Notice
              </Link>
              <Link to="/terms" className="text-primary-600 hover:text-primary-700 underline font-medium">
                Terms of Service
              </Link>
              <Link to="/security" className="text-primary-600 hover:text-primary-700 underline font-medium">
                Security
              </Link>
              <Link to="/support" className="text-primary-600 hover:text-primary-700 underline font-medium">
                Support
              </Link>
            </div>

            {/* Pre-launch legal review notice */}
            <div className="mt-3 p-3 bg-background-100 border border-background-300 rounded text-xs text-foreground-500 leading-relaxed">
              <strong>Internal — production launch blocker:</strong> This Cookie Policy and consent
              manager have not yet been reviewed by a UK privacy or legal specialist. The technology
              registry is based on a codebase audit dated {EFFECTIVE_DATE}. Do not publish without
              legal approval.
            </div>
          </div>

          {/* Mobile TOC */}
          <MobileTOC onNavigate={() => {}} />

          <div className="flex gap-10 lg:gap-14">
            {/* Desktop TOC sidebar */}
            <DesktopTOC />

            {/* Main content */}
            <div className="flex-1 min-w-0 max-w-[720px]">
              <div className="text-sm text-foreground-700 leading-relaxed space-y-10">
                {/* ============================================================ */}
                {/* 1. What these technologies are */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="what-are" number="1" label="What these technologies are" />
                  <p className="mb-3">
                    When you visit GarageFlow, small amounts of information may be stored on or
                    retrieved from your device. This can happen through:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
                    <li>
                      <strong>Cookies:</strong> small text files placed by your browser, sometimes
                      set directly by GarageFlow (first-party) and sometimes set by services we use
                      (third-party).
                    </li>
                    <li>
                      <strong>Browser storage:</strong> information stored by the GarageFlow
                      application in your browser&apos;s local storage, used for essential functions
                      such as keeping you signed in and remembering your preferences.
                    </li>
                    <li>
                      <strong>Scripts and fonts:</strong> code and font files loaded from GarageFlow
                      or trusted providers that are needed for the site to display and work
                      correctly.
                    </li>
                  </ul>
                  <p>
                    This policy describes all the technologies we are aware of that store or access
                    information on your device when you use our public website and application entry
                    pages.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 2. How GarageFlow uses them */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="how-used" number="2" label="How GarageFlow uses them" />
                  <p className="mb-4">
                    We group the technologies used on GarageFlow into four categories:
                  </p>

                  <div className="space-y-3 mb-4">
                    {(['necessary', 'preferences', 'analytics', 'marketing'] as TechnologyCategory[]).map((cat) => {
                      const count = getEntriesByCategory(cat).length;
                      const meta = CATEGORY_META[cat];
                      return (
                        <div key={cat} className="flex items-start gap-3 p-4 bg-background-50 border border-background-200 rounded-lg">
                          <div className={`w-8 h-8 flex items-center justify-center rounded-md flex-shrink-0 mt-0.5 ${
                            cat === 'necessary' ? 'bg-primary-100' : cat === 'preferences' ? 'bg-secondary-100' : 'bg-foreground-100'
                          }`}>
                            <i className={`${
                              cat === 'necessary' ? 'ri-shield-check-line text-primary-600' :
                              cat === 'preferences' ? 'ri-settings-3-line text-secondary-600' :
                              cat === 'analytics' ? 'ri-bar-chart-line text-foreground-500' :
                              'ri-advertisement-line text-foreground-500'
                            } text-sm`}></i>
                          </div>
                          <div>
                            <p className="font-semibold text-foreground-900 text-sm">{meta.label}</p>
                            <p className="text-xs text-foreground-600 mt-0.5 leading-relaxed">
                              {meta.description}
                            </p>
                            <p className="text-xs text-foreground-400 mt-1">
                              {count} {count === 1 ? 'technology' : 'technologies'} registered
                              {meta.alwaysActive ? ' — always active' : ''}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* ============================================================ */}
                {/* 3. Strictly necessary */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="necessary" number="3" label="Strictly necessary technologies" />
                  <p className="mb-4">
                    These technologies are essential for GarageFlow to work. They enable core
                    features such as signing in and staying signed in, keeping your session secure,
                    displaying the interface correctly and remembering your cookie preferences.
                  </p>
                  <p className="mb-4">
                    Without these technologies, the service you have asked for — such as accessing
                    your account or viewing a protected page — would not function. These
                    technologies cannot be disabled through our preference centre.
                  </p>

                  {getEntriesByCategory('necessary').map((entry) => (
                    <div key={entry.id} className="mb-3 p-4 bg-background-50 border border-background-200 rounded-lg">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2">
                        <span className="font-semibold text-foreground-900 text-sm">{entry.name}</span>
                        <span className="text-xs text-foreground-500">— {entry.provider}</span>
                        <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary-100 text-primary-700">
                          Always active
                        </span>
                      </div>
                      <p className="text-xs text-foreground-600 leading-relaxed mb-1.5">{entry.policyDescription}</p>
                      <p className="text-xs text-foreground-400">
                        Type: {entry.technologyType} · Duration: {entry.duration} · {entry.partyType === 'first' ? 'First-party' : 'Third-party'}
                      </p>
                    </div>
                  ))}
                </section>

                {/* ============================================================ */}
                {/* 4. Preferences */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="preferences" number="4" label="Preference technologies" />
                  <p className="mb-4">
                    These technologies are used to remember choices that affect how GarageFlow looks
                    or behaves — for example, the fonts used to display the site.
                  </p>

                  {getEntriesByCategory('preferences').length > 0 ? (
                    getEntriesByCategory('preferences').map((entry) => (
                      <div key={entry.id} className="mb-3 p-4 bg-background-50 border border-background-200 rounded-lg">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2">
                          <span className="font-semibold text-foreground-900 text-sm">{entry.name}</span>
                          <span className="text-xs text-foreground-500">— {entry.provider}</span>
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-secondary-100 text-secondary-700">
                            Optional
                          </span>
                        </div>
                        <p className="text-xs text-foreground-600 leading-relaxed mb-1.5">{entry.policyDescription}</p>
                        <p className="text-xs text-foreground-400">
                          Type: {entry.technologyType} · Duration: {entry.duration} · {entry.partyType === 'first' ? 'First-party' : 'Third-party'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-foreground-500 italic">
                      GarageFlow does not currently use technologies in this category.
                    </p>
                  )}
                </section>

                {/* ============================================================ */}
                {/* 5. Analytics */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="analytics" number="5" label="Analytics technologies" />
                  <p className="mb-4">
                    With your consent, GarageFlow uses one optional analytics technology to count
                    how many distinct visitors are currently using the website. This powers a
                    wallboard that shows whether people are online right now.
                  </p>
                  <p className="mb-4">
                    This technology is anonymous by design. It sends only a randomly generated
                    session identifier and the type of signal (a page view, or a heartbeat sent
                    about once a minute while you are on the site). It never collects your name,
                    email, IP address, device details, page addresses or any other personal data,
                    and it does not use fingerprints.
                  </p>

                  {getEntriesByCategory('analytics').length > 0 ? (
                    getEntriesByCategory('analytics').map((entry) => (
                      <div key={entry.id} className="mb-3 p-4 bg-background-50 border border-background-200 rounded-lg">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2">
                          <span className="font-semibold text-foreground-900 text-sm">{entry.name}</span>
                          <span className="text-xs text-foreground-500">— {entry.provider}</span>
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-foreground-100 text-foreground-600">
                            Optional
                          </span>
                        </div>
                        <p className="text-xs text-foreground-600 leading-relaxed mb-1.5">{entry.policyDescription}</p>
                        <p className="text-xs text-foreground-400">
                          Type: {entry.technologyType} · Duration: {entry.duration} · {entry.partyType === 'first' ? 'First-party' : 'Third-party'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-foreground-500 italic">
                      GarageFlow does not currently use technologies in this category.
                    </p>
                  )}
                </section>

                {/* ============================================================ */}
                {/* 6. Marketing */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="marketing" number="6" label="Marketing technologies" />
                  <p className="mb-4">
                    Marketing technologies include advertising cookies, retargeting pixels,
                    cross-site tracking and advertising-measurement tools. These technologies can
                    track your browsing across different websites and build a profile of your
                    interests.
                  </p>
                  <p className="text-sm text-foreground-500 italic">
                    GarageFlow does not currently use marketing or advertising technologies. If that
                    changes, this policy will be updated and you will be asked to give explicit
                    consent before any marketing technologies are activated.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 7. Third-party content */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="third-party" number="7" label="Third-party content" />
                  <p className="mb-4">
                    Some pages on GarageFlow may include content or functionality provided by
                    third-party services. These services may set their own cookies or collect
                    information independently.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    Payment processing
                  </h3>
                  <p className="mb-3">
                    When you make a payment through GarageFlow, card information is entered into
                    Stripe&apos;s secure payment interface. Stripe may set cookies that are
                    strictly necessary for the payment flow you have requested. These cookies are
                    governed by Stripe&apos;s own privacy and cookie policies.
                  </p>
                  <p className="text-sm text-foreground-600 mb-4">
                    The payment flow is only triggered when you actively choose to make a payment or
                    subscribe. Stripe resources are not loaded on pages where no payment is being
                    made.
                  </p>

                  <h3 className="text-base font-semibold text-foreground-900 mb-2">
                    External links and embedded services
                  </h3>
                  <p className="mb-3">
                    Our website may link to external services such as our{' '}
                    <Link to="/status" className="text-primary-600 hover:text-primary-700 underline">Status page</Link>{' '}
                    or the ICO website. These are separate websites with their own cookie and
                    privacy policies. We do not control what cookies those sites may set.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 8. Your choices */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="choices" number="8" label="Your choices" />
                  <p className="mb-4">
                    When you first visit GarageFlow, a consent banner appears asking you to choose
                    how optional technologies are used. You can:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>
                      <strong>Accept all:</strong> allow all categories of technology.
                    </li>
                    <li>
                      <strong>Reject non-essential:</strong> only allow strictly necessary
                      technologies — the ones the site needs to work.
                    </li>
                    <li>
                      <strong>Manage preferences:</strong> choose which specific categories to
                      allow, and view detailed information about each technology.
                    </li>
                  </ul>

                  <div className="p-4 bg-accent-50 border border-accent-200/70 rounded-lg mb-4">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Rejecting is as easy as accepting.</strong> The &ldquo;Accept all&rdquo;
                      and &ldquo;Reject non-essential&rdquo; buttons have equal visual prominence. We
                      do not use colour, size or placement to push you towards one choice. Optional
                      categories are off by default and are never pre-enabled.
                    </p>
                  </div>

                  <p className="mb-3">
                    You can change your choices at any time:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>
                      Click <strong>Cookie Settings</strong> in the footer of any GarageFlow page.
                    </li>
                    <li>
                      Click the <strong>Cookie Settings</strong> button at the top of this page.
                    </li>
                    <li>
                      When you change your mind, updating your choice is as simple as it was to make it in the first place.
                    </li>
                  </ul>

                  <button
                    type="button"
                    onClick={openPreferences}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-settings-3-line"></i>
                    Manage your cookie settings
                  </button>
                </section>

                {/* ============================================================ */}
                {/* 9. How long choices last */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="duration" number="9" label="How long choices last" />
                  <p className="mb-3">
                    Your cookie preferences are stored in your browser&apos;s local storage and are
                    valid for {REVIEW_MONTHS} months. After that period, we will ask you to review
                    your choices.
                  </p>
                  <p className="mb-3">
                    We will also ask you to make a fresh choice sooner if:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
                    <li>A new optional purpose or technology category is added.</li>
                    <li>A new material third party is added that would set cookies or access storage.</li>
                    <li>This policy is meaningfully changed.</li>
                    <li>Your existing choice record is corrupted or has expired.</li>
                  </ul>
                  <p>
                    We do not repeatedly ask people who have already made a valid, current choice.
                    The consent record stores only the policy version, your category choices, a
                    timestamp and a review date — no personal identifiers.
                  </p>
                </section>

                {/* ============================================================ */}
                {/* 10. Browser controls */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="browser" number="10" label="Browser controls" />
                  <p className="mb-3">
                    In addition to the GarageFlow preference centre, you can manage or delete
                    cookies and site data through your browser settings. Most browsers let you:
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-4">
                    <li>See what cookies and site data are stored.</li>
                    <li>Delete some or all of them.</li>
                    <li>Block third-party cookies.</li>
                    <li>Block all cookies from specific sites.</li>
                    <li>Clear local storage and other site data.</li>
                  </ul>

                  <div className="p-4 bg-accent-50 border border-accent-200/70 rounded-lg mb-4">
                    <p className="text-sm text-accent-900 leading-relaxed">
                      <strong>Important things to know about browser controls:</strong>
                    </p>
                    <ul className="list-disc list-outside ml-5 mt-2 space-y-1 text-sm text-accent-800">
                      <li>Blocking strictly necessary technologies may prevent account sign-in, payment flows and other essential features from working.</li>
                      <li>Your browser&apos;s cookie settings apply to all websites — they do not communicate the granular category choices you made in our preference centre.</li>
                      <li>If you delete your consent record through your browser, the consent banner will appear again on your next visit.</li>
                      <li>Browser &ldquo;Do Not Track&rdquo; (DNT) signals are not a substitute for consent controls. GarageFlow does not currently respond to DNT signals because there is no agreed industry standard for how to interpret them.</li>
                    </ul>
                  </div>
                </section>

                {/* ============================================================ */}
                {/* 11. Changes to this policy */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="changes" number="11" label="Changes to this policy" />
                  <p className="mb-3">
                    This policy and the underlying technology registry are reviewed when we add,
                    remove or change technologies, or when our purposes for using them change.
                  </p>
                  <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
                    <li>The version number and effective date will be updated when changes are made.</li>
                    <li>If we add a new optional technology or purpose, you will be asked to make a fresh consent choice.</li>
                    <li>Material changes to this policy will be communicated through the Service or the consent banner.</li>
                    <li>This policy will not be applied retrospectively without a lawful basis.</li>
                  </ul>
                </section>

                {/* ============================================================ */}
                {/* 12. Contact details */}
                {/* ============================================================ */}
                <section>
                  <SectionHeading id="contact" number="12" label="Contact details" />
                  <p className="mb-4">
                    If you have questions about this Cookie Policy or about how GarageFlow handles
                    your information more generally, please contact us using the details below or
                    through the Support Centre.
                  </p>
                  <LegalContact />
                  <div className="mt-4 p-4 bg-background-100 rounded-lg">
                    <p className="text-sm text-foreground-600">
                      <strong>Support:</strong> For general questions, visit{' '}
                      <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">GarageFlow Support</Link>.
                    </p>
                  </div>

                  {/* Links */}
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <Link to="/privacy" className="text-primary-600 hover:text-primary-700 underline font-medium">Privacy Notice</Link>
                    <Link to="/terms" className="text-primary-600 hover:text-primary-700 underline font-medium">Terms of Service</Link>
                    <Link to="/security" className="text-primary-600 hover:text-primary-700 underline font-medium">Security</Link>
                  </div>
                </section>

                {/* ============================================================ */}
                {/* Technology inventory */}
                {/* ============================================================ */}
                <section>
                  <h2 className="text-lg font-semibold text-foreground-950 font-heading pt-2 mb-4 scroll-mt-28">
                    Technology inventory
                  </h2>
                  <p className="mb-5">
                    The table below lists every technology we are aware of that stores or accesses
                    information on your device through the GarageFlow public website and application
                    entry pages. Click the filter tabs to see technologies by category. This
                    information is current as of {LAST_UPDATED}.
                  </p>
                  <TechnologyTable />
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
                      This Cookie Policy and consent manager require final UK privacy/legal review before production launch
                    </p>
                    <p className="text-sm text-accent-800 leading-relaxed">
                      The technology registry on which this policy is based was compiled through a
                      frontend codebase audit conducted on {EFFECTIVE_DATE}. The policy text,
                      consent flow and runtime enforcement have been drafted to reflect verified
                      technologies only — a single optional, consent-gated anonymous
                      visitor-presence signal, with no advertising, profiling or personal-data
                      tracking. However, the implementation should be reviewed by a UK privacy
                      specialist before publication to confirm that the categorisations, lawful
                      bases and consent mechanisms are appropriate.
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
          body { font-size: 11pt; line-height: 1.6; color: #000; }
          h1 { font-size: 16pt; }
          h2 { font-size: 13pt; }
          a { color: #000; text-decoration: none; }
          .print\\:block { display: block !important; }
          table { font-size: 9pt; }
        }
      `}</style>
    </PageLayout>
  );
}