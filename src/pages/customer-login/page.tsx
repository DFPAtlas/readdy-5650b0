import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Button from '@/components/base/Button';
import Alert from '@/components/feature/Alert';
import { supabase } from '@/lib/supabase';

export default function CustomerLogin() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: `${window.location.origin}/portal`,
        },
      });

      // Always show neutral success — don't reveal whether email exists
      if (otpErr) {
        if (otpErr.message?.includes('rate') || otpErr.message?.includes('too many')) {
          setError('Too many attempts. Please wait a moment before trying again.');
        } else {
          setError('Something went wrong. Please try again later.');
        }
        return;
      }

      setSent(true);
    } catch {
      setError('A network error occurred. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <PageLayout>
        <section className="py-16 md:py-20 lg:py-24">
          <div className="mx-auto max-w-md px-4 md:px-6 text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-accent-100 text-accent-600 mb-6">
              <i className="ri-mail-send-line text-2xl" aria-hidden="true"></i>
            </div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading tracking-tight">
              Check your email
            </h1>
            <p className="mt-3 text-base text-foreground-600">
              If we recognise that email address, we&apos;ve sent you a secure link to sign in. Click the link in the email to access your vehicle history.
            </p>
            <p className="mt-4 text-sm text-foreground-500">
              Didn&apos;t receive the email? Check your spam folder, or{' '}
              <button
                type="button"
                onClick={() => setSent(false)}
                className="text-primary-600 hover:text-primary-700 underline"
              >
                try again
              </button>.
            </p>
            <Link to="/" className="inline-block mt-6 text-sm text-foreground-500 hover:text-foreground-700 transition-colors">
              Return to homepage
            </Link>
          </div>
        </section>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <section className="py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-md px-4 md:px-6">
          <nav className="flex items-center gap-2 text-sm text-foreground-500 mb-8" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-foreground-700 transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground-800">Customer Login</span>
          </nav>

          <h1 className="text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            View your vehicle history
          </h1>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Enter your email and we&apos;ll send you a secure link to view your service history, approve estimates, and track your current job.
          </p>

          {error && (
            <Alert variant="error" className="mt-6" role="alert">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="customer-email" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Email
              </label>
              <input
                id="customer-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" loading={submitting} disabled={submitting} className="w-full">
              Send sign-in link
            </Button>
          </form>

          <p className="mt-6 text-sm text-foreground-500 text-center">
            Are you a garage owner or staff member?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700">
              Garage login
            </Link>
          </p>
        </div>
      </section>
    </PageLayout>
  );
}