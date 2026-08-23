import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getPurchaseOrder, approvePurchaseOrder, rejectPurchaseOrder, markPOOrdered, cancelPurchaseOrder, closePurchaseOrder, receiveDelivery } from '@/lib/dataClientInventory';
import type { PurchaseOrder } from '@/types';
import { PO_STATUS_LABELS } from '@/types';

export default function PurchaseOrderDetail() {
  const { user } = useAuth();
  const { purchaseOrderId } = useParams<{ purchaseOrderId: string }>();
  const [po, setPo] = useState<PurchaseOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [receiveModal, setReceiveModal] = useState(false);
  const [receiveLines, setReceiveLines] = useState<any[]>([]);
  const [deliveryRef, setDeliveryRef] = useState('');

  useEffect(() => {
    if (!user?.garageId || !purchaseOrderId) return;
    loadPO();
  }, [user?.garageId, purchaseOrderId]);

  async function loadPO() {
    setLoading(true);
    const p = await getPurchaseOrder(user!.garageId!, purchaseOrderId!);
    setPo(p);
    setLoading(false);
  }

  async function handleApprove() {
    await approvePurchaseOrder(user!.garageId!, purchaseOrderId!);
    loadPO();
  }
  async function handleReject() {
    if (!rejectReason) return;
    await rejectPurchaseOrder(user!.garageId!, purchaseOrderId!, rejectReason);
    setRejectModal(false); setRejectReason('');
    loadPO();
  }
  async function handleMarkOrdered() {
    await markPOOrdered(user!.garageId!, purchaseOrderId!);
    loadPO();
  }
  async function handleCancel() {
    if (!cancelReason) return;
    await cancelPurchaseOrder(user!.garageId!, purchaseOrderId!, cancelReason);
    setCancelModal(false); setCancelReason('');
    loadPO();
  }
  async function handleClose() {
    await closePurchaseOrder(user!.garageId!, purchaseOrderId!);
    loadPO();
  }
  async function handleReceive() {
    const lines = receiveLines.filter(l => l.quantityReceivedMilli > 0);
    if (lines.length === 0) return;
    await receiveDelivery(user!.garageId!, { poId: purchaseOrderId, lines, deliveryReference: deliveryRef, deliveryLocationId: po?.deliveryLocationId });
    setReceiveModal(false); setReceiveLines([]); setDeliveryRef('');
    loadPO();
  }

  function openReceiveModal() {
    setReceiveLines((po?.lines || []).map(l => ({
      lineId: l.id, quantityReceivedMilli: Math.max(0, (l.quantityOrderedMilli || 0) - (l.quantityReceivedMilli || 0)),
      unitCostMinor: l.unitCostMinor, condition: 'accepted', discrepancyReason: '',
    })));
    setReceiveModal(true);
  }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;
  if (!po) return <div className="text-center py-12"><p className="text-foreground-500">Purchase order not found</p><Link to="/dashboard/parts/purchase-orders" className="text-primary-600 text-sm">Back</Link></div>;

  const statusColors: Record<string, string> = { draft: 'bg-secondary-100 text-secondary-700', pending_approval: 'bg-accent-100 text-accent-700', approved: 'bg-primary-100 text-primary-700', ordered: 'bg-accent-100 text-accent-700', part_received: 'bg-accent-100 text-accent-700', received: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/dashboard/parts/purchase-orders" className="text-sm text-primary-600 hover:text-primary-700"><i className="ri-arrow-left-line"></i> POs</Link>
          <span className="text-foreground-300">/</span>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">{po.poNumber}</h1>
          <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[po.status] || 'bg-secondary-100'}`}>{PO_STATUS_LABELS[po.status]}</span>
        </div>
        <div className="flex gap-2">
          {po.status === 'pending_approval' && <><button onClick={handleApprove} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium whitespace-nowrap">Approve</button><button onClick={() => setRejectModal(true)} className="px-4 py-2 border border-red-200 text-red-600 rounded-md text-sm whitespace-nowrap">Reject</button></>}
          {po.status === 'approved' && <button onClick={handleMarkOrdered} className="px-4 py-2 bg-accent-500 text-background-50 rounded-md text-sm font-medium whitespace-nowrap">Mark as Ordered</button>}
          {['ordered','part_received'].includes(po.status) && <button onClick={openReceiveModal} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium whitespace-nowrap">Receive Delivery</button>}
          {po.status === 'part_received' && <button onClick={handleClose} className="px-4 py-2 border border-background-200 rounded-md text-sm whitespace-nowrap">Close</button>}
          {['draft','pending_approval','approved'].includes(po.status) && <button onClick={() => setCancelModal(true)} className="px-4 py-2 border border-red-200 text-red-600 rounded-md text-sm whitespace-nowrap">Cancel PO</button>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-background-50 border-b border-background-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-600">Item</th>
                    <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Part</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-600">Ordered</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Received</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-600">Unit Cost</th>
                    <th className="text-right px-4 py-3 font-semibold text-foreground-600">Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background-100">
                  {(po.lines || []).map(line => (
                    <tr key={line.id} className="hover:bg-background-50">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-foreground-900">{line.description}</p>
                        {line.supplierPartNumber && <p className="text-xs text-foreground-400">{line.supplierPartNumber}</p>}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-sm text-foreground-600">{line.partName || line.partSku || '—'}</td>
                      <td className="px-4 py-3 text-right font-medium">{line.quantityOrderedMilli > 0 ? (line.quantityOrderedMilli / 1000).toFixed(line.quantityOrderedMilli % 1000 === 0 ? 0 : 1) : '—'}</td>
                      <td className="px-4 py-3 text-right hidden md:table-cell">
                        <span className={line.quantityReceivedMilli > 0 && line.quantityReceivedMilli < line.quantityOrderedMilli ? 'text-accent-600' : ''}>
                          {line.quantityReceivedMilli > 0 ? (line.quantityReceivedMilli / 1000).toFixed(0) : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">£{(line.unitCostMinor / 100).toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-medium text-foreground-900">£{(line.netTotalMinor / 100).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex justify-end gap-4 text-sm bg-background-50 border border-background-200 rounded-lg p-4">
            <div className="text-right"><p className="text-foreground-500">Net Total</p><p className="font-bold text-foreground-950">£{(po.netTotalMinor / 100).toFixed(2)}</p></div>
            <div className="text-right"><p className="text-foreground-500">VAT</p><p className="font-bold text-foreground-950">£{(po.vatTotalMinor / 100).toFixed(2)}</p></div>
            <div className="text-right"><p className="text-foreground-500">Gross Total</p><p className="font-bold text-lg text-primary-600">£{(po.grossTotalMinor / 100).toFixed(2)}</p></div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-background-50 border border-background-200 rounded-lg p-5">
            <h3 className="text-sm font-semibold text-foreground-700 mb-3">Details</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-foreground-500">Supplier</dt><dd className="text-foreground-900 font-medium">{po.supplierName || po.supplier?.name || '—'}</dd></div>
              {po.supplierReference && <div className="flex justify-between"><dt className="text-foreground-500">Supplier Ref</dt><dd className="text-foreground-900">{po.supplierReference}</dd></div>}
              {po.expectedAt && <div className="flex justify-between"><dt className="text-foreground-500">Expected</dt><dd className="text-foreground-900">{new Date(po.expectedAt).toLocaleDateString()}</dd></div>}
              <div className="flex justify-between"><dt className="text-foreground-500">Created</dt><dd className="text-foreground-900">{new Date(po.createdAt).toLocaleDateString()}</dd></div>
              {po.orderedAt && <div className="flex justify-between"><dt className="text-foreground-500">Ordered</dt><dd className="text-foreground-900">{new Date(po.orderedAt).toLocaleDateString()}</dd></div>}
              {po.receivedAt && <div className="flex justify-between"><dt className="text-foreground-500">Received</dt><dd className="text-foreground-900">{new Date(po.receivedAt).toLocaleDateString()}</dd></div>}
            </dl>
          </div>
          {po.internalNotes && (
            <div className="bg-background-50 border border-background-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-foreground-700 mb-2">Internal Notes</h3>
              <p className="text-sm text-foreground-600">{po.internalNotes}</p>
            </div>
          )}
          {po.rejectionReason && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-red-700 mb-2">Rejection Reason</h3>
              <p className="text-sm text-red-600">{po.rejectionReason}</p>
            </div>
          )}
        </div>
      </div>

      {cancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setCancelModal(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-2">Cancel {po.poNumber}</h3>
            <textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" rows={3} placeholder="Reason..." />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setCancelModal(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm whitespace-nowrap">Back</button>
              <button onClick={handleCancel} disabled={!cancelReason} className="px-4 py-2.5 bg-red-500 text-background-50 rounded-md text-sm font-medium disabled:opacity-50 whitespace-nowrap">Confirm</button>
            </div>
          </div>
        </div>
      )}

      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setRejectModal(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-2">Reject {po.poNumber}</h3>
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" rows={3} placeholder="Rejection reason..." />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setRejectModal(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm whitespace-nowrap">Back</button>
              <button onClick={handleReject} disabled={!rejectReason} className="px-4 py-2.5 bg-red-500 text-background-50 rounded-md text-sm font-medium disabled:opacity-50 whitespace-nowrap">Reject PO</button>
            </div>
          </div>
        </div>
      )}

      {receiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setReceiveModal(false)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-lg max-h-[85vh] overflow-y-auto p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-4">Receive Delivery — {po.poNumber}</h3>
            <div className="mb-3"><label className="text-xs font-medium text-foreground-600">Delivery Reference</label><input type="text" value={deliveryRef} onChange={e => setDeliveryRef(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" placeholder="Supplier delivery note ref..." /></div>
            <div className="space-y-3">
              {(po.lines || []).map((line, i) => {
                const remaining = (line.quantityOrderedMilli || 0) - (line.quantityReceivedMilli || 0);
                return (
                  <div key={line.id} className="flex items-center gap-3 p-3 border border-background-200 rounded-md">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground-900 truncate">{line.description}</p>
                      <p className="text-xs text-foreground-500">Remaining: {(remaining / 1000).toFixed(remaining % 1000 === 0 ? 0 : 1)} of {(line.quantityOrderedMilli / 1000).toFixed(0)}</p>
                    </div>
                    <input type="number" min="0" max={remaining / 1000} step="0.001" value={(receiveLines[i]?.quantityReceivedMilli || 0) / 1000} onChange={e => {
                      const updated = [...receiveLines];
                      updated[i] = { ...updated[i], quantityReceivedMilli: Math.round(parseFloat(e.target.value || '0') * 1000) };
                      setReceiveLines(updated);
                    }} className="w-20 px-2 py-1.5 border border-background-200 rounded-md text-sm text-right" />
                    <select value={receiveLines[i]?.condition || 'accepted'} onChange={e => {
                      const u = [...receiveLines]; u[i] = { ...u[i], condition: e.target.value }; setReceiveLines(u);
                    }} className="text-xs px-2 py-1.5 border border-background-200 rounded-md">
                      <option value="accepted">Accept</option><option value="damaged">Damaged</option><option value="incorrect">Incorrect</option>
                    </select>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setReceiveModal(false)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm whitespace-nowrap">Cancel</button>
              <button onClick={handleReceive} className="px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium whitespace-nowrap">Confirm Receipt</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}