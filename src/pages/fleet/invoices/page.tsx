import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listFleetPortalInvoices } from '@/lib/dataClient';
import { PageLoading } from '@/components/feature/LoadingState';
import EmptyState from '@/components/feature/EmptyState';
import { INVOICE_STATUS_LABELS } from '@/types';
import { formatFleetMinorCurrency } from '@/types/fleet';

export default function FleetPortalInvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    try { setLoading(true); setError(''); setInvoices(await listFleetPortalInvoices()); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (loading) return <PageLoading />;
  if (error) return <div className="p-4 text-red-600">{error}</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 md:p-6">
      <div>
        <Link to="/fleet" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-block"><i className="ri-arrow-left-line mr-1" aria-hidden="true"></i>Dashboard</Link>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Fleet Invoices</h1>
        <p className="text-sm text-foreground-600">{invoices.length} invoice{invoices.length !== 1 ? 's' : ''}</p>
      </div>

      {!invoices.length ? (
        <EmptyState title="No invoices" message="No fleet invoices available" />
      ) : (
        <div className="overflow-x-auto bg-background-50 border border-background-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Invoice #</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Date</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Gross</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Paid</th>
                <th className="text-left px-4 py-3 font-medium text-foreground-600 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id} className="border-b border-background-100">
                  <td className="px-4 py-3 font-medium text-foreground-900 font-mono">{inv.invoice_number}</td>
                  <td className="px-4 py-3 text-foreground-700">{inv.issue_date ? new Date(inv.issue_date).toLocaleDateString('en-GB') : '—'}</td>
                  <td className="px-4 py-3 text-foreground-700">{formatFleetMinorCurrency(inv.gross_total_minor)}</td>
                  <td className="px-4 py-3 text-foreground-700">{formatFleetMinorCurrency(inv.amount_paid_minor)}</td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-background-100 text-foreground-600">{INVOICE_STATUS_LABELS[inv.status] || inv.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}