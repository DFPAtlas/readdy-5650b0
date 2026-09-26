import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import PageLayout from '@/components/feature/PageLayout';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import { supabase } from '@/lib/supabase';

const SUPABASE_FN = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-founding-applications`;

type Stage = 'validating' | 'invalid' | 'confirm_email' | 'activating' | 'activated' | 'error';

export default function FoundingAccept() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [stage, setStage] = useState<Stage>('validating');
  const [validationData, setValidationData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirming, setConfirming] = useState(false);

  // Step 1: Validate the token
  useEffect(() => {
    if (!token) {
      setStage('invalid');
      setErrorMessage('No invitation token provided.');
      return;
    }

    let cancelled = false;

    async function validate() {
      try {
        const res = await fetch(SUPABASE_FN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'validate_invitation', token }),
        });
        const json = await res.json();
        if (cancelled) return;

        if (json.code !== 'OK' || !json.data?.valid) {
          setStage('invalid');
          setErrorMessage(json.data?.reason || 'This invitation is not valid.');
          return;
        }

        setValidationData(json.data);
        setEmail(json.data.emailNormalised || '');
        setStage('confirm_email');
      } catch {
        if (!cancelled) {
          setStage('error');
          setErrorMessage('Could not validate the invitation. Please try again.');
        }
      }
    }

    validate();
    return () => { cancelled = true; };
  }, [token]);

  const handleActivate = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validationData) return;

    setConfirming(true);
    setErrorMessage('');

    try {
      // First, try to sign in
      let userId: string | undefined;

      const { data: sessionData, error: signInErr } = await supabase.auth.signInWithPassword({
        email: validationData.emailNormalised,
        password,
      });

      if (signInErr) {
        // If user doesn't exist, create account
        if (signInErr.message?.includes('Invalid login credentials')) {
          const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
            email: validationData.emailNormalised,
            password,
          });

          if (signUpErr) {
            setErrorMessage(signUpErr.message);
            setConfirming(false);
            return;
          }

          userId = signUpData.user?.id;
        } else {
          setErrorMessage(signInErr.message);
          setConfirming(false);
          return;
        }
      } else {
        userId = sessionData.user?.id;
      }

      if (!userId) {
        setErrorMessage('Could not authenticate. Please try again.');
        setConfirming(false);
        return;
      }

      // Now accept the invitation
      const res = await fetch(SUPABASE_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'accept_invitation', token, authUserId: userId }),
      });

      const json = await res.json();

      if (json.code !== 'OK') {
        setErrorMessage(json.message || 'Could not activate your account.');
        setConfirming(false);
        return;
      }

      setStage('activated');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred.');
      setConfirming(false);
    }
  }, [validationData, token, password]);

  // Invalid state
  if (stage === 'invalid') {
    return (
      <PageLayout>
        <section className="pt-24 pb-16 md:pt-32 md:pb-20">
          <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
            <div className="max-w-lg mx-auto text-center">
              <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-accent-50 mb-6">
                <i className="ri-close-circle-line text-accent-500 text-3xl" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
                Invitation not valid
              </h1>
              <p className="mt-3 text-base text-foreground-600 leading-relaxed">{errorMessage}</p>
              <p className="mt-4 text-sm text-foreground-500">
                If you believe this is an error, please contact GarageFlow support.
              </p>
              <div className="mt-6">
                <a href="/support">
                  <Button variant="primary" size="md">Contact Support</Button>
                </a>
              </div>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  // Error state
  if (stage === 'error') {
    return (
      <PageLayout>
        <section className="pt-24 pb-16 md:pt-32 md:pb-20">
          <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
            <div className="max-w-lg mx-auto text-center">
              <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-accent-50 mb-6">
                <i className="ri-error-warning-line text-accent-500 text-3xl" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
                Something went wrong
              </h1>
              <p className="mt-3 text-base text-foreground-600">{errorMessage || 'Please try again.'}</p>
              <div className="mt-6">
                <Button variant="primary" size="md" onClick={() => window.location.reload()}>
                  Try Again
                </Button>
              </div>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  // Validating state
  if (stage === 'validating') {
    return (
      <PageLayout>
        <section className="pt-24 pb-16 md:pt-32 md:pb-20">
          <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
            <div className="max-w-lg mx-auto text-center">
              <div className="flex items-center justify-center gap-3">
                <i className="ri-loader-4-line animate-spin text-xl text-foreground-400" />
                <span className="text-sm text-foreground-500">Validating your invitation...</span>
              </div>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  // Confirm email stage
  if (stage === 'confirm_email' && validationData) {
    return (
      <PageLayout>
        <section className="pt-24 pb-16 md:pt-32 md:pb-20">
          <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
            <div className="max-w-lg mx-auto">
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-accent-100 mb-6">
                  <i className="ri-mail-check-line text-accent-600 text-3xl" />
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
                  Activate your GarageFlow account
                </h1>
                <p className="mt-3 text-base text-foreground-600">
                  You have been invited to join <strong>{validationData.garageName}</strong> as a founding garage.
                </p>
              </div>

              <div className="bg-background-50 border border-background-200 rounded-xl p-5 mb-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground-500">Garage</span>
                    <span className="text-foreground-800 font-medium">{validationData.garageName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground-500">Email</span>
                    <span className="text-foreground-800 font-medium">{validationData.emailNormalised}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground-500">Invitation Expires</span>
                    <span className="text-foreground-800 font-medium">
                      {new Date(validationData.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleActivate} className="bg-background-50 border border-background-200 rounded-xl p-5 space-y-4">
                <p className="text-sm font-semibold text-foreground-900">
                  Confirm your identity
                </p>
                <p className="text-sm text-foreground-500">
                  Enter your password to confirm you own this email address and activate your account.
                </p>

                <Input
                  label="Email"
                  type="email"
                  value={validationData.emailNormalised}
                  disabled
                />

                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />

                {errorMessage && (
                  <div className="bg-accent-50 border border-accent-200 rounded-lg px-4 py-3">
                    <p className="text-sm text-accent-700">{errorMessage}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={confirming}
                  className="w-full"
                  disabled={!password}
                >
                  Activate My Account
                </Button>

                <p className="text-xs text-foreground-400 text-center">
                  This is a single-use invitation. If you do not have an account yet, one will be created for you.
                </p>
              </form>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  // Activated state
  if (stage === 'activated') {
    return (
      <PageLayout>
        <section className="pt-24 pb-16 md:pt-32 md:pb-20">
          <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
            <div className="max-w-lg mx-auto text-center">
              <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-primary-100 mb-6">
                <i className="ri-check-double-line text-primary-600 text-3xl" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground-950 font-heading tracking-tight">
                Account activated
              </h1>
              <p className="mt-3 text-base text-foreground-600 leading-relaxed">
                Welcome to GarageFlow. Your founding garage has been set up and you can now start using the platform.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/onboarding')}
                >
                  Set Up Your Workshop
                  <i className="ri-arrow-right-line ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </PageLayout>
    );
  }

  return null;
}