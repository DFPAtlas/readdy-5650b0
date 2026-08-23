import { useState, useEffect, FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Button from '@/components/base/Button';
import Alert from '@/components/feature/Alert';
import { supabase } from '@/lib/supabase';
import { PageLoading } from '@/components/feature/LoadingState';

interface InvitationData {
  valid: boolean;
  email?: string;
  garageName?: string;
  role?: string;
  invitationId?: string;
  reason?: string;
}

export default function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    async function validateToken() {
      try {
        // Validate invitation server-side via Edge Function
        const res = await fetch(
          `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-platform-billing`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'validate_invitation', token }),
          }
        );
        const json = await res.json();
        if (json.code === 'OK' && json.data) {
          setInvitation(json.data);
        } else {
          setInvitation({ valid: false, reason: json.message || 'This invitation is no longer valid.' });
        }
      } catch {
        setInvitation({ valid: false, reason: 'Could not verify the invitation. Please try again.' });
      } finally {
        setLoading(false);
      }
    }

    validateToken();
  }, [token]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!invitation?.valid || !token) {
      setError('This invitation is no longer valid.');
      return;
    }

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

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
      // Activate invitation via Edge Function — this creates the Supabase Auth user server-side
      const res = await fetch(
        `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-platform-billing`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'activate_invitation',
            token,
            displayName: name.trim(),
            password,
          }),
        }
      );

      const json = await res.json();

      if (json.code !== 'OK') {
        setError(json.message || 'Could not activate your account. The invitation may have expired.');
        return;
      }

      // Sign in the newly created user
      const email = invitation.email || json.data?.email;
      if (email) {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.toLowerCase(),
          password,
        });

        if (signInErr) {
          setError('Account created but could not sign in automatically. Please go to the sign-in page.');
          return;
        }
      }

      setActivated(true);
    } catch {
      setError('A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <PageLoading />;

  // No token provided
  if (!token) {
    return (
      <PageLayout>
        <section className="py-16 md:py-20 lg:py-24">
          <div className="mx-auto max-w-md px-4 md:px-6 text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-amber-100 text-amber-600 mb-6">
              <i className="ri-link-unlink text-2xl" aria-hidden="true"></i>
            </div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading tracking-tight">
              This account setup link is invalid or has expired.
            </h1>
            <p className="mt-3 text-base text-foreground-600">
              GarageFlow accounts are created through an invitation sent after your application is reviewed.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/">
                <Button variant="secondary" size="lg">Return home</Button>
              </Link>
              <Link to="/founding-application">
                <Button variant="primary" size="lg">Apply for Founding Access</Button>
              </Link>
            </div>
            <p className="mt-6 text-sm text-foreground-500">
              Need help?{' '}
              <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Contact support</Link>
            </p>
          </div>
        </section>
      </PageLayout>
    );
  }

  // Token invalid
  if (invitation && !invitation.valid) {
    return (
      <PageLayout>
        <section className="py-16 md:py-20 lg:py-24">
          <div className="mx-auto max-w-md px-4 md:px-6 text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-amber-100 text-amber-600 mb-6">
              <i className="ri-time-line text-2xl" aria-hidden="true"></i>
            </div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading tracking-tight">
              This account setup link is invalid or has expired.
            </h1>
            <p className="mt-3 text-base text-foreground-600">
              {invitation.reason || 'Invitations are single-use and time-limited for security reasons.'}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/">
                <Button variant="secondary" size="lg">Return home</Button>
              </Link>
              <Link to="/founding-application">
                <Button variant="primary" size="lg">Apply for Founding Access</Button>
              </Link>
            </div>
            <p className="mt-6 text-sm text-foreground-500">
              Need help?{' '}
              <Link to="/support" className="text-primary-600 hover:text-primary-700 underline">Contact support</Link>
            </p>
          </div>
        </section>
      </PageLayout>
    );
  }

  // Activation successful
  if (activated) {
    return (
      <PageLayout>
        <section className="py-16 md:py-20 lg:py-24">
          <div className="mx-auto max-w-md px-4 md:px-6 text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-green-100 text-green-600 mb-6">
              <i className="ri-check-line text-2xl" aria-hidden="true"></i>
            </div>
            <h1 className="text-2xl font-bold text-foreground-950 font-heading tracking-tight">
              Your account is ready
            </h1>
            <p className="mt-3 text-base text-foreground-600">
              Welcome to GarageFlow. Let&apos;s get your garage set up.
            </p>
            <div className="mt-8">
              <Link to="/dashboard">
                <Button variant="primary" size="lg">Go to Dashboard</Button>
              </Link>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  // Valid invitation — show activation form
  return (
    <PageLayout>
      <section className="py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-md px-4 md:px-6">
          <nav className="flex items-center gap-2 text-sm text-foreground-500 mb-8" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-foreground-700 transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground-800">Set up your account</span>
          </nav>

          <h1 className="text-3xl font-bold text-foreground-950 font-heading tracking-tight">
            Set up your account
          </h1>
          <p className="mt-3 text-base text-foreground-600 leading-relaxed">
            {invitation?.garageName
              ? `You&apos;ve been invited to join ${invitation.garageName}.`
              : 'Create your password to complete your GarageFlow account setup.'}
          </p>

          {error && (
            <Alert variant="error" className="mt-6" role="alert">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                readOnly
                value={invitation?.email || ''}
                className="w-full px-4 py-2.5 text-sm border border-background-200 rounded-md bg-background-100 text-foreground-600 cursor-default"
              />
              <p className="text-xs text-foreground-500 mt-1">This is the email your invitation was sent to.</p>
            </div>

            <div>
              <label htmlFor="signup-name" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Your name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-background-200 rounded-md bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-colors"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Create a password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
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
              <label htmlFor="signup-confirm" className="block text-sm font-medium text-foreground-700 mb-1.5">
                Confirm password
              </label>
              <input
                id="signup-confirm"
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
              Complete setup
            </Button>
          </form>

          <p className="mt-6 text-sm text-foreground-500 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </PageLayout>
  );
}