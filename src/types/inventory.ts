// Inventory, goods receiving, supplier returns, discrepancies, and stock counting types for GarageFlow.

import type { PartCategory } from '@/types';

export type GoodsReceiptStatus = 'partial' | 'complete' | 'disputed';
export type ReceiptCondition = 'accepted' | 'damaged' | 'incorrect' | 'short' | 'over';
export type SupplierReturnStatus = 'draft' | 'pending' | 'dispatched' | 'credit_expected' | 'credit_received' | 'cancelled';
export type ReturnCondition = 'returned' | 'damaged' | 'incorrect' | 'warranty' | 'recalled';
export type DiscrepancyType = 'short_delivery' | 'over_delivery' | 'wrong_part' | 'damaged_part' | 'price_mismatch' | 'missing_po' | 'duplicate_document' | 'other';
export type DiscrepancyStatus = 'open' | 'under_review' | 'supplier_contacted' | 'credit_expected' | 'replacement_expected' | 'resolved' | 'written_off';
export type InventoryCountType = 'full' | 'location' | 'category' | 'cycle' | 'blind';
export type InventoryCountStatus = 'draft' | 'in_progress' | 'counting_complete' | 'variance_review' | 'approved' | 'cancelled';
export type StockLocationStatus = 'available' | 'quarantined' | 'returns_only' | 'inactive';

export const GOODS_RECEIPT_STATUS_LABELS: Record<GoodsReceiptStatus, string> = {
  partial: 'Partial', complete: 'Complete', disputed: 'Disputed',
};

export const RECEIPT_CONDITION_LABELS: Record<ReceiptCondition, string> = {
  accepted: 'Accepted', damaged: 'Damaged', incorrect: 'Incorrect', short: 'Short', over: 'Over',
};

export const SUPPLIER_RETURN_STATUS_LABELS: Record<SupplierReturnStatus, string> = {
  draft: 'Draft', pending: 'Pending', dispatched: 'Dispatched',
  credit_expected: 'Credit Expected', credit_received: 'Credit Received', cancelled: 'Cancelled',
};

export const RETURN_CONDITION_LABELS: Record<ReturnCondition, string> = {
  returned: 'Returned', damaged: 'Damaged', incorrect: 'Incorrect', warranty: 'Warranty', recalled: 'Recalled',
};

export const DISCREPANCY_TYPE_LABELS: Record<DiscrepancyType, string> = {
  short_delivery: 'Short Delivery', over_delivery: 'Over-Delivery', wrong_part: 'Wrong Part',
  damaged_part: 'Damaged Part', price_mismatch: 'Price Mismatch', missing_po: 'Missing PO',
  duplicate_document: 'Duplicate Document', other: 'Other',
};

export const DISCREPANCY_STATUS_LABELS: Record<DiscrepancyStatus, string> = {
  open: 'Open', under_review: 'Under Review', supplier_contacted: 'Supplier Contacted',
  credit_expected: 'Credit Expected', replacement_expected: 'Replacement Expected',
  resolved: 'Resolved', written_off: 'Written Off',
};

export const INVENTORY_COUNT_TYPE_LABELS: Record<InventoryCountType, string> = {
  full: 'Full Count', location: 'Location Count', category: 'Category Count',
  cycle: 'Cycle Count', blind: 'Blind Count',
};

export const INVENTORY_COUNT_STATUS_LABELS: Record<InventoryCountStatus, string> = {
  draft: 'Draft', in_progress: 'In Progress', counting_complete: 'Counting Complete',
  variance_review: 'Variance Review', approved: 'Approved', cancelled: 'Cancelled',
};

export const STOCK_LOCATION_STATUS_LABELS: Record<StockLocationStatus, string> = {
  available: 'Available', quarantined: 'Quarantined', returns_only: 'Returns Only', inactive: 'Inactive',
};

export interface GoodsReceipt {
  id: string;
  garageId: string;
  branchId?: string | null;
  purchaseOrderId: string;
  receiptNumber: string;
  supplierDeliveryRef?: string | null;
  receivedAt: string;
  receivedByUserId?: string | null;
  status: GoodsReceiptStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  items?: GoodsReceiptItem[];
  poNumber?: string;
  supplierName?: string;
}

export interface GoodsReceiptItem {
  id: string;
  garageId: string;
  goodsReceiptId: string;
  purchaseOrderLineId: string;
  partId?: string | null;
  quantityReceivedMilli: number;
  unitCostMinor: number;
  condition: ReceiptCondition;
  stockLocationId?: string | null;
  stockBinId?: string | null;
  batchNumber?: string | null;
  serialNumber?: string | null;
  discrepancyReason?: string | null;
  createdAt: string;
  partSku?: string;
  partName?: string;
  partCategory?: string;
  locationName?: string;
  binCode?: string;
}

export interface SupplierReturn {
  id: string;
  garageId: string;
  branchId?: string | null;
  supplierId: string;
  returnNumber: string;
  partId?: string | null;
  goodsReceiptId?: string | null;
  jobId?: string | null;
  quantityMilli: number;
  unitCostMinor: number;
  reason: string;
  condition: ReturnCondition;
  status: SupplierReturnStatus;
  returnReference?: string | null;
  dispatchedAt?: string | null;
  expectedCreditMinor: number;
  creditReceivedMinor: number;
  resolutionNotes?: string | null;
  createdByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
  supplierName?: string;
  partSku?: string;
  partName?: string;
}

export interface DeliveryDiscrepancy {
  id: string;
  garageId: string;
  goodsReceiptId?: string | null;
  goodsReceiptItemId?: string | null;
  purchaseOrderId?: string | null;
  partId?: string | null;
  discrepancyType: DiscrepancyType;
  expectedQuantityMilli?: number | null;
  actualQuantityMilli?: number | null;
  expectedCostMinor?: number | null;
  actualCostMinor?: number | null;
  description?: string | null;
  status: DiscrepancyStatus;
  resolutionNotes?: string | null;
  resolvedAt?: string | null;
  resolvedByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
  partSku?: string;
  partName?: string;
  poNumber?: string;
  supplierName?: string;
}

export interface InventoryCount {
  id: string;
  garageId: string;
  branchId?: string | null;
  countNumber: string;
  countType: InventoryCountType;
  status: InventoryCountStatus;
  locationId?: string | null;
  categoryFilter?: string | null;
  notes?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  approvedAt?: string | null;
  approvedByUserId?: string | null;
  createdByUserId?: string | null;
  createdAt: string;
  updatedAt: string;
  items?: InventoryCountItem[];
  locationName?: string;
}

export interface InventoryCountItem {
  id: string;
  garageId: string;
  inventoryCountId: string;
  partId: string;
  stockLocationId: string;
  stockBinId?: string | null;
  expectedQuantityMilli: number;
  countedQuantityMilli?: number | null;
  varianceMilli?: number | null;
  countedByUserId?: string | null;
  countedAt?: string | null;
  adjustmentPosted: boolean;
  adjustmentReason?: string | null;
  notes?: string | null;
  createdAt: string;
  partSku?: string;
  partName?: string;
  partCategory?: string;
  locationName?: string;
  binCode?: string;
}

export interface StockReportData {
  totalStockValueAtCost: number;
  totalStockValueRetail: number;
  totalOnHandItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  reservedItems: number;
  itemsOnOrder: number;
  slowMovingItems: number;
  deadStockItems: number;
  recentAdjustments: number;
  recentWriteOffs: number;
}

export interface POApprovalSummary {
  totalPending: number;
  totalValuePending: number;
  needsMyApproval: number;
}