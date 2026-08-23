import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { PageLoading } from '@/components/feature/LoadingState';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function handleCallback() {
      try {
        const { data, error: cbErr } = await supabase.auth.getSession();

        if (cbErr || !data.session) {
          setError('Could not complete sign-in. The link may have expired.');
          return;
        }

        // Successfully authenticated — redirect to dashboard
        navigate('/dashboard', { replace: true });
      } catch {
        setError('An unexpected error occurred. Please try signing in again.');
      }
    }

    handleCallback();
  }, [navigate]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50">
        <div className="text-center px-4 max-w-sm">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-secondary-100 text-secondary-600 mb-6">
            <i className="ri-error-warning-line text-2xl" aria-hidden="true"></i>
          </div>
          <h1 className="text-xl font-bold text-foreground-950 font-heading">Sign-in failed</h1>
          <p className="mt-2 text-sm text-foreground-600">{error}</p>
          <a href="/login" className="inline-block mt-6 text-sm font-medium text-primary-600 hover:text-primary-700">
            Back to sign in
          </a>
        </div>
      </div>
    );
  }

  return <PageLoading />;
}