import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

export function BenefitsSection() {
  const benefits = [
    { icon: 'ri-phone-find-line', title: 'Fewer missed calls', desc: 'Capture customer details when staff are busy in the workshop or dealing with another customer.' },
    { icon: 'ri-file-info-line', title: 'Better call information', desc: 'Know who is calling and why before speaking to them — no more guessing.' },
    { icon: 'ri-speed-line', title: 'Faster callbacks', desc: 'See every callback in one organised list with the reason and vehicle details ready.' },
    { icon: 'ri-calendar-check-line', title: 'Cleaner bookings', desc: 'Turn calls into structured booking requests with vehicle information already attached.' },
    { icon: 'ri-emotion-happy-line', title: 'Better customer experience', desc: 'Customers receive a clear response even during busy workshop periods.' },
    { icon: 'ri-settings-3-line', title: 'More staff control', desc: 'Garage staff decide whether to connect, call back or send a booking link.' },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Useful support without adding more office work
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {benefits.map((b, i) => (
            <div key={i} className="bg-background-50 border border-background-200 rounded-xl p-5 flex gap-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-accent-50 flex-shrink-0">
                <i className={`${b.icon} text-accent-500 text-lg`}></i>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground-900 mb-1">{b.title}</h3>
                <p className="text-sm text-foreground-600 leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Does the AI tell customers that it is an AI?',
      a: 'Yes. The assistant should clearly identify itself at the beginning of the call so the customer understands they are speaking to an automated service working on behalf of the garage.',
    },
    {
      q: 'Can it diagnose a vehicle fault?',
      a: 'No. It can collect symptoms and prepare an initial summary, but the garage must inspect the vehicle. The AI does not attempt to confirm or rule out any mechanical fault.',
    },
    {
      q: 'Can it transfer calls to staff?',
      a: 'Yes. It can offer transfer, callback and booking-link options depending on the garage setup. Staff can accept the call when they are available.',
    },
    {
      q: 'Can the garage keep its existing number?',
      a: 'This will depend on the selected VoIP provider and whether the number is ported, connected or forwarded. The AI service works alongside the garage&apos;s chosen telephone setup.',
    },
    {
      q: 'What happens if nobody answers?',
      a: 'The system can save the call, collect a message and create a callback task. The customer receives a clear response and the garage does not lose the enquiry.',
    },
    {
      q: 'Can it recognise returning customers?',
      a: 'Yes, where the telephone number and customer record match. The assistant can reference previous visits, vehicles, upcoming MOT dates and past recommendations.',
    },
    {
      q: 'Can it book directly into the calendar?',
      a: 'It can create booking requests and, where enabled, offer available times. The garage can choose whether staff approval is required before a booking is confirmed.',
    },
    {
      q: 'Are calls recorded?',
      a: 'Recording should be optional and controlled by the garage, with clear notices and consent rules applied. The system supports both recorded and non-recorded call handling.',
    },
    {
      q: 'Can staff take over a call?',
      a: 'Yes. Staff should be able to accept a transfer or take over where required. The AI provides a summary before handing over so the staff member has context.',
    },
    {
      q: 'Does it work outside opening hours?',
      a: 'It can collect enquiries, messages and booking requests outside normal hours if enabled. The garage can choose which hours the AI should be active.',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100/60">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Common questions
          </h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i} className="bg-background-50 border border-background-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer group"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-semibold text-foreground-900 pr-4 group-hover:text-primary-600 transition-colors">{faq.q}</span>
                  <i className={`ri-arrow-down-s-line text-foreground-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}></i>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ${isOpen ? 'max-h-96' : 'max-h-0'}`}
                >
                  <p className="px-5 pb-4 text-sm text-foreground-600 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
          Make every customer call easier to manage
        </h2>
        <p className="mt-4 text-base text-foreground-500 leading-relaxed max-w-2xl mx-auto">
          Give customers a helpful first response and give your team the information they need before taking over.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/demo">
            <Button variant="primary" size="lg">Book a Demo</Button>
          </Link>
          <Link to="/founding-application">
            <Button variant="outline" size="lg" className="border-background-300 text-foreground-300 hover:bg-background-200/50 hover:text-foreground-950">
              Join Founding Programme
            </Button>
          </Link>
        </div>
        <p className="mt-5 text-xs text-foreground-600">
          AI call features will depend on the garage&apos;s selected phone and VoIP setup.
        </p>
      </div>
    </section>
  );
}