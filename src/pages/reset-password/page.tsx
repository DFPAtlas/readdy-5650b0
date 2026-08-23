import { useState, FormEvent, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Button from '@/components/base/Button';
import Alert from '@/components/feature/Alert';
import { supabase } from '@/lib/supabase';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setHasSession(!!session);
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        setError(updateErr.message || 'Failed to update password.');
        return;
      }
      setSuccess(true);
    } catch {
      setError('A network error occurred.');
    } finally {
      setSubmitting(false);
    }
  }

  if (hasSession === null) {
    return (
      <PageLayout>
        <section className="py-16 md:py-20 lg:py-24">
          <div className="mx-auto max-w-md px-4 md:px-6 text-center">
            <div className="w-12 h-12 mx-auto flex items-center justify-center">
              <i className="ri-loader-4-line text-2xl animate-spin text-foreground-400"></i>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  if (!hasSession) {
    return (
      <PageLayout>
        <section className="py-16 md:py-20 lg:py-24">
          <div className="mx-auto max-w-md px-4 md:px-6 text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-amber-100 text-amber-600 mb-6">
              <i className="ri-time-line text-2xl" aria-hidden="true"></i>
            </div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading tracking-tight">
              Link expired or invalid
            </h1>
            <p className="mt-3 text-base text-foreground-600">
              This password reset link is no longer valid. Reset links expire after a short time for security reasons.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <Link to="/forgot-password">
                <Button variant="primary" size="lg">Request a new reset link</Button>
              </Link>
              <Link to="/login" className="text-sm text-foreground-500 hover:text-foreground-700 transition-colors">
                Back to sign in
              </Link>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  if (success) {
    return (
      <PageLayout>
        <section className="py-16 md:py-20 lg:py-24">
          <div className="mx-auto max-w-md px-4 md:px-6 text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-green-100 text-green-600 mb-6">
              <i className="ri-check-line text-2xl" aria-hidden="true"></i>
            </div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading tracking-tight">
              Password updated
            </h1>
            <p className="mt-3 text-base text-foreground-600">
              Your password has been changed. You can now sign in with your new password.
            </p>
            <div className="mt-8">
              <Link to="/login">
                <Button variant="primary" size="lg">Sign in</Button>
              </Link>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <section className="py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-md px-4 md:px-6">
          <h1 className="text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Create a new password
          </h1>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            Choose a strong password for your GarageFlow account.
          </p>

          {error && (
            <Alert variant="error" className="mt-6" role="alert">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label htmlFor="reset-password" className="block text-sm font-medium text-foreground-700 mb-1.5">
                New password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 pr-10 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-colors"
                  placeholder="At least 8 characters"
                  minLength={8}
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
              <p className="text-xs text-foreground-500 mt-1">Minimum 8 characters</p>
            </div>

            <div>
              <label htmlFor="reset-confirm" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Confirm new password
              </label>
              <input
                id="reset-confirm"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-colors"
                placeholder="Repeat your new password"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" loading={submitting} disabled={submitting} className="w-full">
              Update password
            </Button>
          </form>
        </div>
      </section>
    </PageLayout>
  );
}