import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listReceivablePOs, receiveDelivery, listDiscrepancies, updateDiscrepancy } from '@/lib/dataClientInventory';
import { getPurchaseOrder } from '@/lib/dataClientInventory';
import type { PurchaseOrder, PurchaseOrderLine } from '@/types';
import type { DeliveryDiscrepancy } from '@/types/inventory';
import { DISCREPANCY_TYPE_LABELS, DISCREPANCY_STATUS_LABELS } from '@/types/inventory';

export default function DeliveriesPage() {
  const { user } = useAuth();
  const [receivablePOs, setReceivablePOs] = useState<PurchaseOrder[]>([]);
  const [discrepancies, setDiscrepancies] = useState<DeliveryDiscrepancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'receive' | 'discrepancies'>('receive');
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [receiveLines, setReceiveLines] = useState<any[]>([]);
  const [deliveryRef, setDeliveryRef] = useState('');
  const [receiving, setReceiving] = useState(false);

  useEffect(() => {
    if (!user?.garageId) return;
    loadData();
  }, [user?.garageId]);

  async function loadData() {
    setLoading(true);
    const [pos, discs] = await Promise.all([listReceivablePOs(user!.garageId!), listDiscrepancies(user!.garageId!)]);
    setReceivablePOs(pos);
    setDiscrepancies(discs);
    setLoading(false);
  }

  async function openReceivePO(po: PurchaseOrder) {
    const fullPO = await getPurchaseOrder(user!.garageId!, po.id);
    setSelectedPO(fullPO);
    setReceiveLines((fullPO?.lines || []).map(l => ({
      lineId: l.id, quantityReceivedMilli: Math.max(0, (l.quantityOrderedMilli || 0) - (l.quantityReceivedMilli || 0)),
      unitCostMinor: l.unitCostMinor, condition: 'accepted', discrepancyReason: '',
    })));
  }

  async function handleReceive() {
    const lines = receiveLines.filter(l => l.quantityReceivedMilli > 0);
    if (lines.length === 0 || !selectedPO) return;
    setReceiving(true);
    try {
      await receiveDelivery(user!.garageId!, { poId: selectedPO.id, lines, deliveryReference: deliveryRef, deliveryLocationId: selectedPO.deliveryLocationId });
      setSelectedPO(null); setReceiveLines([]); setDeliveryRef('');
      loadData();
    } catch (e) { /* */ }
    setReceiving(false);
  }

  async function handleResolveDisc(discId: string, status: string) {
    await updateDiscrepancy(user!.garageId!, { discrepancyId: discId, status });
    loadData();
  }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Goods Receiving</h1>
          <p className="text-sm text-foreground-500 mt-1">{receivablePOs.length} orders awaiting delivery</p>
        </div>
        <Link to="/dashboard/parts" className="text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap">Dashboard</Link>
      </div>

      <div className="flex gap-1 bg-background-100 rounded-lg p-1 w-fit">
        <button onClick={() => setActiveTab('receive')} className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap ${activeTab === 'receive' ? 'bg-background-50 text-foreground-950' : 'text-foreground-500'}`}>
          <i className="ri-inbox-line mr-2"></i>Receive ({receivablePOs.length})
        </button>
        <button onClick={() => setActiveTab('discrepancies')} className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap ${activeTab === 'discrepancies' ? 'bg-background-50 text-foreground-950' : 'text-foreground-500'}`}>
          <i className="ri-error-warning-line mr-2"></i>Discrepancies ({discrepancies.filter(d => d.status === 'open' || d.status === 'under_review').length})
        </button>
      </div>

      {activeTab === 'receive' && (
        <div className="space-y-4">
          {selectedPO ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-foreground-950">{selectedPO.poNumber} — {selectedPO.supplierName}</h3>
                <button onClick={() => setSelectedPO(null)} className="text-sm text-primary-600 whitespace-nowrap">Back to list</button>
              </div>
              <div className="mb-4"><label className="text-xs font-medium text-foreground-600">Delivery Reference</label><input type="text" value={deliveryRef} onChange={e => setDeliveryRef(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" placeholder="Supplier delivery note number..." /></div>
              <div className="space-y-3">
                {(selectedPO.lines || []).map((line, i) => {
                  const remaining = (line.quantityOrderedMilli || 0) - (line.quantityReceivedMilli || 0);
                  if (remaining <= 0) return null;
                  return (
                    <div key={line.id} className="flex items-center gap-3 p-3 border border-background-200 rounded-md">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground-900 truncate">{line.description}</p>
                        <p className="text-xs text-foreground-500">Ordered: {(line.quantityOrderedMilli / 1000).toFixed(0)} | Already received: {(line.quantityReceivedMilli / 1000).toFixed(0)} | Unit: £{(line.unitCostMinor / 100).toFixed(2)}</p>
                      </div>
                      <input type="number" min="0" max={remaining / 1000} step="0.001" value={(receiveLines[i]?.quantityReceivedMilli || 0) / 1000} onChange={e => {
                        const u = [...receiveLines]; u[i] = { ...u[i], quantityReceivedMilli: Math.round(parseFloat(e.target.value || '0') * 1000) }; setReceiveLines(u);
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
                <button onClick={() => setSelectedPO(null)} className="px-4 py-2.5 border border-background-200 rounded-md text-sm whitespace-nowrap">Cancel</button>
                <button onClick={handleReceive} disabled={receiving || !receiveLines.some(l => l.quantityReceivedMilli > 0)} className="px-4 py-2.5 bg-primary-500 text-background-50 rounded-md text-sm font-medium disabled:opacity-50 whitespace-nowrap">
                  {receiving ? 'Receiving...' : 'Confirm Receipt'}
                </button>
              </div>
            </div>
          ) : receivablePOs.length === 0 ? (
            <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
              <i className="ri-check-double-line text-4xl text-green-500 mb-3 block"></i>
              <p className="text-sm text-foreground-500">All orders received or no outstanding deliveries</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {receivablePOs.map(po => (
                <button key={po.id} onClick={() => openReceivePO(po)} className="bg-background-50 border border-background-200 rounded-lg p-5 text-left hover:border-primary-200 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-foreground-900">{po.poNumber}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-accent-100 text-accent-700">{po.status === 'part_received' ? 'Partial' : 'Awaiting'}</span>
                  </div>
                  <p className="text-sm font-medium text-foreground-700">{po.supplierName || po.supplier?.name}</p>
                  <div className="flex justify-between mt-2 text-xs text-foreground-500">
                    <span>£{(po.grossTotalMinor / 100).toFixed(2)}</span>
                    <span>{po.expectedAt ? `Expected ${new Date(po.expectedAt).toLocaleDateString()}` : 'No expected date'}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'discrepancies' && (
        <div className="bg-background-50 border border-background-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-50 border-b border-background-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">Type</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Part</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground-600 hidden md:table-cell">Date</th>
                <th className="text-right px-4 py-3 font-semibold text-foreground-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-100">
              {discrepancies.map(d => (
                <tr key={d.id} className="hover:bg-background-50">
                  <td className="px-4 py-3 text-sm font-medium text-foreground-900">{DISCREPANCY_TYPE_LABELS[d.discrepancyType]}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-sm">{d.partName || d.partSku || '—'}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${d.status === 'resolved' ? 'bg-green-100 text-green-700' : d.status === 'written_off' ? 'bg-secondary-100 text-secondary-700' : 'bg-accent-100 text-accent-700'}`}>{DISCREPANCY_STATUS_LABELS[d.status]}</span></td>
                  <td className="px-4 py-3 hidden md:table-cell text-xs text-foreground-500">{new Date(d.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    {d.status === 'open' && <button onClick={() => handleResolveDisc(d.id, 'under_review')} className="text-xs px-2 py-1 bg-accent-500 text-background-50 rounded whitespace-nowrap mr-1">Review</button>}
                    {d.status === 'under_review' && <button onClick={() => handleResolveDisc(d.id, 'resolved')} className="text-xs px-2 py-1 bg-green-500 text-background-50 rounded whitespace-nowrap">Resolve</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {discrepancies.length === 0 && <p className="text-sm text-foreground-400 py-8 text-center">No discrepancies</p>}
        </div>
      )}
    </div>
  );
}