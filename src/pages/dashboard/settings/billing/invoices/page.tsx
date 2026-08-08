import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import { getPlatformBillingInvoices } from '@/lib/dataClient';
import type { PlatformBillingInvoice } from '@/types';

export default function BillingInvoicesPage() {
  const [invoices, setInvoices] = useState<PlatformBillingInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadInvoices();
  }, []);

  async function loadInvoices() {
    setLoading(true);
    setError(null);
    try {
      const data = await getPlatformBillingInvoices();
      setInvoices(data || []);
    } catch (e: any) {
      setError(e.message || 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/dashboard/settings/billing" className="text-sm text-foreground-500 hover:text-foreground-700 inline-flex items-center gap-1 mb-2 cursor-pointer">
          <i className="ri-arrow-left-line"></i> Back to Billing
        </Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Billing Invoices</h1>
        <p className="text-sm text-foreground-600 mt-1">Your GarageFlow subscription invoices</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{error}</p>
          <button onClick={loadInvoices} className="mt-2 text-xs text-red-600 underline">Retry</button>
        </div>
      )}

      {invoices.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-8 text-center">
          <i className="ri-file-list-3-line text-4xl text-foreground-300 mb-3 block"></i>
          <p className="text-sm text-foreground-500">No billing invoices found</p>
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-background-100 border-b border-background-200">
                  <th className="text-left py-3 px-4 text-foreground-500 font-medium">Invoice</th>
                  <th className="text-left py-3 px-4 text-foreground-500 font-medium">Date</th>
                  <th className="text-left py-3 px-4 text-foreground-500 font-medium">Period</th>
                  <th className="text-left py-3 px-4 text-foreground-500 font-medium">Amount</th>
                  <th className="text-left py-3 px-4 text-foreground-500 font-medium">Status</th>
                  <th className="text-right py-3 px-4 text-foreground-500 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-background-100 last:border-0">
                    <td className="py-3 px-4 text-foreground-800 font-medium">{inv.invoiceNumber || inv.stripeInvoiceId.slice(-8)}</td>
                    <td className="py-3 px-4 text-foreground-600">{inv.createdAt ? new Date(inv.createdAt).toLocaleDateString('en-GB') : '—'}</td>
                    <td className="py-3 px-4 text-foreground-600">
                      {inv.periodStart ? `${new Date(inv.periodStart).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} — ${new Date(inv.periodEnd || inv.periodStart).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-foreground-800">£{(inv.totalMinor / 100).toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${inv.status === 'paid' ? 'bg-green-100 text-green-700' : inv.status === 'open' ? 'bg-amber-100 text-amber-700' : 'bg-background-200 text-foreground-600'}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {inv.hostedInvoiceUrl && (
                        <a href={inv.hostedInvoiceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">View</a>
                      )}
                      {inv.invoicePdfUrl && (
                        <a href={inv.invoicePdfUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:text-primary-700 font-medium ml-3 whitespace-nowrap">PDF</a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}