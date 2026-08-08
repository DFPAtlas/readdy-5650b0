import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { GARAGE_ROLE_LABELS, GARAGE_ROLE_SUMMARIES } from '@/types';
import type { GarageRole } from '@/types';
import { PageLoading } from '@/components/feature/LoadingState';

interface InvitationData {
  valid: boolean;
  message?: string;
  display_name?: string;
  email_masked?: string;
  role?: GarageRole;
  job_title?: string;
  garage_name?: string;
  expires_at?: string;
}

export default function TeamInvitePage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [existingSession, setExistingSession] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setData({ valid: false, message: 'This GarageFlow team invitation is invalid or no longer available.' });
      setLoading(false);
      return;
    }

    // Check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setExistingSession(true);
        setSessionEmail(session.user.email || null);
      }
    });

    // Validate invitation
    const functionUrl = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/validate-garage-member-invitation`;
    fetch(functionUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json())
      .then((result: InvitationData) => {
        setData(result);
      })
      .catch(() => {
        setData({ valid: false, message: 'This GarageFlow team invitation is invalid or no longer available.' });
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleAccept = async () => {
    setAcceptError(null);
    setAccepting(true);

    // First ensure we have a session
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      // Need to sign in first
      navigate(`/login?redirect=/team-invite/${token}`);
      return;
    }

    try {
      const functionUrl = `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/accept-garage-member-invitation`;
      const res = await fetch(functionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ token }),
      });

      const result = await res.json();
      if (!res.ok) {
        if (result.error?.includes('different email')) {
          setAcceptError(result.error);
        } else {
          setAcceptError(result.error || 'Failed to accept invitation');
        }
        return;
      }

      setAccepted(true);

      // Navigate to welcome after a short delay
      setTimeout(() => {
        navigate(`/team/welcome?role=${result.role}&garage=${result.garage_id}&name=${encodeURIComponent(result.display_name || '')}`);
      }, 1500);
    } catch (err: any) {
      setAcceptError(err.message || 'An error occurred');
    } finally {
      setAccepting(false);
    }
  };

  if (loading) return <PageLoading />;

  if (!data?.valid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-foreground-100 mx-auto mb-4">
            <i className="ri-mail-close-line text-2xl text-foreground-500"></i>
          </div>
          <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Invitation Unavailable</h1>
          <p className="text-sm text-foreground-500 mb-6">
            {data.message || 'This GarageFlow team invitation is invalid or no longer available.'}
          </p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors"
          >
            Back to GarageFlow
          </Link>
        </div>
      </div>
    );
  }

  if (accepted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-green-50 mx-auto mb-4">
            <i className="ri-check-line text-2xl text-green-600"></i>
          </div>
          <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Invitation Accepted!</h1>
          <p className="text-sm text-foreground-500 mb-4">Setting up your team access...</p>
          <div className="w-8 h-8 mx-auto border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 mx-auto mb-4">
            <i className="ri-mail-open-line text-2xl text-primary-600"></i>
          </div>
          <h1 className="text-xl font-bold text-foreground-950 font-heading">Team Invitation</h1>
        </div>

        <div className="bg-background-50 border border-background-200 rounded-xl p-6">
          <div className="space-y-4 mb-6">
            <div>
              <p className="text-xs text-foreground-500">Garage</p>
              <p className="text-sm font-semibold text-foreground-900">{data.garage_name}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-500">Invited as</p>
              <p className="text-sm font-semibold text-foreground-900">{data.display_name}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-500">Email</p>
              <p className="text-sm text-foreground-700">{data.email_masked}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-500">Role</p>
              <p className="text-sm font-semibold text-foreground-900">{data.role ? GARAGE_ROLE_LABELS[data.role] : ''}</p>
              {data.role && (
                <p className="text-xs text-foreground-500 mt-1">{GARAGE_ROLE_SUMMARIES[data.role]}</p>
              )}
            </div>
            {data.job_title && (
              <div>
                <p className="text-xs text-foreground-500">Job title</p>
                <p className="text-sm text-foreground-700">{data.job_title}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-foreground-500">Expires</p>
              <p className="text-sm text-foreground-700">
                {data.expires_at ? new Date(data.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
              </p>
            </div>
          </div>

          {acceptError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {acceptError}
            </div>
          )}

          {existingSession && sessionEmail && (
            <p className="text-xs text-foreground-500 mb-3 text-center">
              Signed in as <span className="font-medium text-foreground-700">{sessionEmail}</span>
            </p>
          )}

          <button
            onClick={handleAccept}
            disabled={accepting}
            className="w-full px-5 py-2.5 text-sm font-semibold text-background-50 bg-primary-500 hover:bg-primary-600 disabled:bg-foreground-300 rounded-lg transition-colors whitespace-nowrap"
          >
            {accepting ? 'Accepting...' : existingSession ? 'Accept Invitation' : 'Sign in to Accept'}
          </button>

          {existingSession && (
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.reload();
              }}
              className="w-full mt-2 px-5 py-2 text-sm text-foreground-500 hover:text-foreground-700 transition-colors"
            >
              Sign out and use a different account
            </button>
          )}
        </div>
      </div>
    </div>
  );
}