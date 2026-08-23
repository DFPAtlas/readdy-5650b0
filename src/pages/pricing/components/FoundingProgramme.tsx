import { Link } from 'react-router-dom';

export default function FoundingProgramme() {
  return (
    <section className="py-14 md:py-20 lg:py-24 bg-accent-50">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left: content */}
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-700 bg-accent-100 px-3 py-1 rounded-full mb-5">
              Limited to 20 garages
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
              Help shape GarageFlow with us
            </h2>
            <p className="mt-4 text-base md:text-lg text-foreground-600 leading-relaxed">
              We are inviting up to 20 independent UK garages to take part in
              the GarageFlow Founding Garage Programme. Founding garages receive
              early access, guided onboarding and a direct route to the product
              team.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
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
                  <span className="text-sm text-foreground-800">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-3">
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

            <p className="mt-5 text-xs text-foreground-600 bg-accent-100 inline-block px-4 py-2 rounded-full">
              Intended for genuine UK independent garages willing to test
              GarageFlow in a real workshop.
            </p>
          </div>

          {/* Right: image */}
          <div className="relative">
            <div className="aspect-[4/3] rounded-xl overflow-hidden">
              <img
                src="https://readdy.ai/api/search-image?query=Professional%20mechanic%20collaborating%20with%20team%20in%20modern%20garage%20workshop%2C%20warm%20natural%20lighting%2C%20clean%20organized%20workspace%2C%20friendly%20atmosphere%2C%20editorial%20photography%20style%2C%20copper%20and%20warm%20tones&width=800&height=600&seq=pricing-founder-01&orientation=landscape"
                alt="Garage team collaborating in modern workshop"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Floating stat card */}
            <div className="absolute -bottom-4 -left-4 md:-bottom-6 md:-left-6 bg-background-50 border border-background-200 rounded-xl p-4">
              <div className="text-2xl font-bold text-foreground-950 font-heading">
                £69/mo
              </div>
              <div className="text-xs text-foreground-600 mt-0.5">
                Workshop plan for founding garages
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}