import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import Button from '@/components/base/Button';
import type { CustomerInvoiceData } from '@/types';

function formatCurrency(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

export default function CustomerPaymentPage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<CustomerInvoiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('No invoice link provided');
      setLoading(false);
      return;
    }
    loadInvoice();
  }, [token]);

  async function loadInvoice() {
    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/validate-invoice-token`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        }
      );
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message || 'Failed to validate invoice');
      setData(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load invoice');
    } finally {
      setLoading(false);
    }
  }

  async function handlePay() {
    if (!data?.invoice?.id) return;
    setPaying(true);
    setError(null);

    // Customer checkout — use public anon key (no auth needed for the payment page itself)
    // The Edge Function validates the token, loads the invoice & connected account, and creates the Stripe Checkout Session
    try {
      const res = await fetch(
        `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/validate-invoice-token`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, action: 'checkout' }),
        }
      );
      const json = await res.json();
      if (json.code !== 'OK') throw new Error(json.message || 'Payment setup failed');

      // Redirect to Stripe Checkout
      if (json.data?.url) {
        window.location.href = json.data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
      setPaying(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm text-foreground-500">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (error || !data || !data.valid) {
    return (
      <div className="min-h-screen bg-background-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-background-50 border border-background-200 rounded-lg p-8 text-center">
          <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-red-50 text-red-500 mx-auto mb-4">
            <i className="ri-error-warning-line text-3xl" aria-hidden="true"></i>
          </div>
          <h1 className="text-xl font-bold text-foreground-950 font-heading mb-2">Invoice Unavailable</h1>
          <p className="text-sm text-foreground-500">
            {error || 'This invoice link is invalid, expired, or no longer available. Please contact the garage directly.'}
          </p>
        </div>
      </div>
    );
  }

  const { invoice, garage, customer, vehicle, lines, onlinePayable } = data;
  if (!invoice) return null;

  const isPaid = invoice.status === 'paid';
  const isVoided = invoice.status === 'voided';
  const isPartiallyPaid = invoice.status === 'partially_paid';
  const balanceDueMinor = invoice.balanceDueMinor ?? (invoice.grossTotalMinor - (invoice.amountPaidMinor ?? 0));

  return (
    <div className="min-h-screen bg-background-50">
      <div className="max-w-2xl mx-auto px-4 py-8 md:py-12">
        {/* Garage Header */}
        {garage && (
          <div className="text-center mb-8">
            <h2 className="text-lg font-bold text-foreground-950 font-heading">{garage.name}</h2>
            {garage.address && <p className="text-xs text-foreground-500 mt-1">{garage.address}</p>}
            {garage.phone && <p className="text-xs text-foreground-500">Phone: {garage.phone}</p>}
          </div>
        )}

        {/* Invoice Card */}
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-background-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs text-foreground-400 uppercase tracking-wide">Invoice</p>
                <h1 className="text-xl font-bold text-foreground-950 font-heading">{invoice.invoiceNumber}</h1>
              </div>
              <div>
                <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                  isPaid ? 'bg-accent-100 text-accent-700' :
                  isVoided ? 'bg-red-100 text-red-700' :
                  isPartiallyPaid ? 'bg-amber-100 text-amber-700' :
                  'bg-secondary-100 text-secondary-700'
                }`}>
                  {isPaid ? 'Paid' : isVoided ? 'Voided' : isPartiallyPaid ? 'Partially Paid' : 'Outstanding'}
                </span>
              </div>
            </div>

            {/* Customer & Vehicle */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-foreground-400 uppercase tracking-wide">Customer</p>
                <p className="font-medium text-foreground-900">{customer?.name || '—'}</p>
                {customer?.email && <p className="text-foreground-500 text-xs">{customer.email}</p>}
              </div>
              {vehicle && (
                <div>
                  <p className="text-xs text-foreground-400 uppercase tracking-wide">Vehicle</p>
                  <p className="font-medium text-foreground-900">{vehicle.registration || '—'}</p>
                  {vehicle.make && <p className="text-foreground-500 text-xs">{vehicle.make} {vehicle.model}</p>}
                </div>
              )}
            </div>

            {/* Dates */}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-foreground-500">
              {invoice.issueDate && (
                <span>Issued: {new Date(invoice.issueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              )}
              {invoice.dueDate && (
                <span>Due: {new Date(invoice.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              )}
            </div>
          </div>

          {/* Line Items */}
          <div className="p-6">
            {lines && lines.length > 0 ? (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-foreground-400 uppercase tracking-wide pb-2 border-b border-background-200">
                  <span>Description</span>
                  <span>Amount</span>
                </div>
                {lines.map((line, i) => (
                  <div key={i} className="flex justify-between py-2 text-sm">
                    <span className="text-foreground-700">
                      {line.description}
                      <span className="text-xs text-foreground-400 ml-1">
                        ({line.quantity} {line.unit} × {formatCurrency(line.unitPriceMinor)})
                      </span>
                    </span>
                    <span className="font-medium text-foreground-900">{formatCurrency(line.grossTotalMinor)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-foreground-500 text-center py-4">{invoice.description || 'No line items'}</p>
            )}

            {/* Totals */}
            <div className="mt-4 pt-4 border-t-2 border-background-200 space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-foreground-500">Net</span>
                <span className="text-foreground-700">{formatCurrency(invoice.netTotalMinor)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-foreground-500">VAT</span>
                <span className="text-foreground-700">{formatCurrency(invoice.vatTotalMinor)}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2">
                <span className="text-foreground-900">Total</span>
                <span className="text-foreground-950">{formatCurrency(invoice.grossTotalMinor)}</span>
              </div>
              {(invoice.amountPaidMinor ?? 0) > 0 && (
                <>
                  <div className="flex justify-between text-sm pt-2 border-t border-background-200">
                    <span className="text-foreground-500">Paid</span>
                    <span className="text-accent-600 font-medium">{formatCurrency(invoice.amountPaidMinor ?? 0)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground-500">Balance Due</span>
                    <span className={`font-bold ${balanceDueMinor > 0 ? 'text-red-600' : 'text-accent-600'}`}>
                      {formatCurrency(balanceDueMinor)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Payment Actions */}
          <div className="p-6 border-t border-background-200 bg-background-100">
            {isPaid ? (
              <div className="flex items-center gap-3 justify-center text-accent-600">
                <i className="ri-check-double-line text-2xl" aria-hidden="true"></i>
                <span className="font-semibold">This invoice has been paid — thank you.</span>
              </div>
            ) : isVoided ? (
              <div className="text-center text-red-600 font-semibold">This invoice has been voided.</div>
            ) : (
              <div>
                {onlinePayable ? (
                  <div className="space-y-3">
                    <p className="text-sm text-foreground-600 text-center">
                      Pay securely online with card. Your payment goes directly to {garage?.name || 'the garage'}.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center gap-3 justify-center">
                      <Button
                        variant="primary"
                        className="w-full sm:w-auto"
                        onClick={handlePay}
                        loading={paying}
                      >
                        <i className="ri-bank-card-line mr-1.5" aria-hidden="true"></i>
                        Pay {formatCurrency(balanceDueMinor)}
                      </Button>
                    </div>
                    <p className="text-xs text-foreground-400 text-center">
                      Powered by Stripe. GarageFlow does not charge any transaction fee.
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-sm text-foreground-500">
                      Online payments are not currently available for this invoice.
                    </p>
                    <p className="text-xs text-foreground-400 mt-1">
                      Please contact {garage?.name || 'the garage'} to arrange payment.
                    </p>
                  </div>
                )}
              </div>
            )}
            <p className="text-xs text-foreground-400 text-center mt-3">
              Questions? Contact {garage?.name || 'the garage'} at {garage?.phone || 'their phone number'}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}