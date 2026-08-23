import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';

export default function NotFound() {
  return (
    <PageLayout>
      <section className="flex items-center justify-center min-h-[70vh] px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 flex items-center justify-center rounded-2xl bg-background-100 mx-auto mb-6">
            <i className="ri-error-warning-line text-4xl text-foreground-400" aria-hidden="true"></i>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground-950 font-heading tracking-tight">
            Page not found
          </h1>
          <p className="mt-3 text-base text-foreground-600">
            Sorry, the page you are looking for does not exist or has been moved.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center px-5 py-3 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-md transition-colors whitespace-nowrap"
            >
              <i className="ri-arrow-left-line mr-2" aria-hidden="true"></i>
              Back to Home
            </Link>
            <Link
              to="/support"
              className="inline-flex items-center px-5 py-3 text-sm font-semibold text-foreground-700 border border-background-300 hover:bg-background-100 rounded-md transition-colors whitespace-nowrap"
            >
              <i className="ri-customer-service-2-line mr-2" aria-hidden="true"></i>
              Visit Support
            </Link>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}