import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listPurchaseOrders, approvePurchaseOrder, markPOOrdered, cancelPurchaseOrder, listSuppliers } from '@/lib/dataClient';
import type { PurchaseOrder, Supplier } from '@/types';
import { PO_STATUS_LABELS } from '@/types';

export default function PurchaseOrdersList() {
  const { user } = useAuth();
  const [pos, setPos] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [cancelModal, setCancelModal] = useState<{ poId: string; poNumber: string } | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    if (!user?.garageId) return;
    (async () => {
      try {
        const [p, s] = await Promise.all([listPurchaseOrders(user.garageId!), listSuppliers(user.garageId!)]);
        setPos(p); setSuppliers(s);
      } catch (e) { /* */ }
      setLoading(false);
    })();
  }, [user?.garageId]);

  async function handleApprove(poId: string) {
    try { await approvePurchaseOrder(poId); const p = await listPurchaseOrders(user!.garageId!); setPos(p); } catch (e) { /* */ }
  }
  async function handleMarkOrdered(poId: string) {
    try { await markPOOrdered(poId); const p = await listPurchaseOrders(user!.garageId!); setPos(p); } catch (e) { /* */ }
  }
  async function handleCancel() {
    if (!cancelModal || !cancelReason) return;
    try { await cancelPurchaseOrder(cancelModal.poId, cancelReason); setCancelModal(null); setCancelReason(''); const p = await listPurchaseOrders(user!.garageId!); setPos(p); } catch (e) { /* */ }
  }

  const filtered = pos.filter(po => statusFilter ? po.status === statusFilter : true);

  const statusColors: Record<string, string> = { draft: 'bg-secondary-100 text-secondary-700', pending_approval: 'bg-accent-100 text-accent-700', approved: 'bg-primary-100 text-primary-700', ordered: 'bg-accent-100 text-accent-700', part_received: 'bg-accent-100 text-accent-700', received: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Purchase Orders</h1>
          <p className="text-sm text-foreground-500 mt-1">{pos.length} orders</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/parts" className="text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap">Dashboard</Link>
          <Link to="/dashboard/parts/deliveries" className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">
            <i className="ri-inbox-line"></i> Receive Delivery
          </Link>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setStatusFilter('')} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${!statusFilter ? 'bg-primary-500 text-background-50' : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'}`}>All</button>
        {['draft','pending_approval','approved','ordered','part_received','received','cancelled'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${statusFilter === s ? 'bg-primary-500 text-background-50' : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'}`}>{PO_STATUS_LABELS[s as keyof typeof PO_STATUS_LABELS]}</button>
        ))}
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-background-50 border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">PO Number</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Supplier</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Total</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Date</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-100">
              {filtered.map(po => (
                <tr key={po.id} className="hover:bg-background-50 transition-colors">
                  <td className="px-4 py-3"><Link to={`/dashboard/parts/purchase-orders/${po.id}`} className="font-mono text-xs font-medium text-foreground-900 hover:text-primary-600">{po.poNumber}</Link></td>
                  <td className="px-4 py-3 hidden md:table-cell text-foreground-600">{po.supplierName}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[po.status] || 'bg-secondary-100 text-secondary-700'}`}>{PO_STATUS_LABELS[po.status]}</span></td>
                  <td className="px-4 py-3 text-right hidden md:table-cell font-medium">£{(po.grossTotalMinor / 100).toFixed(2)}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-foreground-500 text-xs">{new Date(po.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {po.status === 'pending_approval' && <button onClick={() => handleApprove(po.id)} className="text-xs px-2 py-1 bg-primary-500 text-background-50 rounded whitespace-nowrap">Approve</button>}
                      {po.status === 'approved' && <button onClick={() => handleMarkOrdered(po.id)} className="text-xs px-2 py-1 bg-accent-500 text-background-50 rounded whitespace-nowrap">Ordered</button>}
                      {['draft','pending_approval','approved'].includes(po.status) && <button onClick={() => setCancelModal({ poId: po.id, poNumber: po.poNumber })} className="text-xs px-2 py-1 border border-red-200 text-red-600 rounded hover:bg-red-50 whitespace-nowrap">Cancel</button>}
                      <Link to={`/dashboard/parts/purchase-orders/${po.id}`} className="text-xs text-primary-600 hover:text-primary-700 whitespace-nowrap">View</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-sm text-foreground-400 py-8 text-center">No purchase orders found</p>}
      </div>

      {cancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setCancelModal(null)}></div>
          <div className="relative bg-background-50 rounded-lg w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-foreground-950 mb-2">Cancel {cancelModal.poNumber}</h3>
            <p className="text-sm text-foreground-500 mb-4">Please provide a reason for cancellation.</p>
            <textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" rows={3} placeholder="Cancellation reason..." />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setCancelModal(null)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm whitespace-nowrap">Back</button>
              <button onClick={handleCancel} disabled={!cancelReason} className="px-4 py-2.5 bg-red-500 text-background-50 rounded-md text-sm font-medium disabled:opacity-50 whitespace-nowrap">Confirm Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}