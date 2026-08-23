import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import { getAdminGarageBilling, adminReconcileBilling, adminGrantTrial, adminSuspendBilling } from '@/lib/dataClient';
import { supabase } from '@/lib/supabase';
import type { GarageBillingDetail } from '@/types';

export default function AdminGarageBillingPage() {
  const { garageId } = useParams<{ garageId: string }>();
  const [data, setData] = useState<GarageBillingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [showGrantTrial, setShowGrantTrial] = useState(false);
  const [trialReason, setTrialReason] = useState('');
  const [showAddOverride, setShowAddOverride] = useState(false);
  const [overrideFeatureKey, setOverrideFeatureKey] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideExpiresAt, setOverrideExpiresAt] = useState('');
  const [overrideEnabled, setOverrideEnabled] = useState(true);
  const [overrideLimit, setOverrideLimit] = useState('');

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
      setActionMsg('Reconciled successfully from Stripe');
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
      setActionMsg(`Trial granted until ${new Date(res.trialEnd).toLocaleDateString('en-GB')}`);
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

  async function handleAddOverride() {
    if (!garageId || !overrideFeatureKey.trim() || !overrideReason.trim()) return;
    setActionMsg(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-platform-billing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          action: 'admin_add_override',
          garageId,
          featureKey: overrideFeatureKey,
          enabled: overrideEnabled,
          limitValue: overrideLimit ? parseInt(overrideLimit) : null,
          reason: overrideReason,
          expiresAt: overrideExpiresAt || null,
        }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);
      setActionMsg('Override added');
      setShowAddOverride(false);
      setOverrideFeatureKey('');
      setOverrideReason('');
      setOverrideExpiresAt('');
      setOverrideEnabled(true);
      setOverrideLimit('');
      loadData();
    } catch (e: any) {
      setActionMsg('Failed: ' + e.message);
    }
  }

  async function handleRemoveOverride(overrideId: string) {
    setActionMsg(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-platform-billing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ action: 'admin_remove_override', overrideId }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);
      setActionMsg('Override removed');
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

      {error && <div className="mb-4 p-4 bg-accent-50 border border-accent-200 rounded-lg text-sm text-accent-700">{error}</div>}
      {actionMsg && <div className="mb-4 p-3 bg-accent-50 border border-accent-200 rounded-lg text-sm text-accent-700">{actionMsg}</div>}

      {/* Subscription Info */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground-900">Subscription</h2>
          <button onClick={handleReconcile} className="px-3 py-1.5 text-xs font-medium border border-background-300 rounded-md hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">
            <i className="ri-refresh-line mr-1"></i>Reconcile from Stripe
          </button>
        </div>
        {sub ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div><span className="text-foreground-500">Plan:</span> <span className="font-medium text-foreground-800">{sub.planName || sub.planKey || '—'}</span></div>
            <div><span className="text-foreground-500">Access:</span> <span className="font-medium text-foreground-800">{sub.accessStatus}</span></div>
            <div><span className="text-foreground-500">Stripe:</span> <span className="font-medium text-foreground-800">{sub.stripeStatus || '—'}</span></div>
            <div><span className="text-foreground-500">Interval:</span> <span className="font-medium text-foreground-800">{sub.billingInterval}</span></div>
            <div><span className="text-foreground-500">Trial End:</span> <span className="font-medium text-foreground-800">{sub.trialEnd ? new Date(sub.trialEnd).toLocaleDateString('en-GB') : '—'}</span></div>
            <div><span className="text-foreground-500">Period End:</span> <span className="font-medium text-foreground-800">{sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString('en-GB') : '—'}</span></div>
            <div><span className="text-foreground-500">Cancel at End:</span> <span className="font-medium text-foreground-800">{sub.cancelAtPeriodEnd ? 'Yes' : 'No'}</span></div>
            <div><span className="text-foreground-500">Stripe Sub:</span> <span className="font-medium text-foreground-800 text-xs font-mono">{sub.stripeSubscriptionId?.slice(-20) || '—'}</span></div>
            {sub.lastSyncedAt && <div><span className="text-foreground-500">Last Synced:</span> <span className="font-medium text-foreground-800 text-xs">{new Date(sub.lastSyncedAt).toLocaleString('en-GB')}</span></div>}
          </div>
        ) : (
          <p className="text-sm text-foreground-500">No subscription record</p>
        )}
      </div>

      {/* Stripe Customer */}
      {data?.stripeCustomer && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
          <h2 className="text-lg font-semibold text-foreground-900 mb-3">Stripe Customer</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-foreground-500">Customer ID:</span> <span className="font-medium text-foreground-800 font-mono text-xs">{data.stripeCustomer.stripeCustomerId}</span></div>
            <div><span className="text-foreground-500">Environment:</span> <span className={`font-medium ${data.stripeCustomer.environment === 'live' ? 'text-primary-700' : 'text-secondary-600'}`}>{data.stripeCustomer.environment === 'live' ? 'Live' : 'Test'}</span></div>
          </div>
        </div>
      )}

      {/* Entitlement Overrides */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground-900">Entitlement Overrides</h2>
          <button onClick={() => setShowAddOverride(true)} className="px-3 py-1.5 text-xs font-medium bg-primary-500 text-background-50 rounded-md hover:bg-primary-600 transition-colors whitespace-nowrap cursor-pointer">
            Add Override
          </button>
        </div>
        {((data as any)?.overrides || []).length === 0 ? (
          <p className="text-sm text-foreground-500">No overrides</p>
        ) : (
          <div className="space-y-2">
            {((data as any)?.overrides || []).map((o: any) => (
              <div key={o.id} className="flex items-center justify-between py-2 border-b border-background-100 last:border-0">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 text-xs rounded-full ${o.enabled ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>{o.enabled ? 'Enabled' : 'Disabled'}</span>
                  <span className="text-sm font-medium text-foreground-800">{o.feature_key}</span>
                  {o.limit_value != null && <span className="text-xs text-foreground-500">Limit: {o.limit_value}</span>}
                  {o.expires_at && <span className="text-xs text-foreground-400">Expires: {new Date(o.expires_at).toLocaleDateString('en-GB')}</span>}
                  <span className="text-xs text-foreground-400 max-w-[200px] truncate" title={o.reason}>{o.reason}</span>
                </div>
                <button onClick={() => handleRemoveOverride(o.id)} className="text-xs text-accent-600 hover:text-accent-700 font-medium whitespace-nowrap cursor-pointer">Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Checkout Sessions */}
      {(data?.checkoutSessions || []).length > 0 && (
        <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
          <h2 className="text-lg font-semibold text-foreground-900 mb-4">Checkout Sessions</h2>
          <div className="space-y-2">
            {(data?.checkoutSessions || []).map((s: any) => (
              <div key={s.id} className="flex items-center justify-between text-sm py-2 border-b border-background-100 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-foreground-800">{s.requestedPlanKey}</span>
                  <span className={`px-1.5 py-0.5 text-xs rounded ${s.status === 'completed' ? 'bg-primary-100 text-primary-700' : s.status === 'pending' ? 'bg-secondary-100 text-secondary-700' : 'bg-background-200 text-foreground-600'}`}>{s.status}</span>
                </div>
                <span className="text-xs text-foreground-400">{new Date(s.createdAt).toLocaleString('en-GB')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <h2 className="text-lg font-semibold text-foreground-900 mb-4">Admin Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleReconcile} className="px-4 py-2 text-sm font-medium border border-background-300 rounded-lg hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Reconcile from Stripe</button>
          <button onClick={() => setShowGrantTrial(true)} className="px-4 py-2 text-sm font-medium bg-secondary-100 text-secondary-800 border border-secondary-200 rounded-lg hover:bg-secondary-200 transition-colors whitespace-nowrap cursor-pointer">Grant 60-Day Trial</button>
          <button onClick={handleSuspend} className="px-4 py-2 text-sm font-medium bg-accent-100 text-accent-800 border border-accent-200 rounded-lg hover:bg-accent-200 transition-colors whitespace-nowrap cursor-pointer">Suspend Access</button>
        </div>
      </div>

      {/* Audit Events */}
      <div className="bg-background-50 border border-background-200 rounded-lg p-5 mb-6">
        <h2 className="text-lg font-semibold text-foreground-900 mb-4">Audit Events</h2>
        {(data?.audit || []).length === 0 ? (
          <p className="text-sm text-foreground-500">No events</p>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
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
          <div className="bg-background-50 rounded-lg p-6 max-w-md mx-4 w-full shadow-xl">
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

      {/* Add Override Modal */}
      {showAddOverride && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 max-w-md mx-4 w-full shadow-xl">
            <h3 className="text-lg font-semibold text-foreground-900 mb-2">Add Entitlement Override</h3>
            <p className="text-sm text-foreground-600 mb-4">Overrides require a reason and are audited.</p>
            <div className="space-y-3 mb-4">
              <div>
                <label className="text-xs text-foreground-500 block mb-1">Feature Key</label>
                <input type="text" value={overrideFeatureKey} onChange={(e) => setOverrideFeatureKey(e.target.value)} placeholder="e.g. ai_receptionist" className="w-full px-3 py-2 text-sm border border-background-300 rounded-lg" />
              </div>
              <div>
                <label className="text-xs text-foreground-500 block mb-1">Reason (required)</label>
                <input type="text" value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} placeholder="Why this override is needed" className="w-full px-3 py-2 text-sm border border-background-300 rounded-lg" />
              </div>
              <div>
                <label className="text-xs text-foreground-500 block mb-1">Expires At (optional)</label>
                <input type="date" value={overrideExpiresAt} onChange={(e) => setOverrideExpiresAt(e.target.value)} className="w-full px-3 py-2 text-sm border border-background-300 rounded-lg" />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-foreground-700">
                  <input type="checkbox" checked={overrideEnabled} onChange={(e) => setOverrideEnabled(e.target.checked)} /> Enabled
                </label>
                <div>
                  <label className="text-xs text-foreground-500 block mb-1">Limit (optional)</label>
                  <input type="number" value={overrideLimit} onChange={(e) => setOverrideLimit(e.target.value)} placeholder="Unlimited" className="w-20 px-3 py-2 text-sm border border-background-300 rounded-lg" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button onClick={() => setShowAddOverride(false)} className="px-4 py-2 text-sm font-medium border border-background-300 rounded-lg hover:bg-background-100 transition-colors whitespace-nowrap cursor-pointer">Cancel</button>
              <button onClick={handleAddOverride} disabled={!overrideFeatureKey.trim() || !overrideReason.trim()} className="px-4 py-2 text-sm font-medium bg-primary-500 text-background-50 rounded-lg hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap cursor-pointer">Add Override</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}