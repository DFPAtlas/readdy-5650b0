import { useState, useMemo, useRef, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import BookingCalendar from '@/components/feature/BookingCalendar';

const SUPABASE_FUNCTION_URL = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/submit-public-enquiry`;

function generateIdempotencyKey(): string {
  return `${Date.now()}-${crypto.randomUUID()}`;
}

const DEMO_INCLUDES = [
  {
    icon: 'ri-dashboard-line',
    title: 'Workshop dashboard walkthrough',
    description: 'See how the workshop board, diary and job cards work in a real garage setting.',
  },
  {
    icon: 'ri-customer-service-2-line',
    title: 'AI receptionist demo',
    description: 'Hear how the AI telephone receptionist handles calls, captures details and creates bookings.',
  },
  {
    icon: 'ri-smartphone-line',
    title: 'Technician mobile tools',
    description: 'Explore the mobile workspace your technicians will use to log work, add photos and track time.',
  },
  {
    icon: 'ri-bank-card-line',
    title: 'Payments and invoicing',
    description: 'See how quotes become invoices, payment links work, and Stripe integrates for card payments.',
  },
  {
    icon: 'ri-store-2-line',
    title: 'Parts and stock control',
    description: 'Walk through supplier price comparison, purchase orders, delivery scanning and low-stock alerts.',
  },
  {
    icon: 'ri-line-chart-line',
    title: 'Reporting and profitability',
    description: 'Review the financial dashboards, staff performance reports and workshop profitability tools.',
  },
];

const INTEREST_AREAS = [
  'Workshop dashboard',
  'AI receptionist',
  'Technician tools',
  'Payments & invoicing',
  'Parts & stock',
  'Reporting',
  'Customer portal',
  'Fleet management',
];

const DEMO_STEPS = [
  {
    step: 1,
    title: 'Pick a time',
    description: 'Choose a date and time that works for your team. Most demos take 30–45 minutes.',
  },
  {
    step: 2,
    title: 'Tell us about your garage',
    description: 'Share a few details about your workshop — how many bays, staff, and what challenges you face.',
  },
  {
    step: 3,
    title: 'Join the walkthrough',
    description: 'Meet over a video call. We will tailor the demo to your specific needs and answer every question.',
  },
  {
    step: 4,
    title: 'Decide with confidence',
    description: 'No pressure. Take your time, explore the founding programme, or subscribe when you are ready.',
  },
];

const FAQS = [
  {
    q: 'How long does a demo take?',
    a: 'Most demos take 30 to 45 minutes. We can go longer if you have lots of questions — we will not rush you.',
  },
  {
    q: 'Who should attend?',
    a: 'Anyone involved in running your garage day-to-day. Typically the owner, workshop manager and perhaps a senior technician. There is no limit on attendees.',
  },
  {
    q: 'Is this a sales call?',
    a: 'It is a practical walkthrough. We show you the platform, answer your questions honestly, and let you decide if GarageFlow fits your garage. There is no hard sell.',
  },
  {
    q: 'Can I see it working with real data?',
    a: 'Yes. We use a demonstration garage with realistic customer records, vehicles, jobs and parts so you can see exactly how the platform works in a busy workshop.',
  },
  {
    q: 'What if I am not technical?',
    a: 'GarageFlow is built for people who run garages, not IT departments. If you can use a smartphone, you can use GarageFlow. We will take it at your pace.',
  },
  {
    q: 'Can we talk about the founding programme?',
    a: 'Absolutely. We can explain the founding garage programme, the 60-day pilot, onboarding process and what happens after acceptance. You can also apply directly at any time.',
  },
  {
    q: 'Do I need anything for the demo?',
    a: 'A computer or tablet with an internet connection and about 30 minutes. A second screen is helpful but not required.',
  },
  {
    q: 'Can you demo the AI receptionist?',
    a: 'Yes. We can play recorded calls, show you how the AI handles different scenarios, and explain setup, call flows and compliance requirements.',
  },
];

export default function Demo() {
  return (
    <PageLayout>
      {/* Hero */}
      <section className="py-16 md:py-24 lg:py-28 bg-background-50">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs font-semibold text-accent-600 uppercase tracking-widest mb-4">
              Book a Demo
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground-950 font-heading tracking-tight">
              See GarageFlow in your workshop
            </h1>
            <p className="mt-5 text-base md:text-lg text-foreground-600 leading-relaxed max-w-2xl mx-auto">
              Book a personalised walkthrough with our team. We will show you how GarageFlow handles workshop jobs, customer records, parts, payments and communications — tailored to how your garage actually works.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="#demo-request-form"
                className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap"
              >
                <i className="ri-calendar-event-line mr-2 text-base" aria-hidden="true"></i>
                Request a Demo
              </a>
              <Link
                to="/founding-application"
                className="inline-flex items-center px-6 py-3 text-sm font-semibold text-foreground-700 border border-background-300 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
              >
                Apply for Founding Programme
              </Link>
            </div>

            <div className="mt-6 flex items-center justify-center gap-6 text-xs text-foreground-400">
              <span className="flex items-center gap-1.5">
                <i className="ri-time-line text-sm" aria-hidden="true"></i>
                30–45 minutes
              </span>
              <span className="flex items-center gap-1.5">
                <i className="ri-vidicon-line text-sm" aria-hidden="true"></i>
                Video call
              </span>
              <span className="flex items-center gap-1.5">
                <i className="ri-team-line text-sm" aria-hidden="true"></i>
                No pressure
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* What's included */}
      <section className="py-14 md:py-20 bg-background-100">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              What we will cover
            </h2>
            <p className="mt-3 text-base text-foreground-600">
              Every demo is tailored to your garage, but here is what most garage owners want to see.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {DEMO_INCLUDES.map((item) => (
              <div key={item.title} className="bg-background-50 border border-background-200 rounded-lg p-5">
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-50 text-primary-600 mb-4">
                  <i className={`${item.icon} text-xl`} aria-hidden="true"></i>
                </div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-foreground-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo request form */}
      <DemoRequestForm />

      {/* How it works */}
      <section className="py-14 md:py-20 bg-background-50">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              How a demo works
            </h2>
            <p className="mt-3 text-base text-foreground-600">
              From booking to decision — straightforward and no pressure.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            {DEMO_STEPS.map((step, i) => (
              <div key={step.step} className="flex gap-4 md:gap-6">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full bg-primary-500 text-background-50 text-sm font-bold flex-shrink-0">
                    {step.step}
                  </div>
                  {i < DEMO_STEPS.length - 1 && (
                    <div className="w-0.5 flex-1 bg-background-200 my-2" aria-hidden="true" />
                  )}
                </div>
                <div className={`pb-8 ${i === DEMO_STEPS.length - 1 ? 'pb-0' : ''}`}>
                  <h3 className="text-base font-semibold text-foreground-900">{step.title}</h3>
                  <p className="mt-1 text-sm text-foreground-600 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Book demo calendar — kept as scheduling option */}
      <section id="book-demo-calendar" className="py-14 md:py-20 bg-accent-50">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Pick a time for your demo
            </h2>
            <p className="mt-3 text-base text-foreground-600">
              Select a date and time that works for your team. Submitting your preferred time is a request — the GarageFlow team will confirm your booking.
            </p>
          </div>

          <BookingCalendar
            timeslotsApi="https://readdy.ai/api/public/calendar/timeslots/d587cbb7-6e2b-4048-b8d8-ff55f2077597.e6237877441faf141fa2895f1604400b997b4d10ac3d9eaa46a6f4dd3eedcef8"
            appointmentsApi="https://readdy.ai/api/public/calendar/appointments/d587cbb7-6e2b-4048-b8d8-ff55f2077597.e6237877441faf141fa2895f1604400b997b4d10ac3d9eaa46a6f4dd3eedcef8"
            texts={{
              stepDate: 'Date',
              stepTime: 'Time',
              stepReview: 'Details',
              selectDate: 'Select a date',
              selectTime: 'Select a time slot',
              reviewAndSubmit: 'Your details',
              availableDates: 'Available dates',
              noSlotsAvailable: 'No time slots available for this date.',
              loadingSlots: 'Loading availability…',
              previousMonth: 'Previous month',
              nextMonth: 'Next month',
              modifyTime: 'Change date or time',
              selectedDateTime: 'Your selected time',
              dateLabel: 'Date',
              startTimeLabel: 'Start',
              endTimeLabel: 'End',
              customerName: 'Your name',
              customerPhone: 'Phone number',
              notes: 'Tell us about your garage (optional)',
              notesPlaceholder: 'e.g. number of bays, staff, services you offer, what you want to see in the demo…',
              submit: 'Request Demo',
              submitting: 'Requesting…',
              successMessage: 'Your demo request has been received. The GarageFlow team will contact you to confirm.',
              errorMessage: 'Could not load availability. Please try again.',
              validationNameRequired: 'Please enter your name.',
              validationPhoneRequired: 'Please enter your phone number.',
              validationPhoneInvalid: 'Please enter a valid UK phone number.',
              monday: 'Mon',
              tuesday: 'Tue',
              wednesday: 'Wed',
              thursday: 'Thu',
              friday: 'Fri',
              saturday: 'Sat',
              sunday: 'Sun',
            }}
          />

          <div className="mt-8 text-center">
            <Link
              to="/founding-application"
              className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-accent-700 border border-accent-300 hover:bg-accent-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Apply for Founding Programme instead
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 md:py-20 bg-background-50">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight text-center mb-12">
            Demo questions
          </h2>
          <div className="max-w-3xl mx-auto divide-y divide-background-200">
            {FAQS.map((faq, i) => (
              <details key={i} className="group py-5" open={i === 0}>
                <summary className="flex items-center justify-between cursor-pointer list-none">
                  <h3 className="text-base font-semibold text-foreground-900 pr-6">{faq.q}</h3>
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

      {/* Final CTA */}
      <section className="py-16 md:py-24 bg-primary-600">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
            See how much smoother your workshop can run.
          </h2>
          <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
            A 30-minute demo, tailored to your garage. No pressure, no hard sell — just a practical walkthrough.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#demo-request-form"
              className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-background-50 text-primary-600 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <i className="ri-calendar-event-line mr-2 text-base" aria-hidden="true"></i>
              Request a Demo
            </a>
            <Link
              to="/pricing"
              className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}

function DemoRequestForm() {
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const [serverReference, setServerReference] = useState('');
  const [interestAreas, setInterestAreas] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const idempotencyKey = useMemo(() => generateIdempotencyKey(), []);
  const formLoadedAt = useMemo(() => Date.now(), []);

  const toggleInterest = (area: string) => {
    setInterestAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const honeypot = (formData.get('website_alt') as string)?.trim() || '';
    if (honeypot !== '') {
      setFormState('success');
      setServerMessage('Demo request received');
      setServerReference('GF-DMO-00000000');
      return;
    }

    const name = (formData.get('name') as string)?.trim();
    const email = (formData.get('email') as string)?.trim();
    const garageName = (formData.get('garage_name') as string)?.trim();
    const phone = (formData.get('phone') as string)?.trim();
    const notes = (formData.get('notes') as string)?.trim();
    const consent = formData.get('consent');

    const validationErrors: string[] = [];
    if (!name || name.length < 2) validationErrors.push('Full name is required.');
    if (name && name.length > 120) validationErrors.push('Name must be under 120 characters.');
    if (!email) validationErrors.push('Work email is required.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) validationErrors.push('Please enter a valid email address.');
    if (!garageName) validationErrors.push('Garage or business name is required.');
    if (garageName && garageName.length > 120) validationErrors.push('Garage name must be under 120 characters.');
    if (interestAreas.length === 0) validationErrors.push('Please select at least one area of interest.');
    if (!consent) validationErrors.push('You must agree to the privacy notice.');

    if (validationErrors.length > 0) {
      setServerMessage(validationErrors.join(' '));
      setFormState('error');
      setTimeout(() => errorSummaryRef.current?.focus(), 50);
      return;
    }

    setFormState('submitting');

    try {
      const payload: Record<string, unknown> = {
        enquiry_type: 'demo_request',
        idempotency_key: idempotencyKey,
        form_loaded_at: formLoadedAt,
        source: window.location.pathname,
        privacy_version: '1.0',
        consent_privacy: true,
        consent_marketing: false,
        name,
        email: email.toLowerCase(),
        garage_name: garageName,
        phone: phone || null,
        notes: notes || null,
        interest_areas: interestAreas,
        website_alt: '',
      };

      const res = await fetch(SUPABASE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setFormState('error');
        setServerMessage(
          result.error || "We could not submit your request just now. Your information has not been confirmed as received. Please try again."
        );
        return;
      }

      setFormState('success');
      setServerReference(result.reference || '');
      setServerMessage('Demo request received');
      form.reset();
      setInterestAreas([]);
    } catch {
      setFormState('error');
      setServerMessage("We could not submit your request just now. Your information has not been confirmed as received. Please try again.");
    }
  };

  return (
    <section className="py-14 md:py-20 bg-background-100/70" id="demo-request-form">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Request a GarageFlow demo
          </h2>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Tell us about your garage and what you would like to see. The team will contact you to arrange the demonstration.
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            {formState === 'error' && (
              <div
                ref={errorSummaryRef}
                tabIndex={-1}
                className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 focus:outline-none focus:ring-2 focus:ring-red-400"
                role="alert"
              >
                <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <i className="ri-error-warning-fill text-red-500 text-base" aria-hidden="true"></i>
                </div>
                <p className="text-sm text-red-800 font-medium leading-relaxed">{serverMessage}</p>
              </div>
            )}

            {formState === 'success' && (
              <div className="mb-6 p-5 bg-accent-50 border border-accent-200 rounded-lg" role="status" aria-live="polite">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i className="ri-checkbox-circle-fill text-accent-600 text-lg" aria-hidden="true"></i>
                  </div>
                  <div>
                    <p className="text-sm text-accent-800 font-semibold">Demo request received</p>
                    <p className="text-xs text-accent-600 mt-1">
                      We have received your request. The GarageFlow team will contact you using the details provided to arrange the demonstration.
                    </p>
                    {serverReference && (
                      <p className="text-sm font-mono font-bold text-foreground-900 mt-2 bg-background-50 px-3 py-1.5 rounded border border-accent-200 inline-block">
                        {serverReference}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-5">
              <div>
                <label htmlFor="demo-name" className="block text-sm font-medium text-foreground-800 mb-1.5">
                  Full name <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="demo-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  maxLength={120}
                  disabled={formState === 'submitting'}
                  className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="John Smith"
                />
              </div>

              <div>
                <label htmlFor="demo-email" className="block text-sm font-medium text-foreground-800 mb-1.5">
                  Work email <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="demo-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  disabled={formState === 'submitting'}
                  className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label htmlFor="demo-garage-name" className="block text-sm font-medium text-foreground-800 mb-1.5">
                  Garage or business name <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="demo-garage-name"
                  name="garage_name"
                  type="text"
                  required
                  autoComplete="organization"
                  maxLength={120}
                  disabled={formState === 'submitting'}
                  className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="Smith &amp; Sons Auto Services"
                />
              </div>

              <div>
                <label htmlFor="demo-phone" className="block text-sm font-medium text-foreground-800 mb-1.5">
                  Phone number <span className="text-xs text-foreground-400">(optional)</span>
                </label>
                <input
                  id="demo-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  disabled={formState === 'submitting'}
                  className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="01234 567890"
                />
              </div>

              <div>
                <fieldset>
                  <legend className="block text-sm font-medium text-foreground-800 mb-2">
                    Areas of interest <span className="text-red-500" aria-hidden="true">*</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {INTEREST_AREAS.map((area) => {
                      const selected = interestAreas.includes(area);
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => toggleInterest(area)}
                          disabled={formState === 'submitting'}
                          className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-full border transition-colors cursor-pointer whitespace-nowrap ${
                            selected
                              ? 'bg-primary-50 border-primary-300 text-primary-700'
                              : 'bg-background-50 border-background-200 text-foreground-600 hover:border-background-300'
                          }`}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              <div>
                <label htmlFor="demo-notes" className="block text-sm font-medium text-foreground-800 mb-1.5">
                  Notes <span className="text-xs text-foreground-400">(optional)</span>
                </label>
                <textarea
                  id="demo-notes"
                  name="notes"
                  rows={3}
                  maxLength={2000}
                  disabled={formState === 'submitting'}
                  className="w-full px-4 py-2.5 text-sm text-foreground-900 bg-background-50 border border-background-300 rounded-lg placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-shadow resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="Tell us about your workshop — number of bays, staff, services offered, and what you would most like to see in the demo."
                />
              </div>

              <div className="flex items-start gap-3">
                <input
                  id="demo-consent"
                  name="consent"
                  type="checkbox"
                  required
                  disabled={formState === 'submitting'}
                  className="mt-1 h-4 w-4 rounded border-background-300 text-primary-500 focus:ring-primary-400 cursor-pointer"
                />
                <label htmlFor="demo-consent" className="text-sm text-foreground-600 leading-relaxed">
                  I have read the GarageFlow{' '}
                  <Link to="/privacy" className="text-primary-500 underline hover:text-primary-600 transition-colors">
                    Privacy Notice
                  </Link>{' '}
                  and understand how my information will be used to respond to this request.
                </label>
              </div>

              <input
                type="text"
                name="website_alt"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                readOnly
                className="honeypot-field"
              />

              <button
                type="submit"
                disabled={formState === 'submitting'}
                className="w-full sm:w-auto px-8 py-3 text-sm font-semibold bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
              >
                {formState === 'submitting' ? (
                  <span className="flex items-center justify-center gap-2">
                    <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true"></i>
                    Submitting...
                  </span>
                ) : (
                  'Send demo request'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}