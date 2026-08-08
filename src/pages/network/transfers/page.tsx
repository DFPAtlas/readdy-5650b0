import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/feature/ErrorState';
import { getOrganisations, listStockTransfers, createStockTransfer, requestStockTransfer, approveStockTransfer, rejectStockTransfer, cancelStockTransfer } from '@/lib/dataClient';
import type { StockTransfer } from '@/types/network';
import { TRANSFER_STATUS_LABELS, TRANSFER_STATUS_COLORS } from '@/types/network';

export default function NetworkTransfersPage() {
  const [orgId, setOrgId] = useState('');
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newTransfer, setNewTransfer] = useState({ sourceGarageId: '', destinationGarageId: '', notes: '', items: [] as Array<{ description: string; partNumber: string; quantity: number; unitCostMinor: number }> });

  useEffect(() => {
    async function load() {
      const orgs = await getOrganisations();
      if (orgs.length > 0) {
        setOrgId(orgs[0].id);
        const t = await listStockTransfers(orgs[0].id);
        setTransfers(t);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleCreate() {
    if (!orgId || !newTransfer.sourceGarageId || !newTransfer.destinationGarageId) return;
    try {
      await createStockTransfer({
        organisationId: orgId,
        sourceGarageId: newTransfer.sourceGarageId,
        destinationGarageId: newTransfer.destinationGarageId,
        notes: newTransfer.notes,
        items: newTransfer.items.map((item) => ({ ...item, unitCostMinor: item.unitCostMinor || 0 })),
      });
      setShowCreate(false);
      setNewTransfer({ sourceGarageId: '', destinationGarageId: '', notes: '', items: [] });
      const t = await listStockTransfers(orgId);
      setTransfers(t);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleAction(transferId: string, action: string) {
    try {
      if (action === 'request') await requestStockTransfer(transferId);
      else if (action === 'approve') await approveStockTransfer(transferId);
      else if (action === 'reject') await rejectStockTransfer(transferId);
      else if (action === 'cancel') await cancelStockTransfer(transferId);
      const t = await listStockTransfers(orgId);
      setTransfers(t);
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-foreground-500">Loading transfers...</p></div>;

  return (
    <div className="max-w-6xl mx-auto">
      <Link to="/network" className="text-sm text-foreground-500 hover:text-foreground-700 mb-1 inline-flex items-center gap-1"><i className="ri-arrow-left-line"></i> Network</Link>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Stock Transfers</h1>
        <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors whitespace-nowrap">
          <i className="ri-add-line mr-1"></i> New Transfer
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={() => setError('')} />}

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background-50 rounded-lg p-6 w-full max-w-lg mx-4 max-h-[80vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">New Stock Transfer</h2>
            <div className="space-y-3">
              <input value={newTransfer.sourceGarageId} onChange={(e) => setNewTransfer({...newTransfer, sourceGarageId: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Source Garage ID" />
              <input value={newTransfer.destinationGarageId} onChange={(e) => setNewTransfer({...newTransfer, destinationGarageId: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" placeholder="Destination Garage ID" />
              <textarea value={newTransfer.notes} onChange={(e) => setNewTransfer({...newTransfer, notes: e.target.value})} className="w-full px-3 py-2 border border-background-200 rounded-md text-sm" rows={2} placeholder="Notes" />
              <div className="border-t border-background-200 pt-3">
                <p className="text-sm font-medium text-foreground-700 mb-2">Items</p>
                {newTransfer.items.map((item, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input value={item.partNumber} onChange={(e) => { const items = [...newTransfer.items]; items[i].partNumber = e.target.value; setNewTransfer({...newTransfer, items}); }} className="flex-1 px-2 py-1.5 border border-background-200 rounded text-xs" placeholder="Part #" />
                    <input value={item.description} onChange={(e) => { const items = [...newTransfer.items]; items[i].description = e.target.value; setNewTransfer({...newTransfer, items}); }} className="flex-[2] px-2 py-1.5 border border-background-200 rounded text-xs" placeholder="Description" />
                    <input type="number" value={item.quantity} onChange={(e) => { const items = [...newTransfer.items]; items[i].quantity = Number(e.target.value); setNewTransfer({...newTransfer, items}); }} className="w-16 px-2 py-1.5 border border-background-200 rounded text-xs" placeholder="Qty" min={1} />
                  </div>
                ))}
                <button onClick={() => setNewTransfer({...newTransfer, items: [...newTransfer.items, { description: '', partNumber: '', quantity: 1, unitCostMinor: 0 }]})} className="text-xs text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap">+ Add Item</button>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-4">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm text-foreground-600 whitespace-nowrap">Cancel</button>
              <button onClick={handleCreate} className="px-4 py-2 bg-primary-500 text-background-50 rounded-md text-sm font-medium hover:bg-primary-600 whitespace-nowrap">Create Transfer</button>
            </div>
          </div>
        </div>
      )}

      {transfers.length === 0 ? (
        <div className="bg-background-50 border border-background-200 rounded-lg p-12 text-center">
          <i className="ri-exchange-line text-4xl text-foreground-400 mb-3 block"></i>
          <p className="text-foreground-500">No stock transfers yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {transfers.map((t) => (
            <div key={t.id} className="bg-background-50 border border-background-200 rounded-lg p-4">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <div>
                  <span className="text-sm font-semibold text-foreground-900">{t.transferNumber}</span>
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${TRANSFER_STATUS_COLORS[t.status] || ''}`}>{TRANSFER_STATUS_LABELS[t.status]}</span>
                </div>
                <span className="text-xs text-foreground-500">{new Date(t.createdAt).toLocaleDateString('en-GB')}</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-foreground-500 mb-3">
                <span>From: {t.sourceGarageName || t.sourceGarageId}</span>
                <i className="ri-arrow-right-line"></i>
                <span>To: {t.destinationGarageName || t.destinationGarageId}</span>
              </div>
              {(t.items || []).length > 0 && (
                <div className="mb-3 space-y-1">
                  {t.items.map((item) => (
                    <div key={item.id} className="text-xs text-foreground-600 flex items-center gap-2">
                      <span className="font-medium">{item.partNumberSnapshot || '-'}</span>
                      <span>{item.descriptionSnapshot}</span>
                      <span className="text-foreground-400">Qty: {item.quantityRequested}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2">
                {t.status === 'draft' && (
                  <button onClick={() => handleAction(t.id, 'request')} className="px-3 py-1 bg-amber-100 text-amber-700 rounded text-xs font-medium hover:bg-amber-200 whitespace-nowrap">Request</button>
                )}
                {t.status === 'requested' && (
                  <>
                    <button onClick={() => handleAction(t.id, 'approve')} className="px-3 py-1 bg-green-100 text-green-700 rounded text-xs font-medium hover:bg-green-200 whitespace-nowrap">Approve</button>
                    <button onClick={() => handleAction(t.id, 'reject')} className="px-3 py-1 bg-red-100 text-red-700 rounded text-xs font-medium hover:bg-red-200 whitespace-nowrap">Reject</button>
                  </>
                )}
                {(t.status === 'draft' || t.status === 'requested') && (
                  <button onClick={() => handleAction(t.id, 'cancel')} className="px-3 py-1 bg-background-200 text-foreground-600 rounded text-xs font-medium hover:bg-background-300 whitespace-nowrap">Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}