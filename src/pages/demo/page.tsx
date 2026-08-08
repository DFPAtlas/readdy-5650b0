import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import BookingCalendar from '@/components/feature/BookingCalendar';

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
                href="#book-demo"
                className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap"
              >
                <i className="ri-calendar-event-line mr-2 text-base" aria-hidden="true"></i>
                Book a Demo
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

      {/* Book demo calendar */}
      <section id="book-demo" className="py-14 md:py-20 bg-accent-50">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Book your GarageFlow demo
            </h2>
            <p className="mt-3 text-base text-foreground-600">
              Pick a date and time that works for your team. Tell us a bit about your garage and we will tailor the walkthrough to you.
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
              submit: 'Book Demo',
              submitting: 'Booking…',
              successMessage: 'Your demo has been booked! We will be in touch to confirm.',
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
              href="#book-demo"
              className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-background-50 text-primary-600 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <i className="ri-calendar-event-line mr-2 text-base" aria-hidden="true"></i>
              Book a Demo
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