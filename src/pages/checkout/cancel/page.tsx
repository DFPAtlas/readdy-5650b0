import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';

export default function CheckoutCancel() {
  return (
    <PageLayout>
      <section className="py-20 md:py-28 lg:py-32 bg-background-50">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center rounded-full bg-background-200 text-foreground-400 mx-auto mb-6">
            <i className="ri-close-line text-3xl md:text-4xl" aria-hidden="true"></i>
          </div>

          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground-950 font-heading tracking-tight max-w-xl mx-auto">
            Checkout cancelled
          </h1>

          <p className="mt-4 text-base md:text-lg text-foreground-600 max-w-lg mx-auto">
            No worries — your card hasn&apos;t been charged and no subscription was created. Feel free to try again whenever you&apos;re ready, or explore the plans at your own pace.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/pricing"
              className="inline-flex items-center px-6 py-3 text-sm font-semibold bg-primary-500 text-background-50 hover:bg-primary-600 rounded-lg transition-colors whitespace-nowrap"
            >
              Back to Pricing
            </Link>
            <Link
              to="/demo"
              className="inline-flex items-center px-6 py-3 text-sm font-semibold text-foreground-700 border border-background-300 hover:bg-background-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Book a Demo Instead
            </Link>
            <Link
              to="/founding-application"
              className="inline-flex items-center px-6 py-3 text-sm font-semibold text-foreground-500 hover:text-foreground-700 transition-colors whitespace-nowrap"
            >
              Apply for Founding Programme
            </Link>
          </div>

          <p className="mt-8 text-sm text-foreground-500">
            Have questions?{' '}
            <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">
              Contact support
            </Link>
          </p>
        </div>
      </section>
    </PageLayout>
  );
}