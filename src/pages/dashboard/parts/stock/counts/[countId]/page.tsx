import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getInventoryCount, submitInventoryCount, approveInventoryCount } from '@/lib/dataClientInventory';
import type { InventoryCount } from '@/types/inventory';
import { INVENTORY_COUNT_TYPE_LABELS, INVENTORY_COUNT_STATUS_LABELS } from '@/types/inventory';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';

export default function InventoryCountDetail() {
  const { countId } = useParams<{ countId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [count, setCount] = useState<InventoryCount | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countedItems, setCountedItems] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [approving, setApproving] = useState(false);
  const isBlind = count?.countType === 'blind';

  const load = useCallback(async () => {
    if (!countId) return;
    setLoading(true); setError(null);
    try {
      const data = await getInventoryCount('', countId);
      setCount(data);
      // Initialize counted quantities from existing data
      const init: Record<string, number> = {};
      (data?.items || []).forEach((item: any) => {
        if (item.countedQuantityMilli !== null && item.countedQuantityMilli !== undefined) {
          init[item.id] = item.countedQuantityMilli;
        }
      });
      setCountedItems(init);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [countId]);

  useEffect(() => { load(); }, [load]);

  const handleQtyChange = (itemId: string, val: string) => {
    const num = parseInt(val, 10);
    setCountedItems(prev => ({ ...prev, [itemId]: isNaN(num) ? 0 : num }));
  };

  const handleSubmit = async () => {
    if (!count) return;
    setSaving(true);
    try {
      const items = (count.items || []).map(item => ({
        countItemId: item.id,
        countedQuantityMilli: countedItems[item.id] ?? item.expectedQuantityMilli,
        varianceMilli: (countedItems[item.id] ?? item.expectedQuantityMilli) - item.expectedQuantityMilli,
      }));
      await submitInventoryCount('', { countId: count.id, countedItems: items });
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleApprove = async () => {
    if (!count) return;
    setApproving(true);
    try {
      const adjustments = (count.items || []).map(item => ({
        countItemId: item.id,
        partId: item.partId,
        stockLocationId: item.stockLocationId,
        varianceMilli: item.varianceMilli || 0,
        reason: `Inventory count ${count.countNumber} adjustment`,
      }));
      await approveInventoryCount('', { countId: count.id, countNumber: count.countNumber, adjustments });
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setApproving(false); }
  };

  if (loading) return <PageLoading />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!count) return <ErrorState message="Count not found" />;

  const items = count.items || [];
  const canCount = count.status === 'draft' || count.status === 'in_progress';
  const canSubmit = count.status === 'in_progress' && items.length > 0;
  const canApprove = (count.status === 'counting_complete' || count.status === 'variance_review') && user?.role && ['owner', 'manager'].includes(user.role);
  const isComplete = count.status === 'approved' || count.status === 'cancelled';

  // Summary stats
  const totalExpected = items.reduce((s, i) => s + (i.expectedQuantityMilli || 0), 0);
  const totalCounted = items.reduce((s, i) => s + (i.countedQuantityMilli || 0), 0);
  const totalVariance = totalCounted - totalExpected;
  const itemsWithVariance = items.filter(i => i.varianceMilli && i.varianceMilli !== 0).length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/dashboard/parts/stock/counts" className="text-sm text-foreground-400 hover:text-foreground-600"><i className="ri-arrow-left-line"></i> Counts</Link>
          </div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">{count.countNumber}</h1>
          <p className="mt-1 text-sm text-foreground-500">
            {INVENTORY_COUNT_TYPE_LABELS[count.countType]} · {INVENTORY_COUNT_STATUS_LABELS[count.status as keyof typeof INVENTORY_COUNT_STATUS_LABELS]}
            {count.locationName && ` · ${count.locationName}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canSubmit && (
            <button onClick={handleSubmit} disabled={saving} className="px-4 py-2 rounded-md bg-amber-500 text-white text-sm font-medium whitespace-nowrap hover:bg-amber-600 transition-colors disabled:opacity-50">
              {saving ? 'Locking...' : 'Submit Count'}
            </button>
          )}
          {canApprove && (
            <button onClick={handleApprove} disabled={approving} className="px-4 py-2 rounded-md bg-green-600 text-white text-sm font-medium whitespace-nowrap hover:bg-green-700 transition-colors disabled:opacity-50">
              {approving ? 'Posting...' : 'Approve & Post Adjustments'}
            </button>
          )}
        </div>
      </div>

      {/* Blind count notice */}
      {isBlind && canCount && (
        <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg text-sm text-purple-700">
          <i className="ri-eye-off-line mr-1"></i> Blind count — expected quantities are hidden until counting is complete.
        </div>
      )}

      {/* Summary stats after counting */}
      {(count.status === 'counting_complete' || count.status === 'variance_review' || count.status === 'approved') && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
            <p className="text-xs text-foreground-500">Items</p>
            <p className="text-lg font-bold text-foreground-950 font-heading">{items.length}</p>
          </div>
          <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
            <p className="text-xs text-foreground-500">Expected Qty</p>
            <p className="text-lg font-bold text-foreground-800 font-heading">{(totalExpected / 1000).toFixed(2)}</p>
          </div>
          <div className="p-3 bg-background-50 border border-background-200/70 rounded-lg text-center">
            <p className="text-xs text-foreground-500">Counted Qty</p>
            <p className="text-lg font-bold text-foreground-800 font-heading">{(totalCounted / 1000).toFixed(2)}</p>
          </div>
          <div className={`p-3 border rounded-lg text-center ${totalVariance === 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <p className="text-xs text-foreground-500">Variance</p>
            <p className={`text-lg font-bold font-heading ${totalVariance === 0 ? 'text-green-700' : 'text-red-700'}`}>
              {totalVariance >= 0 ? '+' : ''}{(totalVariance / 1000).toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* Items with variance count */}
      {itemsWithVariance > 0 && (count.status === 'counting_complete' || count.status === 'variance_review') && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700">
          <i className="ri-alert-line mr-1"></i> {itemsWithVariance} item{itemsWithVariance !== 1 ? 's' : ''} have variances. Review before approving.
        </div>
      )}

      {/* Count items table */}
      <div className="bg-background-50 border border-background-200/70 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-background-200 bg-background-100">
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Part</th>
              <th className="text-left px-4 py-3 font-medium text-foreground-600">Location</th>
              {!isBlind || !canCount ? <th className="text-right px-4 py-3 font-medium text-foreground-600">Expected</th> : null}
              <th className="text-right px-4 py-3 font-medium text-foreground-600">Counted</th>
              {!canCount && <th className="text-right px-4 py-3 font-medium text-foreground-600">Variance</th>}
              {count.status === 'approved' && <th className="text-center px-4 py-3 font-medium text-foreground-600">Adjusted</th>}
            </tr></thead>
            <tbody>
              {items.map((item: any, i: number) => {
                const expected = (item.expectedQuantityMilli || 0) / 1000;
                const counted = canCount
                  ? (countedItems[item.id] !== undefined ? countedItems[item.id] : (item.countedQuantityMilli || 0)) / 1000
                  : (item.countedQuantityMilli || 0) / 1000;
                const variance = canCount ? null : ((item.varianceMilli || 0) / 1000);

                return (
                  <tr key={item.id} className={`border-b border-background-100 ${i%2===0?'bg-background-50':''}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground-800">{item.partName || item.partId}</p>
                      {item.partSku && <p className="text-xs text-foreground-400">{item.partSku}</p>}
                    </td>
                    <td className="px-4 py-3 text-foreground-600">
                      {item.locationName || item.stockLocationId}
                      {item.binCode ? ` / ${item.binCode}` : ''}
                    </td>
                    {(!isBlind || !canCount) && (
                      <td className="px-4 py-3 text-right text-foreground-600">{expected.toFixed(2)}</td>
                    )}
                    <td className="px-4 py-3 text-right">
                      {canCount ? (
                        <input
                          type="number"
                          step="0.001"
                          value={(countedItems[item.id] !== undefined ? countedItems[item.id] / 1000 : expected).toFixed(3)}
                          onChange={e => handleQtyChange(item.id, String(Math.round(parseFloat(e.target.value || '0') * 1000)))}
                          className="w-24 text-right border border-background-200 rounded px-2 py-1 text-sm font-medium text-foreground-900 bg-background-50 focus:border-primary-400 focus:ring-1 focus:ring-primary-400 outline-none"
                        />
                      ) : (
                        <span className="font-medium text-foreground-800">{counted.toFixed(2)}</span>
                      )}
                    </td>
                    {!canCount && (
                      <td className={`px-4 py-3 text-right font-medium ${variance && variance !== 0 ? 'text-red-700' : 'text-green-700'}`}>
                        {variance !== null ? `${variance >= 0 ? '+' : ''}${variance.toFixed(2)}` : '—'}
                      </td>
                    )}
                    {count.status === 'approved' && (
                      <td className="px-4 py-3 text-center">
                        {item.adjustmentPosted ? <i className="ri-check-line text-green-600"></i> : <i className="ri-close-line text-foreground-300"></i>}
                      </td>
                    )}
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr><td colSpan={isBlind && canCount ? 3 : 6} className="px-4 py-8 text-center text-sm text-foreground-400">No items in this count</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes */}
      {count.notes && (
        <div className="mt-4 p-3 bg-background-50 border border-background-200/70 rounded-lg">
          <p className="text-xs text-foreground-500 mb-1">Notes</p>
          <p className="text-sm text-foreground-700">{count.notes}</p>
        </div>
      )}

      {/* Approval info */}
      {count.status === 'approved' && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <i className="ri-checkbox-circle-fill text-green-600 text-xl"></i>
          <div>
            <p className="text-sm font-medium text-green-800">Approved</p>
            <p className="text-xs text-green-600">
              {count.approvedAt ? new Date(count.approvedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}