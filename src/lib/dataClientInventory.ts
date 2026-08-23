import { supabase } from '@/lib/supabase';
import type {
  GoodsReceipt, SupplierReturn, DeliveryDiscrepancy, InventoryCount,
  StockReportData, POApprovalSummary,
} from '@/types/inventory';
import type { Supplier, SupplierPart, Part, StockBalance, StockMovement, StockLocation, StockBin, PurchaseOrder, PurchaseOrderLine } from '@/types';

// ---- Parts ----
export async function listParts(garageId: string): Promise<Part[]> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'list_parts' } });
  return data?.data ?? [];
}
export async function getPart(garageId: string, partId: string): Promise<Part | null> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'get_part', partId } });
  return data?.data ?? null;
}
export async function createPart(garageId: string, payload: any): Promise<Part> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'create_part', ...payload } });
  return data?.data;
}
export async function updatePart(garageId: string, payload: any): Promise<Part> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'update_part', ...payload } });
  return data?.data;
}
export async function searchParts(garageId: string, query: string, category?: string, limit?: number): Promise<Part[]> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'search_parts', query, category, limit: limit || 50 } });
  return data?.data ?? [];
}

// ---- Suppliers ----
export async function listSuppliers(garageId: string): Promise<Supplier[]> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'list_suppliers' } });
  return data?.data ?? [];
}
export async function getSupplier(garageId: string, supplierId: string): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'get_supplier', supplierId } });
  return data?.data ?? null;
}
export async function createSupplier(garageId: string, payload: any): Promise<Supplier> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'create_supplier', ...payload } });
  return data?.data;
}
export async function updateSupplier(garageId: string, payload: any): Promise<void> {
  await supabase.functions.invoke('manage-parts', { body: { action: 'update_supplier', ...payload } });
}
export async function linkSupplierPart(garageId: string, payload: any): Promise<SupplierPart> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'link_supplier_part', ...payload } });
  return data?.data;
}
export async function unlinkSupplierPart(garageId: string, supplierPartId: string): Promise<void> {
  await supabase.functions.invoke('manage-parts', { body: { action: 'unlink_supplier_part', supplierPartId } });
}

// ---- Supplier Returns ----
export async function listSupplierReturns(garageId: string, status?: string): Promise<SupplierReturn[]> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'list_returns', status } });
  return data?.data ?? [];
}
export async function createSupplierReturn(garageId: string, payload: any): Promise<SupplierReturn> {
  const { data } = await supabase.functions.invoke('manage-parts', { body: { action: 'create_return', ...payload } });
  return data?.data;
}
export async function updateSupplierReturn(garageId: string, payload: any): Promise<void> {
  await supabase.functions.invoke('manage-parts', { body: { action: 'update_return', ...payload } });
}

// ---- Stock ----
export async function listStockBalances(garageId: string): Promise<StockBalance[]> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'list_balances' } });
  return data?.data ?? [];
}
export async function listStockMovements(garageId: string, filters?: any): Promise<StockMovement[]> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'list_movements', ...filters } });
  return data?.data ?? [];
}
export async function listStockLocations(garageId: string): Promise<StockLocation[]> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'list_locations' } });
  return data?.data ?? [];
}
export async function createStockLocation(garageId: string, payload: any): Promise<StockLocation> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'create_location', ...payload } });
  return data?.data;
}
export async function createStockBin(garageId: string, payload: any): Promise<StockBin> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'create_bin', ...payload } });
  return data?.data;
}
export async function reserveStock(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'reserve', ...payload } });
  return data?.data;
}
export async function issueStock(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'issue', ...payload } });
  return data?.data;
}
export async function fitPart(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'fit', ...payload } });
  return data?.data;
}
export async function returnToStock(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'return_to_stock', ...payload } });
  return data?.data;
}
export async function releaseStock(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'release', ...payload } });
  return data?.data;
}
export async function adjustStock(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'adjust', ...payload } });
  return data?.data;
}
export async function transferStockLocation(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'transfer_location', ...payload } });
  return data?.data;
}
export async function getStockReport(garageId: string): Promise<StockReportData> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'stock_report' } });
  return data?.data ?? { totalStockValueAtCost: 0, totalStockValueRetail: 0, totalOnHandItems: 0, lowStockItems: 0, outOfStockItems: 0, reservedItems: 0, itemsOnOrder: 0, slowMovingItems: 0, deadStockItems: 0, recentAdjustments: 0, recentWriteOffs: 0 };
}

// ---- Inventory Counts ----
export async function listInventoryCounts(garageId: string): Promise<InventoryCount[]> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'list_counts' } });
  return data?.data ?? [];
}
export async function getInventoryCount(garageId: string, countId: string): Promise<InventoryCount | null> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'get_count', countId } });
  return data?.data ?? null;
}
export async function createInventoryCount(garageId: string, payload: any): Promise<InventoryCount> {
  const { data } = await supabase.functions.invoke('manage-stock', { body: { action: 'create_count', ...payload } });
  return data?.data;
}
export async function addCountItems(garageId: string, payload: any): Promise<void> {
  await supabase.functions.invoke('manage-stock', { body: { action: 'add_count_items', ...payload } });
}
export async function submitInventoryCount(garageId: string, payload: any): Promise<void> {
  await supabase.functions.invoke('manage-stock', { body: { action: 'submit_count', ...payload } });
}
export async function approveInventoryCount(garageId: string, payload: any): Promise<void> {
  await supabase.functions.invoke('manage-stock', { body: { action: 'approve_count', ...payload } });
}

// ---- Purchase Orders ----
export async function listPurchaseOrders(garageId: string, filters?: any): Promise<PurchaseOrder[]> {
  const { data } = await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'list', ...filters } });
  return data?.data ?? [];
}
export async function getPurchaseOrder(garageId: string, poId: string): Promise<PurchaseOrder | null> {
  const { data } = await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'get', poId } });
  return data?.data ?? null;
}
export async function createPurchaseOrder(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'create', ...payload } });
  return data?.data;
}
export async function updatePurchaseOrder(garageId: string, payload: any): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'update', ...payload } });
}
export async function addPOLine(garageId: string, payload: any): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'add_line', ...payload } });
}
export async function submitPOApproval(garageId: string, poId: string): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'submit_approval', poId } });
}
export async function approvePurchaseOrder(garageId: string, poId: string, force?: boolean): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'approve', poId, forceApprove: force } });
}
export async function rejectPurchaseOrder(garageId: string, poId: string, reason: string): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'reject', poId, reason } });
}
export async function markPOOrdered(garageId: string, poId: string): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'mark_ordered', poId } });
}
export async function cancelPurchaseOrder(garageId: string, poId: string, reason: string): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'cancel', poId, reason } });
}
export async function closePurchaseOrder(garageId: string, poId: string): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'close', poId } });
}
export async function listReceivablePOs(garageId: string): Promise<PurchaseOrder[]> {
  const { data } = await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'list_receivable' } });
  return data?.data ?? [];
}
export async function receiveDelivery(garageId: string, payload: any): Promise<any> {
  const { data } = await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'receive_delivery', ...payload } });
  return data?.data;
}
export async function listDiscrepancies(garageId: string): Promise<DeliveryDiscrepancy[]> {
  const { data } = await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'list_discrepancies' } });
  return data?.data ?? [];
}
export async function updateDiscrepancy(garageId: string, payload: any): Promise<void> {
  await supabase.functions.invoke('manage-purchase-orders', { body: { action: 'update_discrepancy', ...payload } });
}