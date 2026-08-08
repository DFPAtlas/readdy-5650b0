import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import { getAdminGarageBilling, adminReconcileBilling, adminGrantTrial, adminSuspendBilling } from '@/lib/dataClient';
import type { GarageBillingDetail } from '@/types';

export default function AdminGarageBillingPage() {
  const { garageId } = useParams<{ garageId: string }>();
  const [data, setData] = useState<GarageBillingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [showGrantTrial, setShowGrantTrial] = useState(false);
  const [trialReason, setTrialReason] = useState('');

  useEffect(() => {
    if (garageId) loadData();
  }, [garageId]);

  async function loadData() {
    if (!garageId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminGarageBilling(garageId);
      setData(res);
    } catch (e: any) {
      setError(e.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  async function handleReconcile() {
    if (!garageId) return;
    setActionMsg(null);
    try {
      await adminReconcileBilling(garageId);
      setActionMsg('Reconciled successfully');
      loadData();
    } catch (e: any) {
      setActionMsg('Failed: ' + e.message);
    }
  }

  async function handleGrantTrial() {
    if (!garageId || !trialReason.trim()) return;
    setActionMsg(null);
    try {
      const res = await adminGrantTrial(garageId, trialReason);
      setActionMsg(`Trial granted until ${new Date(res.trialEnd).toLocaleDateString()}`);
      setShowGrantTrial(false);
      setTrialReason('');
      loadData();
    } catch (e: any) {
      setActionMsg('Failed: ' + e.message);
    }
  }

  async function handleSuspend() {
    if (!garageId) return;
    setActionMsg(null);
    try {
      await adminSuspendBilling(garageId, 'Administrative suspension');
      setActionMsg('Subscription suspended');
      loadData();
    } catch (e: any) {
      setActionMsg('Failed: ' + e.message);
    }
  }

  if (loading) return <PageLoading />;
  const sub = data?.subscription;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/admin/billing" className="text-sm text-foreground-500 hover:text-foreground-700 inline-flex items-center gap-1 mb-2 cursor-pointer">
          <i className="ri-arrow-left-line"></i> Back to Billing
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Garage Billing Detail</h1>
      </div>

      {error && <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
      {actionMsg && <div className="mb-4 p-3 bg-accent-50 border border-accent-200 rounded-lg text-sm text-accent-700">{actionMsg}</div>}

      {/* Subscription Info */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <h2 className="text-lg font-semibold text-foreground-900 mb-4">Subscription</h2>
        {sub ? (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-foreground-500">Plan:</span> <span className="font-medium text-foreground-800">{sub.planName || sub.planKey || '—'}</span></div>
            <div><span className="text-foreground-500">Access:</span> <span className="font-medium text-foreground-800">{sub.accessStatus}</span></div>
            <div><span className="text-foreground-500">Stripe:</span> <span className="font-medium text-foreground-800">{sub.stripeStatus || '—'}</span></div>
            <div><span className="text-foreground-500">Interval:</span> <span className="font-medium text-foreground-800">{sub.billingInterval}</span></div>
            <div><span className="text-foreground-500">Trial End:</span> <span className="font-medium text-foreground-800">{sub.trialEnd ? new Date(sub.trialEnd).toLocaleDateString() : '—'}</span></div>
            <div><span className="text-foreground-500">Period End:</span> <span className="font-medium text-foreground-800">{sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : '—'}</span></div>
            <div><span className="text-foreground-500">Cancel at End:</span> <span className="font-medium text-foreground-800">{sub.cancelAtPeriodEnd ? 'Yes' : 'No'}</span></div>
            <div><span className="text-foreground-500">Stripe Sub:</span> <span className="font-medium text-foreground-800 text-xs">{sub.stripeSubscriptionId || '—'}</span></div>
          </div>
        ) : (
          <p className="text-sm text-foreground-500">No subscription record</p>
        )}
      </div>

      {/* Actions */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <h2 className="text-lg font-semibold text-foreground-900 mb-4">Admin Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleReconcile} className="px-4 py-2 text-sm font-medium border border-background-300 rounded-lg hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Reconcile from Stripe</button>
          <button onClick={() => setShowGrantTrial(true)} className="px-4 py-2 text-sm font-medium bg-amber-100 text-amber-800 border border-amber-200 rounded-lg hover:bg-amber-200 transition-colors whitespace-nowrap cursor-pointer">Grant 60-Day Trial</button>
          <button onClick={handleSuspend} className="px-4 py-2 text-sm font-medium bg-red-100 text-red-800 border border-red-200 rounded-lg hover:bg-red-200 transition-colors whitespace-nowrap cursor-pointer">Suspend Access</button>
        </div>
      </div>

      {/* Audit Events */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <h2 className="text-lg font-semibold text-foreground-900 mb-4">Audit Events</h2>
        {(data?.audit || []).length === 0 ? (
          <p className="text-sm text-foreground-500">No events</p>
        ) : (
          <div className="space-y-2">
            {(data?.audit || []).map((e: any) => (
              <div key={e.id} className="flex items-start gap-3 py-2 border-b border-background-100 last:border-0">
                <span className="text-xs text-foreground-400 whitespace-nowrap">{new Date(e.createdAt).toLocaleString('en-GB')}</span>
                <span className="px-1.5 py-0.5 text-xs rounded bg-background-200 text-foreground-600">{e.eventType}</span>
                {e.oldPlanKey && <span className="text-xs text-foreground-500">{e.oldPlanKey} → {e.newPlanKey}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Grant Trial Modal */}
      {showGrantTrial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 max-w-md mx-4 w-full">
            <h3 className="text-lg font-semibold text-foreground-900 mb-2">Grant 60-Day Trial</h3>
            <p className="text-sm text-foreground-600 mb-4">This will give the garage 60 days of trial access.</p>
            <input
              type="text"
              value={trialReason}
              onChange={(e) => setTrialReason(e.target.value)}
              placeholder="Reason for granting trial..."
              className="w-full px-3 py-2 text-sm border border-background-300 rounded-lg mb-4"
            />
            <div className="flex items-center justify-end gap-3">
              <button onClick={() => setShowGrantTrial(false)} className="px-4 py-2 text-sm font-medium border border-background-300 rounded-lg hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Cancel</button>
              <button onClick={handleGrantTrial} disabled={!trialReason.trim()} className="px-4 py-2 text-sm font-medium bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer">Grant Trial</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}