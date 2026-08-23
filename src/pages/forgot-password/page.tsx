import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Button from '@/components/base/Button';
import Alert from '@/components/feature/Alert';
import { supabase } from '@/lib/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      // Neutral success — don't reveal whether email exists
      if (resetErr) {
        if (resetErr.message?.includes('rate') || resetErr.message?.includes('too many')) {
          setError('Too many attempts. Please wait before trying again.');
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
              <i className="ri-mail-check-line text-2xl" aria-hidden="true"></i>
            </div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading tracking-tight">
              Check your email
            </h1>
            <p className="mt-3 text-base text-foreground-600">
              If an account exists for that email, we&apos;ve sent a password reset link. Follow the instructions in the email to set a new password.
            </p>
            <p className="mt-4 text-sm text-foreground-500">
              Didn&apos;t receive it? Check your spam folder, or{' '}
              <button
                type="button"
                onClick={() => setSent(false)}
                className="text-primary-600 hover:text-primary-700 underline"
              >
                try again
              </button>.
            </p>
            <Link to="/login" className="inline-block mt-6 text-sm text-foreground-500 hover:text-foreground-700 transition-colors">
              Back to sign in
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
            <Link to="/login" className="hover:text-foreground-700 transition-colors">Sign in</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground-800">Reset password</span>
          </nav>

          <h1 className="text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Reset your password
          </h1>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Enter the email address you use to sign in to GarageFlow. We&apos;ll send you a link to create a new password.
          </p>

          {error && (
            <Alert variant="error" className="mt-6" role="alert">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Email
              </label>
              <input
                id="forgot-email"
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
              Send reset link
            </Button>
          </form>

          <p className="mt-6 text-sm text-foreground-500 text-center">
            <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700">
              Back to sign in
            </Link>
          </p>
        </div>
      </section>
    </PageLayout>
  );
}