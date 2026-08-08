import { Link } from 'react-router-dom';

export default function FoundingProgramme() {
  return (
    <section className="py-14 md:py-20 lg:py-24 bg-accent-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Help shape GarageFlow with us
          </h2>
          <p className="mt-4 text-base text-foreground-600 max-w-2xl mx-auto leading-relaxed">
            We are inviting up to 20 independent UK garages to take part in the GarageFlow Founding Garage Programme. Founding garages receive early access, guided onboarding and a direct route to the product team.
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-2xl mx-auto">
            {[
              '60-day free pilot',
              'No payment card required to apply',
              'Workshop plan for £69/month for the first 12 paid months',
              'Free remote onboarding',
              'Free basic customer and vehicle data import',
              'Direct feedback sessions with the GarageFlow team',
              'Early access to selected new features',
            ].map((benefit) => (
              <div key={benefit} className="flex items-start gap-2.5">
                <div className="w-5 h-5 flex items-center justify-center rounded-full bg-accent-500 text-background-50 flex-shrink-0 mt-0.5">
                  <i className="ri-check-line text-xs"></i>
                </div>
                <span className="text-sm text-foreground-800">{benefit}</span>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm text-foreground-600 bg-accent-100 inline-block px-4 py-2 rounded-full">
            The programme is intended for genuine UK independent garages willing to test GarageFlow in a real workshop and provide structured feedback.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/founding-application"
              className="inline-flex items-center px-6 py-3 text-base font-semibold text-background-50 bg-accent-600 hover:bg-accent-700 rounded-lg transition-colors whitespace-nowrap"
            >
              Apply for Founding Access
            </Link>
            <Link
              to="/demo"
              className="inline-flex items-center px-6 py-3 text-base font-semibold text-foreground-800 border border-background-300 bg-background-50 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Book a Demo
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}