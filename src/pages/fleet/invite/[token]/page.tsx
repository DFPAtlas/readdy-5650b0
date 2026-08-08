import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { validateFleetInvitation, acceptFleetInvitation } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';

export default function FleetInvitePage() {
  const { token } = useParams<{ token: string }>();
  const [validation, setValidation] = useState<{ valid: boolean; reason?: string; invitation?: any } | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => { if (token) validate(); }, [token]);

  async function validate() {
    try { setLoading(true); setValidation(await validateFleetInvitation(token!)); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function handleAccept() {
    if (!token) return;
    try { setAccepting(true); setError(''); await acceptFleetInvitation(token!); setSuccess(true); }
    catch (e: any) { setError(e.message); }
    finally { setAccepting(false); }
  }

  if (loading) return <PageLoading />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-50 p-4">
      <div className="max-w-md w-full bg-background-50 border border-background-200 rounded-xl p-8 text-center space-y-6">
        {error && <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm">{error}</div>}

        {success ? (
          <>
            <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
              <i className="ri-check-line text-3xl text-green-600" aria-hidden="true"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground-950 font-heading">Invitation Accepted!</h1>
              <p className="text-sm text-foreground-600 mt-2">You are now a member of this fleet portal.</p>
            </div>
            <Link to="/fleet" className="whitespace-nowrap inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors">Go to Fleet Portal</Link>
          </>
        ) : !validation?.valid ? (
          <>
            <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center">
              <i className="ri-error-warning-line text-3xl text-red-600" aria-hidden="true"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground-950 font-heading">Invalid Invitation</h1>
              <p className="text-sm text-foreground-600 mt-2">{validation?.reason || 'This invitation is no longer valid.'}</p>
            </div>
            <Link to="/fleet" className="whitespace-nowrap inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 transition-colors">Go to Fleet Portal</Link>
          </>
        ) : (
          <>
            <div className="w-16 h-16 mx-auto rounded-full bg-primary-100 flex items-center justify-center">
              <i className="ri-building-2-line text-3xl text-primary-600" aria-hidden="true"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground-950 font-heading">Fleet Portal Invitation</h1>
              <p className="text-sm text-foreground-600 mt-2">
                You have been invited to join{' '}
                <strong className="text-foreground-900">{validation.invitation?.fleet?.businessName || 'a fleet account'}</strong>
                {' '}as{' '}
                <strong className="text-foreground-900">{validation.invitation?.role || 'a member'}</strong>.
              </p>
            </div>
            <button onClick={handleAccept} disabled={accepting} className="whitespace-nowrap w-full px-6 py-2.5 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors">
              {accepting ? 'Accepting...' : 'Accept Invitation'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}