import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/base/Button';

const faqs = [
  {
    q: 'Can GarageFlow replace our workshop whiteboard?',
    a: 'GarageFlow provides a live digital workshop board showing job stages, assigned technicians and attention states. A garage can still keep any physical board required by its own processes.',
  },
  {
    q: 'Can technicians use it on mobile phones?',
    a: 'Yes. The technician workspace is designed for phones and tablets with clear job information and large workshop-friendly controls.',
  },
  {
    q: 'Can technicians add photos and notes?',
    a: 'Yes. Authorised technicians can add job notes, inspection evidence and attachments according to their permissions.',
  },
  {
    q: 'Does GarageFlow diagnose vehicle faults?',
    a: 'No. GarageFlow records customer descriptions, technician findings and workshop decisions. Diagnosis remains the responsibility of qualified garage staff.',
  },
  {
    q: 'Can customers approve additional work?',
    a: 'Yes. The garage can prepare a quote or additional-work request and send a secure approval link. The customer&apos;s decision is recorded against the job.',
  },
  {
    q: 'Can I see how long technicians spend on jobs?',
    a: 'Supported plans allow labour-time recording and technician reporting. Results depend on staff recording time accurately.',
  },
  {
    q: 'Does it support digital inspections?',
    a: 'Yes. Garages can use structured inspection templates, record findings, add notes and attach evidence.',
  },
  {
    q: 'Can I control what each employee sees?',
    a: 'Yes. Access is based on the user&apos;s active garage membership and assigned role.',
  },
  {
    q: 'Can parts be allocated to individual jobs?',
    a: 'Yes. Parts can be requested, reserved or recorded against a job, with stock and purchase-order workflows available on eligible plans.',
  },
  {
    q: 'Is GarageFlow an MOT testing system?',
    a: 'No. GarageFlow can help manage MOT-related bookings and workshop records, but it does not replace official DVSA MOT testing systems or legal requirements.',
  },
];

export function WorkshopFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-background-100">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Frequently asked questions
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
                  <span className="text-sm font-semibold text-foreground-900 pr-4 group-hover:text-primary-600 transition-colors">
                    {faq.q}
                  </span>
                  <i
                    className={`ri-arrow-down-s-line text-foreground-400 transition-transform flex-shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  ></i>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ${
                    isOpen ? 'max-h-96' : 'max-h-0'
                  }`}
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

export function WorkshopFinalCTA() {
  return (
    <section className="py-16 md:py-24 lg:py-28 bg-primary-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Bring your workshop diary, job cards and technicians into one clear workflow.
        </h2>
        <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
          Apply for the GarageFlow Founding Garage Programme or book a practical walkthrough for your team.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/founding-application">
            <Button variant="secondary" size="lg">
              Apply for Founding Access
            </Button>
          </Link>
          <Link
            to="/demo"
            className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/30 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            Book a Workshop Demo
          </Link>
        </div>
        <p className="mt-5 text-sm text-primary-200">
          No payment card required to apply.
        </p>
      </div>
    </section>
  );
}