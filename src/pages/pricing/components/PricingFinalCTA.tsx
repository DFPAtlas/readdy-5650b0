import { Link } from 'react-router-dom';

export default function PricingFinalCTA() {
  return (
    <section className="py-14 md:py-24 lg:py-28 bg-primary-600">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-background-50 font-heading tracking-tight max-w-2xl mx-auto">
          Ready to bring your workshop into one connected system?
        </h2>
        <p className="mt-4 text-base md:text-lg text-primary-100 max-w-xl mx-auto">
          Manage customers, vehicles, workshop jobs, staff, parts, payments and communications with GarageFlow.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/founding-application">
            <span className="inline-flex items-center px-6 py-3 text-base font-semibold text-primary-600 bg-background-50 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer">
              Apply for Founding Access
            </span>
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