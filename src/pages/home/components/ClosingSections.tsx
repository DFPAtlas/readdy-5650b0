import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';
import { PricingCard } from '@/components/feature/Card';
import { HOMEPAGE_PLANS } from '@/data/pricing';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: 'ri-dashboard-line' },
  { id: 'workshop', label: 'Workshop', icon: 'ri-tools-line' },
  { id: 'customers', label: 'Customers', icon: 'ri-user-heart-line' },
  { id: 'parts', label: 'Parts', icon: 'ri-store-2-line' },
  { id: 'staff', label: 'Staff', icon: 'ri-team-line' },
  { id: 'payments', label: 'Payments', icon: 'ri-bank-card-line' },
];

function DashboardTab() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[
        { value: '8', label: 'Booked today' },
        { value: '5', label: 'In progress' },
        { value: '3', label: 'Approvals needed' },
        { value: '£2,840', label: 'Sales this week' },
      ].map((s, i) => (
        <div key={i} className="bg-background-100 rounded-lg p-3 text-center">
          <p className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">{s.value}</p>
          <p className="text-[11px] text-foreground-500">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

function WorkshopTab() {
  const cols = ['Arrived', 'Diagnosing', 'Repairing', 'Ready'];
  const items = [
    ['GH14 JKL\nToyota Auris', 'CD73 ABC\nBMW 3 Series', 'YK21 MOT\nVW Golf', 'LM67 VAN\nFord Transit'],
    ['MN23 PQR\nAudi A3', 'ST45 UVW\nMercedes A', 'UV34 WXY\nFord Kuga', 'DE45 FGH\nMini Cooper'],
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {cols.map((col, ci) => (
        <div key={col} className="bg-background-100 rounded-lg p-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold text-foreground-700 uppercase tracking-wider">{col}</span>
            <span className="text-[10px] text-foreground-400 bg-background-200 px-1.5 py-0.5 rounded-full">2</span>
          </div>
          <div className="space-y-1.5">
            {[0, 1].map((row) => {
              const parts = items[row][ci].split('\n');
              return (
                <div key={row} className="bg-background-50 border border-background-200 rounded p-1.5">
                  <span className="font-mono text-[10px] font-bold text-foreground-900">{parts[0]}</span>
                  <p className="text-[9px] text-foreground-500">{parts[1]}</p>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function CustomersTab() {
  return (
    <div className="bg-background-100 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-bold">ST</div>
        <div>
          <p className="text-sm font-semibold text-foreground-900">Sarah Taylor</p>
          <span className="text-xs text-foreground-500">AB18 XYZ — Ford Focus</span>
        </div>
      </div>
      <div className="space-y-1.5">
        {[
          { date: '14 Mar 2026', work: 'Full service' },
          { date: '8 Jan 2026', work: 'Front brake pads' },
          { date: '20 Sep 2025', work: 'MOT passed' },
        ].map((h, i) => (
          <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-background-200 last:border-0">
            <span className="text-foreground-700">{h.work}</span>
            <span className="text-foreground-400">{h.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PartsTab() {
  return (
    <div className="bg-background-100 rounded-lg p-3">
      <div className="grid grid-cols-3 gap-2 text-[10px] font-semibold text-foreground-700 uppercase tracking-wider mb-2 px-2">
        <span>Supplier</span><span>Price</span><span>Delivery</span>
      </div>
      {[
        { name: 'Supplier A', price: '£86.40', delivery: 'Today' },
        { name: 'Supplier B', price: '£79.20', delivery: 'Tomorrow' },
        { name: 'Supplier C', price: '£91.50', delivery: 'Collection' },
      ].map((s, i) => (
        <div key={i} className="grid grid-cols-3 gap-2 px-2 py-1.5 text-xs border-b border-background-200 last:border-0">
          <span className="text-foreground-800 font-medium">{s.name}</span>
          <span className="text-foreground-700">{s.price}</span>
          <span className="text-foreground-500">{s.delivery}</span>
        </div>
      ))}
    </div>
  );
}

function StaffTab() {
  return (
    <div className="space-y-2">
      {[
        { name: 'Dave', jobs: 3, status: 'Active' },
        { name: 'Pete', jobs: 2, status: 'Active' },
        { name: 'Ali', jobs: 2, status: 'Active' },
        { name: 'Tom', jobs: 0, status: 'Off today' },
      ].map((s, i) => (
        <div key={i} className="flex items-center justify-between bg-background-100 rounded-lg p-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xs font-bold">
              {s.name[0]}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground-900">{s.name}</p>
              <p className="text-[11px] text-foreground-500">{s.jobs} jobs today</p>
            </div>
          </div>
          <StatusBadge label={s.status} size="sm" variant={s.status === 'Active' ? 'positive' : 'neutral'} />
        </div>
      ))}
    </div>
  );
}

function PaymentsTab() {
  return (
    <div className="bg-background-100 rounded-lg p-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-foreground-600">Today&apos;s sales</span>
        <span className="text-lg font-bold text-foreground-950 font-heading">£1,860</span>
      </div>
      <div className="space-y-1.5">
        {[
          { customer: 'John Davies', amount: '£342.00', status: 'Paid' },
          { customer: 'Emma Wilson', amount: '£55.00', status: 'Paid' },
          { customer: 'Robert Brown', amount: '£185.00', status: 'Part-paid' },
          { customer: 'Lisa Taylor', amount: '£420.00', status: 'Unpaid' },
        ].map((p, i) => (
          <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-background-200 last:border-0">
            <span className="text-foreground-700">{p.customer}</span>
            <div className="flex items-center gap-2">
              <span className="text-foreground-800 font-medium">{p.amount}</span>
              <StatusBadge label={p.status} size="sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductPreviewSection() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardTab />;
      case 'workshop': return <WorkshopTab />;
      case 'customers': return <CustomersTab />;
      case 'parts': return <PartsTab />;
      case 'staff': return <StaffTab />;
      case 'payments': return <PaymentsTab />;
      default: return <DashboardTab />;
    }
  };

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            One system for the whole garage
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Everything connected — from the customer call through to the final invoice.
          </p>
        </div>

        <div className="bg-background-50 border border-background-200 rounded-xl overflow-hidden shadow-sm">
          <div className="border-b border-background-200 px-2 pt-2 overflow-x-auto">
            <div className="flex whitespace-nowrap min-w-max md:min-w-0 md:flex-wrap">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    activeTab === tab.id
                      ? 'text-primary-600 bg-background-50 border-b-2 border-primary-500 -mb-[2px]'
                      : 'text-foreground-500 hover:text-foreground-700'
                  }`}
                >
                  <i className={`${tab.icon} text-base`}></i>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 md:p-6">
            {renderTab()}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustAndValuesSection() {
  const trustCards = [
    {
      icon: 'ri-team-line',
      title: 'Designed for small UK garage teams',
      description: 'Built specifically for independent garages, MOT centres and small workshop teams — not enterprise software for large dealership chains.',
    },
    {
      icon: 'ri-smartphone-line',
      title: 'Mobile-friendly workshop tools',
      description: 'Staff mobile view shows assigned jobs, clocking in and out, notes and photos — all with large touch targets suitable for workshop use.',
    },
    {
      icon: 'ri-shield-check-line',
      title: 'Garage-controlled approvals',
      description: 'The garage always remains in control of the workshop diary. Customer booking requests go through staff review before being confirmed.',
    },
    {
      icon: 'ri-compass-3-line',
      title: 'Guided founding-garage onboarding',
      description: 'The 60-day founding programme includes structured onboarding, hands-on setup support, and regular check-ins to get your workshop running smoothly.',
    },
    {
      icon: 'ri-price-tag-3-line',
      title: 'Clear pricing with no card required to apply',
      description: 'Founding garages get 60 days free, then Workshop for £69/month for the first 12 months. No payment card needed to submit an application.',
    },
    {
      icon: 'ri-tools-line',
      title: 'Mechanical decisions remain with qualified garage staff',
      description: 'The AI receptionist collects customer descriptions but does not diagnose vehicles. All mechanical faults must be inspected by a qualified technician.',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Built around the realities of an independent garage
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            GarageFlow is designed to make your day simpler without getting in the way of how you work.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6 max-w-5xl mx-auto">
          {trustCards.map((card, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-lg p-5 md:p-6 hover:border-background-300 transition-colors">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-secondary-100 text-secondary-600 mb-4">
                <i className={`${card.icon} text-lg`} aria-hidden="true"></i>
              </div>
              <h3 className="text-sm font-semibold text-foreground-900 mb-2">{card.title}</h3>
              <p className="text-sm text-foreground-600 leading-relaxed">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingPreviewSection() {
  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Simple pricing for independent garages
          </h2>
          <p className="mt-3 text-base text-foreground-600">
            Choose the plan that fits your workshop. Founding garages get 60 days free, then Workshop for £69/month for the first 12 months.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-700 bg-accent-50 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-500" aria-hidden="true"></span>
            Limited to 20 founding garages
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-4xl mx-auto">
          {HOMEPAGE_PLANS.map((plan) => (
            <div key={plan.name} className="relative">
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center px-3 py-1 text-[11px] font-bold rounded-full bg-primary-500 text-background-50 whitespace-nowrap z-10">
                  {plan.badge}
                </span>
              )}
              <PricingCard
                name={plan.name}
                price={plan.price}
                period={plan.period}
                description=""
                features={plan.features}
                ctaLabel={plan.name === 'Pro' ? 'Join Founding Programme' : 'Join Founding Programme'}
                ctaHref="/founding-application"
                highlighted={plan.highlighted}
              />
            </div>
          ))}
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-foreground-600 mb-3">
            Need multiple locations? GarageFlow Network starts from £199/month.
          </p>
          <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors">
            Compare all plans and add-ons
            <i className="ri-arrow-right-line text-base"></i>
          </Link>
        </div>

        <div className="mt-6 text-center">
          <div className="inline-block bg-accent-50 border border-accent-200 rounded-lg px-5 py-3">
            <p className="text-sm text-accent-800 font-medium">
              Founding garages: 60 days free, then Workshop for £69/month for the first 12 paid months.
            </p>
            <p className="text-xs text-accent-600 mt-1">
              Limited to 20 accepted garages. No card required to apply.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeFAQSection() {
  const faqs = [
    {
      q: 'Is this designed for small garages?',
      a: 'Yes. The platform is built specifically for independent garages, MOT centres and small workshop teams. It is designed to be practical and straightforward — not complicated enterprise software for large dealership chains.',
    },
    {
      q: 'Can customers book online?',
      a: 'Yes. Customers can request bookings through the customer portal or via a booking link sent by the AI receptionist. The garage always remains in control of the workshop diary.',
    },
    {
      q: 'Can staff use it on a mobile phone?',
      a: 'Yes. The staff mobile view shows today&apos;s assigned jobs, allows clocking in and out, lets technicians add notes and photos, and supports part scanning — all with large touch targets suitable for workshop use.',
    },
    {
      q: 'Does the AI diagnose the vehicle?',
      a: 'No. The AI receptionist collects customer descriptions of the issue and produces an initial summary for the garage. All mechanical faults must still be inspected and diagnosed by a qualified technician in the workshop.',
    },
    {
      q: 'Can it manage parts and stock?',
      a: 'Yes. The platform includes supplier price comparison, purchase ordering, delivery scanning, stock level tracking and low-stock alerts. Parts can be allocated directly to specific job cards.',
    },
    {
      q: 'Can customers see their repair history?',
      a: 'Yes. The customer portal shows complete repair and service history, current job progress, invoices and upcoming MOT or service dates. Customers can also use secure one-time links for simple approvals.',
    },
    {
      q: 'Can the garage take card payments?',
      a: 'Yes. The platform integrates with Stripe to accept card payments at the counter and online. You can also send payment links, record cash payments and track part-paid balances.',
    },
    {
      q: 'Can I export records for my accountant?',
      a: 'Yes. The platform keeps income, expense, invoice and payment records together. You can export data as CSV or Excel files and create an accountant pack. Financial summaries are management information and should be reviewed by a qualified accountant.',
    },
    {
      q: 'Can I keep my existing garage phone number?',
      a: 'This depends on your chosen setup. In most cases you can keep your existing phone number. Our support team can explain the options during your trial or demo.',
    },
    {
      q: 'Is there a free trial?',
      a: 'The Founding Garage Programme includes a 60-day free pilot for accepted garages. No payment card is required to apply, and accepted founding garages can continue on the Workshop plan for £69/month for the first 12 paid months.',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-12">
          Frequently asked questions
        </h2>
        <div className="max-w-3xl mx-auto divide-y divide-background-200">
          {faqs.map((faq, i) => (
            <details key={i} className="group py-5" open={i === 0}>
              <summary className="flex items-center justify-between cursor-pointer list-none">
                <h3 className="text-base font-semibold text-foreground-900 pr-6">
                  {faq.q}
                </h3>
                <span className="flex-shrink-0 text-foreground-400 group-open:hidden">
                  <i className="ri-add-line text-lg" aria-hidden="true"></i>
                </span>
                <span className="flex-shrink-0 text-foreground-400 hidden group-open:block">
                  <i className="ri-subtract-line text-lg" aria-hidden="true"></i>
                </span>
              </summary>
              <div className="mt-3 text-sm text-foreground-600 leading-relaxed">
                <p>{faq.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCTASection() {
  return (
    <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Spend less time on admin and more time running your garage.
        </h2>
        <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
          Bring calls, bookings, jobs, customers, parts, staff and payments together in one straightforward platform.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/founding-application">
            <Button variant="secondary" size="lg">
              Apply for Founding Access
            </Button>
          </Link>
          <Link
            to="/demo"
            className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap"
          >
            Book a Demo
          </Link>
        </div>
        <p className="mt-5 text-sm text-primary-200">
          No card required to apply. UK independent garages only during the founding programme.
        </p>
      </div>
    </section>
  );
}