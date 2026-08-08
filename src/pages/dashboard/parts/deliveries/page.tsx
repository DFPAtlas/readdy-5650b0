import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listPurchaseOrders, receiveDelivery, listStockLocations } from '@/lib/dataClient';
import type { PurchaseOrder, StockLocation } from '@/types';
import { PO_STATUS_LABELS } from '@/types';

interface ReceiveLine { lineId: string; description: string; partName?: string; ordered: number; received: number; qtyRcvd: number; unitCost: number; binId: string; condition: string; }

export default function Deliveries() {
  const { user } = useAuth();
  const [pos, setPos] = useState<PurchaseOrder[]>([]);
  const [locations, setLocations] = useState<StockLocation[]>([]);
  const [selectedPo, setSelectedPo] = useState<PurchaseOrder | null>(null);
  const [lines, setLines] = useState<ReceiveLine[]>([]);
  const [deliveryRef, setDeliveryRef] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user?.garageId) return;
    (async () => {
      try {
        const [p, l] = await Promise.all([listPurchaseOrders(user.garageId!), listStockLocations(user.garageId!)]);
        setPos(p.filter(po => ['ordered','part_received'].includes(po.status))); setLocations(l);
      } catch (e) { /* */ }
      setLoading(false);
    })();
  }, [user?.garageId]);

  function selectPo(po: PurchaseOrder) {
    setSelectedPo(po);
    setError(''); setSuccess('');
    setLines(po.lines?.map(l => ({
      lineId: l.id, description: l.description, partName: l.partName,
      ordered: l.quantityOrderedMilli, received: l.quantityReceivedMilli,
      qtyRcvd: Math.max(0, l.quantityOrderedMilli - l.quantityReceivedMilli),
      unitCost: l.unitCostMinor, binId: '', condition: 'accepted',
    })) || []);
  }

  async function handleReceive() {
    if (!selectedPo) return;
    setSaving(true); setError(''); setSuccess('');
    try {
      const receiveLines = lines.filter(l => l.qtyRcvd > 0).map(l => ({ lineId: l.lineId, quantityReceivedMilli: l.qtyRcvd, unitCostMinor: l.unitCost, binId: l.binId, condition: l.condition }));
      if (receiveLines.length === 0) { setError('No quantities to receive'); setSaving(false); return; }
      await receiveDelivery(selectedPo.id, receiveLines, deliveryRef, selectedPo.deliveryLocationId || undefined);
      setSuccess('Delivery received successfully!');
      const p = await listPurchaseOrders(user!.garageId!);
      setPos(p.filter(po => ['ordered','part_received'].includes(po.status)));
      setSelectedPo(null); setLines([]); setDeliveryRef('');
    } catch (e: any) { setError(e.message); }
    setSaving(false);
  }

  if (loading) return <div className="flex items-center justify-center h-64"><i className="ri-loader-4-line animate-spin text-2xl text-foreground-400"></i></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Receive Delivery</h1>
          <p className="text-sm text-foreground-500 mt-1">{pos.length} POs awaiting delivery</p>
        </div>
        <Link to="/dashboard/parts/purchase-orders" className="text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap">Purchase Orders</Link>
      </div>

      {error && <div className="p-3 rounded-md bg-red-50 text-red-600 text-sm">{error}</div>}
      {success && <div className="p-3 rounded-md bg-green-50 text-green-700 text-sm">{success}</div>}

      {!selectedPo ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pos.map(po => <button key={po.id} onClick={() => selectPo(po)} className="bg-background-50 border border-background-200 rounded-lg p-5 text-left hover:border-primary-200 transition-colors">
            <div className="flex items-center justify-between"><span className="text-sm font-mono font-semibold text-foreground-900">{po.poNumber}</span><span className="text-xs px-2 py-0.5 rounded-full bg-accent-100 text-accent-700">{PO_STATUS_LABELS[po.status]}</span></div>
            <p className="text-sm text-foreground-600 mt-1">{po.supplierName}</p>
            <p className="text-xs text-foreground-500 mt-1">Total: £{(po.grossTotalMinor / 100).toFixed(2)}{po.lines ? ` · ${po.lines.length} lines` : ''}</p>
          </button>)}
          {pos.length === 0 && <p className="text-sm text-foreground-400 py-8 text-center col-span-2">No POs awaiting delivery</p>}
        </div>
      ) : (
        <div className="bg-background-50 border border-background-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground-700">Receiving: {selectedPo.poNumber}</h3>
            <button onClick={() => { setSelectedPo(null); setLines([]); }} className="text-xs text-primary-600 whitespace-nowrap">Change PO</button>
          </div>
          <div className="mb-4">
            <label className="text-xs font-medium text-foreground-600">Delivery Reference</label>
            <input type="text" value={deliveryRef} onChange={e => setDeliveryRef(e.target.value)} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm mt-1" placeholder="Supplier delivery note or invoice number..." />
          </div>
          <div className="space-y-3">
            {lines.map((l, i) => (
              <div key={l.lineId} className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 border border-background-200 rounded-md">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground-900 truncate">{l.description}</p>
                  <p className="text-xs text-foreground-500">Ordered: {(l.ordered / 1000).toFixed(1)} · Prev received: {(l.received / 1000).toFixed(1)} · Remaining: {((l.ordered - l.received) / 1000).toFixed(1)}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <input type="number" value={(l.qtyRcvd / 1000)} onChange={e => { const nl = [...lines]; nl[i].qtyRcvd = Math.round(parseFloat(e.target.value || '0') * 1000); setLines(nl); }} className="w-20 px-2 py-1.5 border border-background-200 rounded text-sm text-center" step="0.1" min="0" />
                  <input type="number" value={(l.unitCost / 100)} onChange={e => { const nl = [...lines]; nl[i].unitCost = Math.round(parseFloat(e.target.value || '0') * 100); setLines(nl); }} className="w-20 px-2 py-1.5 border border-background-200 rounded text-sm text-center" step="0.01" />
                  <select value={l.condition} onChange={e => { const nl = [...lines]; nl[i].condition = e.target.value; setLines(nl); }} className="px-2 py-1.5 border border-background-200 rounded text-xs">
                    <option value="accepted">Accepted</option><option value="damaged">Damaged</option><option value="incorrect">Incorrect</option><option value="back_ordered">Back Ordered</option>
                  </select>
                  <select value={l.binId} onChange={e => { const nl = [...lines]; nl[i].binId = e.target.value; setLines(nl); }} className="px-2 py-1.5 border border-background-200 rounded text-xs max-w-[120px]">
                    <option value="">Bin</option>
                    {locations.map(loc => loc.bins?.map(b => <option key={b.id} value={b.id}>{loc.name} / {b.code}</option>))}
                  </select>
                </div>
              </div>
            ))}
          </div>
          <button onClick={handleReceive} disabled={saving} className="mt-6 w-full px-4 py-3 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 disabled:opacity-50 whitespace-nowrap">
            {saving ? 'Processing...' : 'Confirm Delivery Receipt'}
          </button>
        </div>
      )}
    </div>
  );
}