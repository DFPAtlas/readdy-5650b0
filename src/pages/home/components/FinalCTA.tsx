import { Link } from 'react-router-dom';

export default function FinalCTA() {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-primary-500/30 bg-background-100 px-6 py-14 md:px-16 md:py-20 text-center">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-72 w-[560px] rounded-full bg-primary-500/25 blur-[110px]" />
          <div className="absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-accent-500/15 blur-[100px]" />

          <div className="relative">
            <h2 className="text-3xl md:text-5xl font-bold text-foreground-950 font-heading tracking-tight text-balance">
              Ready to Put Your Garage on Autopilot?
            </h2>
            <p className="mt-4 text-base md:text-lg text-foreground-500 max-w-xl mx-auto">
              No credit card required. Setup takes under 5 minutes.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/founding-application"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-md transition-colors whitespace-nowrap shadow-[0_0_50px_-10px_rgba(56,189,248,0.6)]"
              >
                Get Started Now
                <i className="ri-arrow-right-line text-lg" aria-hidden="true"></i>
              </Link>
              <Link
                to="/demo"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-foreground-200 border border-background-300 rounded-md hover:bg-background-200/50 transition-colors whitespace-nowrap"
              >
                Book a Live Demo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}