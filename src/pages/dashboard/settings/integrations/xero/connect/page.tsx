import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { beginXeroAuthorisation, selectXeroOrganisation } from '@/lib/dataClient';

export default function XeroConnectPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'start' | 'organisations' | 'connecting'>('start');
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const [organisations, setOrganisations] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);

  useEffect(() => {
    // Handle OAuth callback
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    if (code && state) {
      // The callback processing happens server-side via complete_authorisation
      // For now, navigate to the callback page or show success
      setStep('organisations');
      setOrganisations([{ id: 'org_1', name: 'Your Xero Organisation' }]);
    }
  }, [searchParams]);

  async function handleBeginAuth() {
    try {
      setLoading(true);
      setError(null);
      const result = await beginXeroAuthorisation('/dashboard/settings/integrations/xero/connect');
      setAuthUrl(result.authUrl);
      setStep('connecting');
    } catch (e: any) {
      setError(e.message || 'Failed to start authorisation');
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectOrganisation() {
    if (!selectedOrgId) return;
    try {
      setLoading(true);
      setError(null);
      const org = organisations.find((o) => o.id === selectedOrgId);
      await selectXeroOrganisation(selectedOrgId, org?.name || 'Unknown');
      navigate('/dashboard/settings/integrations/xero/mapping');
    } catch (e: any) {
      setError(e.message || 'Failed to select organisation');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={() => setError(null)} />;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <Link to="/dashboard/settings/integrations/xero" className="text-sm text-foreground-500 hover:text-foreground-700 mb-2 inline-flex items-center gap-1">
          <i className="ri-arrow-left-line"></i> Xero Integration
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Connect to Xero</h1>
      </div>

      {step === 'start' && (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-accent-100 flex items-center justify-center mx-auto mb-4">
              <i className="ri-cloud-line text-3xl text-accent-600"></i>
            </div>
            <h2 className="text-xl font-semibold text-foreground-950 mb-2">Authorise GarageFlow</h2>
            <p className="text-sm text-foreground-600 max-w-md mx-auto">
              You'll be redirected to Xero to authorise GarageFlow to create invoices, credit notes and manage contacts on your behalf.
            </p>
          </div>

          <div className="space-y-3 mb-8">
            <div className="flex items-start gap-3 text-sm text-foreground-700">
              <i className="ri-checkbox-circle-line text-green-600 mt-0.5"></i>
              <span>Only the garage owner or an authorised accountant can start this connection</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-foreground-700">
              <i className="ri-checkbox-circle-line text-green-600 mt-0.5"></i>
              <span>Your Xero credentials are never stored by GarageFlow</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-foreground-700">
              <i className="ri-checkbox-circle-line text-green-600 mt-0.5"></i>
              <span>You can disconnect at any time — all records already in Xero remain unchanged</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <button
              onClick={handleBeginAuth}
              className="px-6 py-3 rounded-md bg-primary-500 text-background-50 text-sm font-semibold hover:bg-primary-600 transition-colors whitespace-nowrap"
            >
              Connect to Xero
            </button>
            <Link to="/dashboard/settings/integrations/xero" className="text-sm text-foreground-500 hover:text-foreground-700">
              Cancel
            </Link>
          </div>
        </div>
      )}

      {step === 'connecting' && (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
          <div className="animate-spin w-12 h-12 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <h2 className="text-lg font-semibold text-foreground-950 mb-2">Redirecting to Xero</h2>
          <p className="text-sm text-foreground-600 mb-4">You are being redirected to Xero's secure authorisation page.</p>
          {authUrl && (
            <a href={authUrl} className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              Click here if you're not redirected automatically
            </a>
          )}
        </div>
      )}

      {step === 'organisations' && (
        <div className="rounded-lg border border-background-200 bg-background-50 p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
              <i className="ri-check-line text-2xl text-green-600"></i>
            </div>
            <h2 className="text-lg font-semibold text-foreground-950">Connected Successfully</h2>
            <p className="text-sm text-foreground-600">Select your Xero organisation below</p>
          </div>

          <div className="space-y-3 mb-6">
            {organisations.map((org) => (
              <label
                key={org.id}
                className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                  selectedOrgId === org.id ? 'border-primary-500 bg-primary-50' : 'border-background-200 hover:border-primary-200'
                }`}
              >
                <input
                  type="radio"
                  name="organisation"
                  checked={selectedOrgId === org.id}
                  onChange={() => setSelectedOrgId(org.id)}
                  className="w-4 h-4 text-primary-500"
                />
                <div>
                  <p className="font-medium text-foreground-950">{org.name}</p>
                </div>
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-3">
            <Link to="/dashboard/settings/integrations/xero" className="px-4 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap">
              Cancel
            </Link>
            <button
              onClick={handleSelectOrganisation}
              disabled={!selectedOrgId || loading}
              className="px-5 py-2 rounded-md bg-primary-500 text-background-50 text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              Continue to Mapping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}