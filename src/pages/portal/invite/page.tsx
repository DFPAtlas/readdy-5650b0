import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { validatePortalInvitationToken, acceptPortalInvitation } from '@/lib/dataClient';
import Button from '@/components/base/Button';

export default function PortalInvitePage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [state, setState] = useState<'loading' | 'valid' | 'invalid' | 'accepted' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [inviteData, setInviteData] = useState<any>(null);
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    if (!token) { setState('invalid'); setErrorMsg('No invitation token provided.'); return; }
    validateToken();
  }, [token]);

  async function validateToken() {
    setState('loading');
    try {
      const data = await validatePortalInvitationToken(token!);
      if (data.valid) {
        setInviteData(data);
        setState('valid');
      } else {
        setErrorMsg(data.reason || 'This invitation link is invalid or no longer available.');
        setState('invalid');
      }
    } catch (err: any) {
      setErrorMsg(err.message);
      setState('error');
    }
  }

  async function handleAccept() {
    if (!user) {
      navigate(`/customer-login?redirect=/portal/invite/${token}`);
      return;
    }
    setAccepting(true);
    try {
      await acceptPortalInvitation(token!, user.id);
      setState('accepted');
      setTimeout(() => navigate('/portal'), 2000);
    } catch (err: any) {
      setErrorMsg(err.message);
      setState('error');
    } finally {
      setAccepting(false);
    }
  }

  function handleLoginAndAccept() {
    navigate(`/customer-login?redirect=/portal/invite/${token}`);
  }

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-background-50 flex items-center justify-center px-4">
        <div className="bg-background-50 border border-background-200 rounded-lg p-8 text-center max-w-md w-full">
          <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm text-foreground-500">Validating your invitation...</p>
        </div>
      </div>
    );
  }

  if (state === 'invalid') {
    return (
      <div className="min-h-screen bg-background-50 flex items-center justify-center px-4">
        <div className="bg-background-50 border border-background-200 rounded-lg p-8 text-center max-w-md w-full">
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-red-50 text-red-600 mx-auto mb-4">
            <i className="ri-error-warning-line text-2xl" aria-hidden="true"></i>
          </div>
          <h1 className="text-lg font-bold text-foreground-950 font-heading mb-2">Invitation Unavailable</h1>
          <p className="text-sm text-foreground-500">{errorMsg}</p>
          <Button variant="secondary" className="mt-5" onClick={() => navigate('/customer-login')}>
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className="min-h-screen bg-background-50 flex items-center justify-center px-4">
        <div className="bg-background-50 border border-background-200 rounded-lg p-8 text-center max-w-md w-full">
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-red-50 text-red-600 mx-auto mb-4">
            <i className="ri-error-warning-line text-2xl" aria-hidden="true"></i>
          </div>
          <h1 className="text-lg font-bold text-foreground-950 font-heading mb-2">Something went wrong</h1>
          <p className="text-sm text-foreground-500">{errorMsg}</p>
          <Button variant="secondary" className="mt-5" onClick={validateToken}>Try Again</Button>
        </div>
      </div>
    );
  }

  if (state === 'accepted') {
    return (
      <div className="min-h-screen bg-background-50 flex items-center justify-center px-4">
        <div className="bg-background-50 border border-background-200 rounded-lg p-8 text-center max-w-md w-full">
          <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-green-50 text-green-600 mx-auto mb-4">
            <i className="ri-check-line text-2xl" aria-hidden="true"></i>
          </div>
          <h1 className="text-lg font-bold text-foreground-950 font-heading mb-2">Invitation Accepted!</h1>
          <p className="text-sm text-foreground-500">You now have access to your garage portal. Redirecting...</p>
          <Button variant="primary" className="mt-5" onClick={() => navigate('/portal')}>
            Go to Portal
          </Button>
        </div>
      </div>
    );
  }

  // state === 'valid'
  return (
    <div className="min-h-screen bg-background-50 flex items-center justify-center px-4">
      <div className="bg-background-50 border border-background-200 rounded-lg p-8 max-w-md w-full">
        <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-primary-50 text-primary-600 mx-auto mb-4">
          <i className="ri-car-line text-2xl" aria-hidden="true"></i>
        </div>
        <h1 className="text-lg font-bold text-foreground-950 font-heading text-center mb-1">
          {inviteData?.garageName || 'Your Garage'}
        </h1>
        <p className="text-sm text-foreground-500 text-center mb-6">
          You've been invited to access your garage's customer portal.
        </p>
        <div className="bg-background-100 rounded-md p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <i className="ri-mail-line text-foreground-400" aria-hidden="true"></i>
            <span className="text-sm font-medium text-foreground-700">{inviteData?.emailSnapshot}</span>
          </div>
          {inviteData?.expiresAt && (
            <div className="flex items-center gap-2">
              <i className="ri-time-line text-foreground-400" aria-hidden="true"></i>
              <span className="text-xs text-foreground-500">Expires: {new Date(inviteData.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
          )}
        </div>

        {user ? (
          <Button variant="primary" className="w-full" onClick={handleAccept} loading={accepting}>
            <i className="ri-login-box-line mr-2" aria-hidden="true"></i> Accept Invitation
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-foreground-500 text-center">You need an account to accept this invitation.</p>
            <Button variant="primary" className="w-full" onClick={handleLoginAndAccept}>
              <i className="ri-login-box-line mr-2" aria-hidden="true"></i> Login to Accept
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}