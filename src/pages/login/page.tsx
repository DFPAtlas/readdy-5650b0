import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Button from '@/components/base/Button';
import Alert from '@/components/feature/Alert';
import { supabase } from '@/lib/supabase';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (authErr) {
        if (authErr.message?.includes('Email not confirmed') || authErr.message?.includes('email_not_confirmed')) {
          setNeedsVerification(true);
          setError('Please verify your email address before signing in. Check your inbox for the verification link.');
        } else if (authErr.message?.includes('Invalid login') || authErr.message?.includes('invalid_credentials')) {
          setError('Invalid email or password. Please try again.');
        } else if (authErr.message?.includes('suspended')) {
          setError('This account has been suspended. Please contact support for assistance.');
        } else {
          setError(authErr.message || 'Something went wrong. Please try again.');
        }
        return;
      }

      if (data.session) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('A network error occurred. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageLayout>
      <section className="py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-md px-4 md:px-6">
          <nav className="flex items-center gap-2 text-sm text-foreground-500 mb-8" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-foreground-700 transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground-800">Garage Login</span>
          </nav>

          <h1 className="text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Sign in to GarageFlow
          </h1>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Access your workshop dashboard, jobs, and customer records.
          </p>

          {error && (
            <Alert variant="error" className="mt-6" role="alert">
              {error}
            </Alert>
          )}

          {needsVerification && (
            <p className="mt-3 text-sm text-foreground-600">
              Didn&apos;t receive the email? Check your spam folder or{' '}
              <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">contact support</Link>.
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 pr-10 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-colors"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-400 hover:text-foreground-600 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <i className={`text-base ${showPassword ? 'ri-eye-off-line' : 'ri-eye-line'}`}></i>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-background-300 text-primary-500 focus:ring-primary-300 cursor-pointer"
                />
                <span className="text-sm text-foreground-600">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" size="lg" loading={submitting} disabled={submitting} className="w-full">
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-sm text-foreground-500 text-center">
            Don&apos;t have an account?{' '}
            <Link to="/founding-application" className="text-primary-600 font-medium hover:text-primary-700">
              Apply for the Founding Programme
            </Link>
          </p>
          <p className="mt-2 text-sm text-foreground-500 text-center">
            Are you a customer?{' '}
            <Link to="/customer-login" className="text-primary-600 font-medium hover:text-primary-700">
              Customer login
            </Link>
          </p>
        </div>
      </section>
    </PageLayout>
  );
}