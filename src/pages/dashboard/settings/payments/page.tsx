import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/feature/Toast';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Textarea from '@/components/base/Textarea';
import Toggle from '@/components/base/Toggle';
import type { GaragePaymentAccountV2, StripeConnectStatus } from '@/types/payments';

export default function PaymentSettingsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const garageId = user?.garageId || '';

  const [account, setAccount] = useState<GaragePaymentAccountV2 | null>(null);
  const [stripeStatus, setStripeStatus] = useState<StripeConnectStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [stripeInstance, setStripeInstance] = useState<any>(null);

  // Form state
  const [onlinePayments, setOnlinePayments] = useState(false);
  const [partialPayments, setPartialPayments] = useState(false);
  const [paymentTerms, setPaymentTerms] = useState(14);
  const [bankInstructions, setBankInstructions] = useState('');
  const [invoiceFooter, setInvoiceFooter] = useState('');
  const [vatRegistered, setVatRegistered] = useState(false);
  const [vatNumber, setVatNumber] = useState('');
  const [invoicePrefix, setInvoicePrefix] = useState('INV');

  // Embedded Stripe state
  const [showStripeEmbedded, setShowStripeEmbedded] = useState(false);

  useEffect(() => {
    if (!garageId) return;
    loadAll();
  }, [garageId]);

  // Load Stripe.js for embedded components
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/';
    script.async = true;
    script.onload = () => {
      const pk = 'pk_test_placeholder';
      if ((window as any).Stripe) {
        setStripeInstance((window as any).Stripe(pk));
      }
    };
    document.head.appendChild(script);
    return () => { script.remove(); };
  }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [acc, status] = await Promise.all([
        loadAccount(),
        loadStripeStatus(),
      ]);
      setAccount(acc);
      setStripeStatus(status);
      if (acc) {
        setOnlinePayments(acc.onlinePaymentsEnabled);
        setPartialPayments(acc.partialPaymentsEnabled);
        setPaymentTerms(acc.defaultPaymentTermsDays);
        setBankInstructions(acc.bankTransferInstructions || '');
        setInvoiceFooter(acc.invoiceFooter || '');
        setVatRegistered(acc.vatRegistered);
        setVatNumber(acc.vatNumber || '');
        setInvoicePrefix(acc.invoicePrefix);
      }
    } catch (err) {
      addToast('error', 'Failed to load payment settings');
    } finally {
      setLoading(false);
    }
  }

  async function loadAccount(): Promise<GaragePaymentAccountV2 | null> {
    const { data, error } = await supabase.from('garage_payment_accounts').select('*').eq('garage_id', garageId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    let dueReq: string[] | null = null;
    try { if (data.currently_due_requirements) dueReq = JSON.parse(data.currently_due_requirements); } catch {/* ignore */}
    return {
      id: data.id, garageId: data.garage_id,
      stripeConnectedAccountId: data.stripe_connected_account_id,
      stripeEnvironment: data.stripe_environment ?? 'test',
      stripeOnboardingComplete: data.stripe_onboarding_complete ?? false,
      onlinePaymentsEnabled: data.online_payments_enabled ?? false,
      partialPaymentsEnabled: data.partial_payments_enabled ?? false,
      defaultPaymentTermsDays: data.default_payment_terms_days ?? 14,
      bankTransferInstructions: data.bank_transfer_instructions,
      invoiceFooter: data.invoice_footer,
      vatRegistered: data.vat_registered ?? false,
      vatNumber: data.vat_number,
      invoicePrefix: data.invoice_prefix ?? 'INV',
      nextNumber: data.next_number ?? 1,
      testMode: data.test_mode ?? false,
      dashboardConfiguration: data.dashboard_configuration,
      feeCollectionResponsibility: data.fee_collection_responsibility,
      negativeBalanceLiability: data.negative_balance_liability,
      merchantConfigurationStatus: data.merchant_configuration_status,
      cardPaymentCapabilityStatus: data.card_payment_capability_status,
      payoutReadinessStatus: data.payout_readiness_status,
      currentlyDueRequirements: dueReq,
      disabledReason: data.disabled_reason,
      lastStripeSyncAt: data.last_stripe_sync_at,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async function loadStripeStatus(): Promise<StripeConnectStatus | null> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return null;
    const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-stripe-connect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ action: 'get_status' }),
    });
    const json = await res.json();
    if (json.code !== 'OK') throw new Error(json.message);
    return json.data;
  }

  async function handleSave() {
    if (!garageId) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const { error } = await supabase.from('garage_payment_accounts').upsert({
        garage_id: garageId,
        online_payments_enabled: onlinePayments,
        partial_payments_enabled: partialPayments,
        default_payment_terms_days: paymentTerms,
        bank_transfer_instructions: bankInstructions || null,
        invoice_footer: invoiceFooter || null,
        vat_registered: vatRegistered,
        vat_number: vatNumber || null,
        invoice_prefix: invoicePrefix || 'INV',
        updated_at: now,
      }, { onConflict: 'garage_id' });
      if (error) throw error;
      addToast('success', 'Payment settings saved');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleConnectStripe() {
    setConnecting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-stripe-connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ action: 'create_onboarding' }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);
      if (json.data.clientSecret && stripeInstance) {
        setShowStripeEmbedded(true);
        setTimeout(() => {
          const container = document.getElementById('stripe-embedded-container');
          if (container && stripeInstance) {
            stripeInstance.initConnect({
              clientSecret: json.data.clientSecret,
              appearance: { variables: { colorPrimary: '#10B981' } },
            });
            const onboarding = stripeInstance.createConnect('account-onboarding');
            onboarding.mount('#stripe-onboarding');
          }
        }, 200);
      } else {
        addToast('error', 'Stripe.js not loaded — please refresh and try again');
      }
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to start Stripe onboarding');
    } finally {
      setConnecting(false);
    }
  }

  async function handleRefreshStatus() {
    setRefreshing(true);
    try {
      const status = await loadStripeStatus();
      setStripeStatus(status);
      addToast('success', 'Stripe status refreshed');
    } catch (err) {
      addToast('error', 'Failed to refresh status');
    } finally {
      setRefreshing(false);
    }
  }

  async function handleOpenDashboard() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');
      const res = await fetch(`${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/manage-stripe-connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ action: 'get_dashboard_link' }),
      });
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message);
      window.open(json.data.url, '_blank');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to open dashboard');
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Payment Settings</h1>
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" />
        </div>
      </div>
    );
  }

  const isConnected = stripeStatus?.connected && stripeStatus?.cardPaymentsActive;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-2">Payment Settings</h1>
      <p className="text-sm text-foreground-500 mb-8">Configure how your garage accepts and processes customer payments.</p>

      <div className="space-y-6 max-w-2xl">
        {/* Stripe Connect — Accounts v2 */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 font-heading mb-4">Stripe Connect</h2>

          {isConnected ? (
            <div className="space-y-3">
              <div className="flex items-start gap-3 bg-accent-50 border border-accent-200 rounded-lg p-4">
                <i className="ri-check-line text-accent-600 text-lg mt-0.5" aria-hidden="true"></i>
                <div className="flex-1">
                  <p className="text-sm font-medium text-accent-800">Stripe is connected</p>
                  <p className="text-xs text-accent-600 mt-1">
                    Your garage can accept online card payments. Funds go directly to your connected Stripe account as a direct charge.
                  </p>
                  <p className="text-xs text-accent-500 mt-0.5">
                    Account: {stripeStatus?.accountId?.slice(0, 16)}... &middot; {stripeStatus?.environment === 'live' ? 'Live' : 'Test'} mode
                  </p>
                </div>
                <button onClick={handleRefreshStatus} disabled={refreshing} className="text-xs text-accent-600 hover:text-accent-800 font-medium whitespace-nowrap">
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-background-100 rounded-lg p-3">
                  <p className="text-xs text-foreground-400">Card Payments</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`w-2 h-2 rounded-full ${stripeStatus?.cardPaymentsActive ? 'bg-accent-500' : 'bg-amber-400'}`}></span>
                    <span className="text-sm font-medium text-foreground-800">{stripeStatus?.cardPaymentsActive ? 'Active' : 'Pending'}</span>
                  </div>
                </div>
                <div className="bg-background-100 rounded-lg p-3">
                  <p className="text-xs text-foreground-400">Payouts</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`w-2 h-2 rounded-full ${stripeStatus?.payoutsReady ? 'bg-accent-500' : 'bg-amber-400'}`}></span>
                    <span className="text-sm font-medium text-foreground-800">{stripeStatus?.payoutsReady ? 'Ready' : 'Pending'}</span>
                  </div>
                </div>
              </div>

              {stripeStatus?.currentlyDue && stripeStatus.currentlyDue.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-xs font-medium text-amber-800 mb-1">Outstanding Requirements</p>
                  <ul className="text-xs text-amber-700 list-disc list-inside space-y-0.5">
                    {stripeStatus.currentlyDue.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleOpenDashboard}>
                  <i className="ri-external-link-line mr-1.5" aria-hidden="true"></i>
                  Full Stripe Dashboard
                </Button>
                {showStripeEmbedded && (
                  <Button variant="outline" size="sm" onClick={handleConnectStripe} loading={connecting}>
                    Resume Onboarding
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-3">
                  <i className="ri-information-line text-amber-600 text-lg mt-0.5" aria-hidden="true"></i>
                  <div>
                    <p className="text-sm font-medium text-amber-800">Stripe not connected</p>
                    <p className="text-xs text-amber-600 mt-1">
                      Set up Stripe Connect to accept online card payments from your customers. Your garage will be the merchant of record and receive funds directly.
                    </p>
                    <p className="text-xs text-amber-600 mt-1">
                      GarageFlow does not take any fee from your customer transactions.
                    </p>
                  </div>
                </div>
              </div>
              <Button variant="primary" onClick={handleConnectStripe} loading={connecting}>
                <i className="ri-bank-card-line mr-1.5" aria-hidden="true"></i>
                Connect with Stripe
              </Button>
            </div>
          )}

          {/* Embedded Stripe onboarding container */}
          {showStripeEmbedded && (
            <div id="stripe-embedded-container" className="mt-4 rounded-lg overflow-hidden border border-background-200">
              <div id="stripe-onboarding" className="min-h-[400px]"></div>
            </div>
          )}
        </div>

        {/* Online Payments Toggle */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 font-heading mb-4">Online Payments</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground-800">Enable Online Payments</p>
                <p className="text-xs text-foreground-500 mt-0.5">Show a secure payment button on customer invoices</p>
              </div>
              <Toggle checked={onlinePayments} onChange={setOnlinePayments} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground-800">Deposits &amp; Part Payments</p>
                <p className="text-xs text-foreground-500 mt-0.5">Allow customers to pay a deposit or partial amount towards their invoice</p>
              </div>
              <Toggle checked={partialPayments} onChange={setPartialPayments} />
            </div>
          </div>
        </div>

        {/* VAT */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 font-heading mb-4">VAT</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground-800">VAT Registered</p>
                <p className="text-xs text-foreground-500 mt-0.5">Display VAT details on invoices</p>
              </div>
              <Toggle checked={vatRegistered} onChange={setVatRegistered} />
            </div>
            {vatRegistered && (
              <Input
                label="VAT Registration Number"
                value={vatNumber}
                onChange={(e) => setVatNumber(e.target.value)}
                placeholder="e.g. GB 123 4567 89"
              />
            )}
          </div>
        </div>

        {/* Invoice Settings */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 font-heading mb-4">Invoice Settings</h2>
          <div className="space-y-4">
            <Input
              label="Invoice Number Prefix"
              value={invoicePrefix}
              onChange={(e) => setInvoicePrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))}
              placeholder="INV"
              maxLength={5}
            />
            <Input
              label="Default Payment Terms (days)"
              type="number"
              value={String(paymentTerms)}
              onChange={(e) => setPaymentTerms(parseInt(e.target.value) || 14)}
              min={0}
              max={120}
            />
            <Textarea
              label="Bank Transfer Instructions"
              value={bankInstructions}
              onChange={(e) => setBankInstructions(e.target.value)}
              placeholder="Sort code, account number, and any reference needed"
              rows={3}
            />
            <Textarea
              label="Invoice Footer"
              value={invoiceFooter}
              onChange={(e) => setInvoiceFooter(e.target.value)}
              placeholder="e.g. Thank you for your business. Payment due within 14 days."
              rows={2}
            />
          </div>
        </div>

        {/* Save */}
        <div className="flex gap-3">
          <Button variant="primary" onClick={handleSave} loading={saving}>Save Settings</Button>
        </div>
      </div>
    </div>
  );
}