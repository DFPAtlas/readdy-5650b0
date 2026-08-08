import { Link, useLocation } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Button from '@/components/base/Button';

interface SuccessState {
  referenceNumber: string;
  submittedAt: string;
}

export default function FoundingApplicationSuccess() {
  const location = useLocation();
  const state = location.state as SuccessState | null;

  if (!state || !state.referenceNumber) {
    return (
      <PageLayout>
        <section className="pt-24 pb-16 md:pt-32 md:pb-20">
          <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
            <div className="max-w-lg mx-auto text-center">
              <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-background-100 mb-6">
                <i className="ri-file-list-3-line text-foreground-400 text-2xl"></i>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
                No application found
              </h1>
              <p className="mt-3 text-base text-foreground-600 leading-relaxed">
                This page shows your application confirmation after you submit.
                If you have not yet applied, you can start your application below.
              </p>
              <div className="mt-6">
                <Link to="/founding-application">
                  <Button variant="primary" size="lg">
                    Start Your Application
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  const submittedDate = new Date(state.submittedAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <PageLayout>
      <section className="pt-24 pb-16 md:pt-32 md:pb-20">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <div className="max-w-lg mx-auto text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-accent-100 mb-6">
              <i className="ri-check-line text-accent-600 text-3xl"></i>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
              Your GarageFlow application has been received
            </h1>

            <p className="mt-4 text-base text-foreground-600 leading-relaxed">
              Thank you for applying to become a GarageFlow founding garage. Our team will review
              your workshop, current workflow and pilot requirements before contacting you.
            </p>

            {/* Application details */}
            <div className="mt-8 bg-background-50 border border-background-200 rounded-xl p-5 text-left">
              <div className="flex items-center justify-between py-2 border-b border-background-100">
                <span className="text-sm text-foreground-500">Application reference</span>
                <span className="text-sm font-mono font-bold text-foreground-900">{state.referenceNumber}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-background-100">
                <span className="text-sm text-foreground-500">Submission date</span>
                <span className="text-sm text-foreground-800">{submittedDate}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-foreground-500">Status</span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-700 bg-accent-50 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-500" aria-hidden="true"></span>
                  Submitted
                </span>
              </div>
            </div>

            {/* Next steps */}
            <div className="mt-8 text-left">
              <h2 className="text-base font-semibold text-foreground-900 mb-4">What happens next</h2>
              <ol className="space-y-3">
                {[
                  'GarageFlow reviews the application.',
                  'Suitable garages are invited to a discovery call or demo.',
                  'Accepted garages receive onboarding and pilot information.',
                  'No paid subscription begins without a separate agreement.',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 flex items-center justify-center rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <span className="text-sm text-foreground-700">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Save reference notice */}
            <div className="mt-6 bg-accent-50 border border-accent-200 rounded-lg px-4 py-3">
              <p className="text-sm text-accent-800">
                <i className="ri-information-line mr-1.5" aria-hidden="true"></i>
                Save your application reference in case you need to contact us.
              </p>
            </div>

            {/* Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/">
                <Button variant="outline" size="md">
                  Return to GarageFlow
                </Button>
              </Link>
              <Link to="/garage-management">
                <Button variant="primary" size="md">
                  Explore GarageFlow Features
                </Button>
              </Link>
              <Link to="/demo">
                <Button variant="outline" size="md">
                  Book a Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}