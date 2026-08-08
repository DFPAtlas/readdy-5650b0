import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getPaymentAccount, updatePaymentAccount, createStripeOnboarding, refreshStripeStatus } from '@/lib/dataClient';
import Button from '@/components/base/Button';
import Input from '@/components/base/Input';
import Textarea from '@/components/base/Textarea';
import Toggle from '@/components/base/Toggle';
import { useToast } from '@/components/feature/Toast';
import type { GaragePaymentAccount } from '@/types';

export default function PaymentSettingsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const garageId = user?.garageId || '';

  const [account, setAccount] = useState<GaragePaymentAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [onlinePayments, setOnlinePayments] = useState(false);
  const [partialPayments, setPartialPayments] = useState(false);
  const [paymentTerms, setPaymentTerms] = useState(14);
  const [bankInstructions, setBankInstructions] = useState('');
  const [invoiceFooter, setInvoiceFooter] = useState('');
  const [vatRegistered, setVatRegistered] = useState(false);
  const [vatNumber, setVatNumber] = useState('');
  const [invoicePrefix, setInvoicePrefix] = useState('INV');

  // Stripe state
  const [onboardingUrl, setOnboardingUrl] = useState<string | null>(null);
  const [refreshingStripe, setRefreshingStripe] = useState(false);

  useEffect(() => {
    if (!garageId) return;
    setLoading(true);
    getPaymentAccount(garageId).then(acc => {
      if (acc) {
        setAccount(acc);
        setOnlinePayments(acc.onlinePaymentsEnabled);
        setPartialPayments(acc.partialPaymentsEnabled);
        setPaymentTerms(acc.defaultPaymentTermsDays);
        setBankInstructions(acc.bankTransferInstructions || '');
        setInvoiceFooter(acc.invoiceFooter || '');
        setVatRegistered(acc.vatRegistered);
        setVatNumber(acc.vatNumber || '');
        setInvoicePrefix(acc.invoicePrefix);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [garageId]);

  async function handleSave() {
    if (!garageId) return;
    setSaving(true);
    try {
      await updatePaymentAccount(garageId, {
        onlinePaymentsEnabled: onlinePayments,
        partialPaymentsEnabled: partialPayments,
        defaultPaymentTermsDays: paymentTerms,
        bankTransferInstructions: bankInstructions || null,
        invoiceFooter: invoiceFooter || null,
        vatRegistered,
        vatNumber: vatNumber || null,
        invoicePrefix: invoicePrefix || 'INV',
      });
      addToast('success', 'Payment settings saved');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleStripeOnboarding() {
    setRefreshingStripe(true);
    try {
      const { url } = await createStripeOnboarding();
      window.location.href = url;
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to start Stripe onboarding');
      setRefreshingStripe(false);
    }
  }

  async function handleRefreshStripe() {
    setRefreshingStripe(true);
    try {
      const status = await refreshStripeStatus();
      setAccount(prev => prev ? { ...prev, stripeChargesEnabled: status.chargesEnabled, stripePayoutsEnabled: status.payoutsEnabled, stripeOnboardingComplete: status.chargesEnabled && status.payoutsEnabled } : null);
      addToast('success', 'Stripe status refreshed');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to refresh');
    } finally {
      setRefreshingStripe(false);
    }
  }

  if (loading) {
    return <div><h1 className="text-2xl font-bold text-foreground-950 font-heading mb-6">Payment Settings</h1><div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center"><div className="animate-spin h-6 w-6 border-2 border-primary-500 border-t-transparent rounded-full mx-auto" /></div></div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground-950 font-heading mb-2">Payment Settings</h1>
      <p className="text-sm text-foreground-500 mb-8">Configure how your garage accepts and processes payments.</p>

      <div className="space-y-6 max-w-2xl">
        {/* Stripe Connect */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 font-heading mb-4">Stripe Connect</h2>
          {account?.stripeChargesEnabled ? (
            <div className="flex items-start gap-3 bg-accent-50 border border-accent-200 rounded-lg p-4">
              <i className="ri-check-line text-accent-600 text-lg mt-0.5" aria-hidden="true"></i>
              <div>
                <p className="text-sm font-medium text-accent-800">Stripe is connected</p>
                <p className="text-xs text-accent-600 mt-1">Your garage can accept online card payments. Funds go directly to your connected Stripe account.</p>
                <p className="text-xs text-accent-500 mt-0.5">Account ID: {account.stripeConnectedAccountId?.slice(0, 12)}...</p>
              </div>
              <button onClick={handleRefreshStripe} disabled={refreshingStripe} className="ml-auto text-xs text-accent-600 hover:text-accent-800 font-medium whitespace-nowrap">
                {refreshingStripe ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          ) : (
            <div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-3">
                  <i className="ri-information-line text-amber-600 text-lg mt-0.5" aria-hidden="true"></i>
                  <div>
                    <p className="text-sm font-medium text-amber-800">Stripe not connected</p>
                    <p className="text-xs text-amber-600 mt-1">Set up Stripe Connect to accept online card payments from your customers.</p>
                  </div>
                </div>
              </div>
              <Button variant="primary" onClick={handleStripeOnboarding} loading={refreshingStripe}>Connect Stripe Account</Button>
            </div>
          )}
        </div>

        {/* Online Payments */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 font-heading mb-4">Online Payments</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground-800">Enable Online Payments</p>
                <p className="text-xs text-foreground-500 mt-0.5">Show a Pay Now button on customer invoices</p>
              </div>
              <Toggle checked={onlinePayments} onChange={setOnlinePayments} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground-800">Partial Payments</p>
                <p className="text-xs text-foreground-500 mt-0.5">Allow customers to pay less than the full balance</p>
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
                <p className="text-xs text-foreground-500 mt-0.5">Show VAT details on invoices</p>
              </div>
              <Toggle checked={vatRegistered} onChange={setVatRegistered} />
            </div>
            {vatRegistered && <Input label="VAT Registration Number" value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} placeholder="e.g. GB 123 4567 89" />}
          </div>
        </div>

        {/* Invoice Settings */}
        <div className="bg-background-50 border border-background-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-foreground-900 font-heading mb-4">Invoice Settings</h2>
          <div className="space-y-4">
            <Input label="Invoice Number Prefix" value={invoicePrefix} onChange={(e) => setInvoicePrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))} placeholder="INV" maxLength={5} />
            <Input label="Default Payment Terms (days)" type="number" value={String(paymentTerms)} onChange={(e) => setPaymentTerms(parseInt(e.target.value) || 14)} min={0} max={120} />
            <Textarea label="Bank Transfer Instructions" value={bankInstructions} onChange={(e) => setBankInstructions(e.target.value)} placeholder="Sort code, account number, and any reference needed" rows={3} />
            <Textarea label="Invoice Footer" value={invoiceFooter} onChange={(e) => setInvoiceFooter(e.target.value)} placeholder="e.g. Thank you for your business. Payment due within 14 days." rows={2} />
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