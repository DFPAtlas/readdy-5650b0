import { Link } from 'react-router-dom';

export default function PricingFinalCTA() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            'url("https://readdy.ai/api/search-image?query=Modern%20automotive%20garage%20workshop%20interior%20with%20warm%20ambient%20lighting%2C%20clean%20professional%20environment%2C%20copper%20and%20amber%20tones%2C%20editorial%20photography%20style%2C%20organized%20tools%20and%20equipment%2C%20premium%20atmosphere&width=1600&height=700&seq=pricing-cta-bg-01&orientation=landscape")',
        }}
      />
      <div className="absolute inset-0 bg-foreground-950/80" />

      <div className="relative py-16 md:py-24 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-background-50 bg-background-50/20 px-3 py-1 rounded-full mb-6">
            Get started today
          </span>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
            Ready to bring your workshop into one connected system?
          </h2>
          <p className="mt-4 text-base md:text-lg text-background-100/80 max-w-xl mx-auto leading-relaxed">
            Manage customers, vehicles, workshop jobs, staff, parts, payments
            and communications with GarageFlow.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/founding-application">
              <span className="inline-flex items-center px-6 py-3 text-base font-semibold text-primary-700 bg-background-50 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer">
                Apply for Founding Access
              </span>
            </Link>
            <Link
              to="/demo"
              className="px-5 py-3 text-sm font-semibold text-background-50 border-2 border-background-50/40 rounded-lg hover:bg-background-50/10 transition-colors whitespace-nowrap"
            >
              Book a Demo
            </Link>
          </div>
          <p className="mt-5 text-sm text-background-100/60">
            No card required to apply. UK independent garages only during the
            founding programme.
          </p>
        </div>
      </div>
    </section>
  );
}