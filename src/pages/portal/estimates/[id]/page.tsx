import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getPortalData } from '@/lib/dataClient';
import Button from '@/components/base/Button';
import StatusBadge from '@/components/feature/StatusBadge';

function formatMinorCurrency(minor: number): string { return `£${(minor / 100).toFixed(2)}`; }

export default function PortalEstimatePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [estimate, setEstimate] = useState<any>(null);
  const [lines, setLines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEstimate();
  }, [id]);

  async function loadEstimate() {
    setLoading(true);
    try {
      const portalData = await getPortalData();
      const quote = (portalData.quotes || []).find((q: any) => q.id === id);
      if (quote) {
        setEstimate(quote);
        setLines((portalData as any).quoteLines || []);
      }
    } catch {
      // generic error handling
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PortalShell><div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mt-20" /></PortalShell>;
  if (!estimate) return <PortalShell><div className="text-center py-20 px-4"><p className="text-sm text-foreground-500">Estimate not found.</p><Button variant="secondary" className="mt-3" onClick={() => navigate('/portal')}>Back to Dashboard</Button></div></PortalShell>;

  const expired = estimate.expires_at && new Date(estimate.expires_at) < new Date();

  return (
    <PortalShell>
      <div className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
        <Link to="/portal" className="inline-flex items-center gap-1.5 text-sm text-foreground-500 hover:text-foreground-800 mb-4">
          <i className="ri-arrow-left-s-line" aria-hidden="true"></i> Dashboard
        </Link>

        <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-foreground-400">{estimate.quote_number}</span>
                <StatusBadge label={estimate.status} variant={estimate.status === 'approved' ? 'positive' : estimate.status === 'declined' ? 'negative' : 'neutral'} />
              </div>
              <h1 className="text-xl font-bold text-foreground-950 font-heading">{estimate.title}</h1>
              {estimate.vehicle && <p className="text-sm text-foreground-600 mt-1">{estimate.vehicle.registration}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-background-100">
            <p className="text-sm text-foreground-500">Total</p>
            <p className="text-2xl font-bold text-foreground-950">{formatMinorCurrency(estimate.gross_total_minor || 0)}</p>
          </div>

          {expired && (
            <div className="mt-3 p-3 rounded-md bg-accent-50 text-accent-700 text-xs font-medium text-center">
              This estimate has expired. Please contact the garage if you would like to proceed.
            </div>
          )}

          {estimate.expires_at && (
            <p className="text-xs text-foreground-400 mt-3 text-center">
              {expired ? 'Expired ' : 'Expires '}{new Date(estimate.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          )}
        </div>

        {(!estimate.status || estimate.status === 'sent' || estimate.status === 'viewed') && !expired && (
          <div className="text-center">
            <p className="text-sm text-foreground-500 mb-3">This estimate needs your decision. If you received a secure link, please use that to respond.</p>
            <p className="text-xs text-foreground-400">If you don't have a link, please contact the garage.</p>
          </div>
        )}

        {(estimate.status === 'approved' || estimate.status === 'partially_approved') && (
          <div className="p-4 rounded-lg bg-green-50 border border-green-100 text-center">
            <div className="w-12 h-12 mx-auto mb-3 flex items-center justify-center rounded-full bg-green-100 text-green-600">
              <i className="ri-check-line text-xl" aria-hidden="true"></i>
            </div>
            <h2 className="text-base font-bold text-green-800 font-heading">Work Authorised</h2>
            <p className="text-sm text-green-600 mt-1">You've approved this work. The garage will proceed as authorised.</p>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

function PortalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background-50">
      <header className="h-14 flex items-center justify-between px-4 md:px-6 border-b border-background-200 bg-background-50">
        <Link to="/portal" className="text-base font-bold text-foreground-950 font-heading">My Garage</Link>
      </header>
      <main>{children}</main>
    </div>
  );
}