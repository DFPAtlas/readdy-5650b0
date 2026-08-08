import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getPurchaseOrder, approvePurchaseOrder, markPOOrdered, cancelPurchaseOrder, listStockLocations } from '@/lib/dataClient';
import type { PurchaseOrder, StockLocation } from '@/types';
import { PO_STATUS_LABELS } from '@/types';

export default function PurchaseOrderDetail() {
  const { purchaseOrderId } = useParams<{ purchaseOrderId: string }>();
  const { user } = useAuth();
  const [po, setPo] = useState<PurchaseOrder | null>(null);
  const [locations, setLocations] = useState<StockLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.garageId || !purchaseOrderId) return;
    (async () => {
      try {
        const [p, l] = await Promise.all([getPurchaseOrder(user.garageId!, purchaseOrderId), listStockLocations(user.garageId!)]);
        setPo(p); setLocations(l);
      } catch (e) { /* */ }
      setLoading(false);
    })();
  }, [user?.garageId, purchaseOrderId]);

  async function handleAction(action: string) {
    if (!po || !user?.garageId) return;
    setError('');
    try {
      if (action === 'approve') await approvePurchaseOrder(po.id);
      else if (action === 'ordered') await markPOOrdered(po.id);
      const p = await getPurchaseOrder(user.garageId, po.id);
      setPo(p);
    } catch (e: any) { setError(e.message); }
  }

  async function handleCancel() {
    if (!po || !cancelReason) return;
    try { await cancelPurchaseOrder(po.id, cancelReason); setCancelModal(false); setCancelReason(''); const p = await getPurchaseOrder(user!.garageId!, po.id); setPo(p); } catch (e: any) { setError(e.message); }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;
  if (!po) return <div className="text-center py-12"><p className="text-foreground-500">PO not found</p><Link to="/dashboard/parts/purchase-orders" className="text-primary-600 text-sm mt-2 inline-block">Back to Purchase Orders</Link></div>;

  const statusColors: Record<string, string> = { draft: 'bg-secondary-100 text-secondary-700', pending_approval: 'bg-accent-100 text-accent-700', approved: 'bg-primary-100 text-primary-700', ordered: 'bg-accent-100 text-accent-700', part_received: 'bg-accent-100 text-accent-700', received: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard/parts/purchase-orders" className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-background-100"><i className="ri-arrow-left-line text-foreground-600"></i></Link>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold font-mono text-foreground-950">{po.poNumber}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[po.status]}`}>{PO_STATUS_LABELS[po.status]}</span>
          </div>
          <p className="text-sm text-foreground-500">{po.supplierName}</p>
        </div>
      </div>

      {error && <div className="p-3 rounded-md bg-red-50 text-red-600 text-sm">{error}</div>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-background-50 border border-background-200 rounded-lg p-4"><span className="text-xs text-foreground-500">Net Total</span><p className="text-lg font-bold">£{(po.netTotalMinor / 100).toFixed(2)}</p></div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4"><span className="text-xs text-foreground-500">VAT</span><p className="text-lg font-bold">£{(po.vatTotalMinor / 100).toFixed(2)}</p></div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4"><span className="text-xs text-foreground-500">Gross Total</span><p className="text-lg font-bold">£{(po.grossTotalMinor / 100).toFixed(2)}</p></div>
        <div className="bg-background-50 border border-background-200 rounded-lg p-4"><span className="text-xs text-foreground-500">Expected</span><p className="text-lg font-bold">{po.expectedAt ? new Date(po.expectedAt).toLocaleDateString() : '-'}</p></div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {po.status === 'pending_approval' && <button onClick={() => handleAction('approve')} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">Approve</button>}
        {po.status === 'approved' && <button onClick={() => handleAction('ordered')} className="px-4 py-2 bg-accent-500 text-background-50 rounded-md text-sm font-medium hover:bg-accent-600 whitespace-nowrap">Mark Ordered</button>}
        {['draft','pending_approval','approved'].includes(po.status) && <button onClick={() => setCancelModal(true)} className="px-4 py-2 border border-red-200 text-red-600 rounded-md text-sm font-medium hover:bg-red-50 whitespace-nowrap">Cancel PO</button>}
        {['ordered','part_received'].includes(po.status) && <Link to="/dashboard/parts/deliveries" className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">Receive Delivery</Link>}
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-foreground-700 mb-4">Line Items ({po.lines?.length || 0})</h3>
        {po.lines && po.lines.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-background-200"><tr><th className="text-left px-3 py-2 text-foreground-600">Description</th><th className="text-left px-3 py-2 text-foreground-600 hidden md:table-cell">Part</th><th className="text-right px-3 py-2 text-foreground-600">Ordered</th><th className="text-right px-3 py-2 text-foreground-600">Received</th><th className="text-right px-3 py-2 text-foreground-600">Unit Cost</th><th className="text-right px-3 py-2 text-foreground-600">Line Total</th></tr></thead>
              <tbody className="divide-y divide-background-100">
                {po.lines.map(l => (
                  <tr key={l.id} className="hover:bg-background-50">
                    <td className="px-3 py-2.5">
                      <span className="text-foreground-900">{l.description}</span>
                      {l.jobNumber && <p className="text-xs text-foreground-400">Job: {l.jobNumber}</p>}
                    </td>
                    <td className="px-3 py-2.5 hidden md:table-cell text-xs text-foreground-500">{l.partName || '-'}</td>
                    <td className="px-3 py-2.5 text-right">{(l.quantityOrderedMilli / 1000).toFixed(1)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <span className={l.quantityReceivedMilli === l.quantityOrderedMilli ? 'text-green-600' : l.quantityReceivedMilli > 0 ? 'text-accent-600' : 'text-foreground-400'}>{(l.quantityReceivedMilli / 1000).toFixed(1)}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right">£{(l.unitCostMinor / 100).toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-right font-medium">£{(l.grossTotalMinor / 100).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-foreground-400 py-4 text-center">No line items</p>}
      </div>

      {cancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setCancelModal(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-2">Cancel {po.poNumber}</h3>
            <textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" rows={3} placeholder="Cancellation reason..." />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setCancelModal(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm whitespace-nowrap">Back</button>
              <button onClick={handleCancel} disabled={!cancelReason} className="px-4 py-2.5 bg-red-500 text-background-50 rounded-md text-sm font-medium disabled:opacity-50 whitespace-nowrap">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}