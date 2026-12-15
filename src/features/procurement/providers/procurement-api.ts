import { apiGet, apiPost, apiPut } from "../../../app/api/api-client";

export type ProcurementContext = { organizationId: string; branchId: string };
export type ProcurementVendor = {
  id: string; vendorCode: string; legalName: string; categoryCode: string;
  contactName: string | null; email: string | null; phone: string | null;
  createdByIdentityId: string; reviewedByIdentityId?: string | null;
  statusCode: "UNDER_REVIEW" | "ACTIVE" | "BLOCKED"; reviewReason: string | null; reviewedAtUtc: string | null; version?: number;
};
export type RequisitionLine = {
  id: string; lineNumber: number; itemDescription: string; quantity: number;
  unitCode: string; estimatedUnitPrice: number;
};
export type PurchaseRequisition = {
  id: string; requisitionNumber: string; departmentCode: string; purpose: string;
  requiredBy: string; requestedByIdentityId: string; statusCode: string; estimatedTotal: number;
  reviewedByIdentityId: string | null; reviewReason: string | null; version: number; lines: RequisitionLine[];
};
export type PurchaseOrderLine = {
  id: string; requisitionLineId: string; lineNumber: number; itemDescription: string;
  orderedQuantity: number; receivedQuantity: number; remainingQuantity: number; unitCode: string; unitPrice: number;
};
export type PurchaseOrder = {
  id: string; requisitionId: string; vendorId: string; vendorName: string | null;
  purchaseOrderNumber: string; expectedDeliveryDate: string; currencyCode: string | null; statusCode: string;
  createdByIdentityId: string; issuedByIdentityId: string | null; issuedAtUtc: string | null; version: number; lines: PurchaseOrderLine[];
};
export type GoodsReceipt = {
  id: string; purchaseOrderId: string; receiptNumber: string; receivedOn: string;
  receivedAtUtc: string; receivedByIdentityId: string;
  lines: { id: string; purchaseOrderLineId: string; receivedQuantity: number }[];
};
export type SupplierInvoiceLine = {
  id: string; purchaseOrderLineId: string; lineNumber: number; description: string;
  quantity: number; unitCode: string; unitPrice: number; taxAmount: number; lineSubtotal: number;
};
export type SupplierInvoice = {
  id: string; vendorId: string; vendorName: string | null; purchaseOrderId: string;
  invoiceNumber: string; invoiceDate: string; dueDate: string; currencyCode: string;
  statusCode: "DRAFT" | "MATCHED" | "EXCEPTION" | "APPROVED" | "JOURNAL_READY" | "CANCELLED";
  subtotal: number; taxTotal: number; invoiceTotal: number; createdByIdentityId: string;
  matchedByIdentityId: string | null; matchedAtUtc: string | null; approvedByIdentityId: string | null;
  approvedAtUtc: string | null; approvalReason: string | null; journalEntryId: string | null; version: number; lines: SupplierInvoiceLine[];
};
export type SupplierInvoiceMatchException = { code: string; lineNumber: number | null; message: string };
export type CreateSupplierInvoiceJournalInput = {
  fiscalPeriodId: string; journalNumber: string; journalDate: string; payableLedgerAccountId: string;
  lines: { invoiceLineId: string; debitLedgerAccountId: string; taxLedgerAccountId?: string | null }[];
};
export type CreateSupplierInvoiceInput = {
  purchaseOrderId: string; invoiceNumber: string; invoiceDate: string; dueDate: string; currencyCode: string;
  lines: { purchaseOrderLineId: string; description: string; quantity: number; unitCode: string; unitPrice: number; taxAmount: number }[];
};
const base = (organizationId: string) => `organizations/${encodeURIComponent(organizationId)}/procurement`;

export function createProcurementApi(context: ProcurementContext) {
  if (!context.organizationId.trim() || !context.branchId.trim())
    throw new Error("An authorized organization and branch context are required.");
  const root = base(context.organizationId);
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };
  return {
    listVendors: (signal?: AbortSignal) => apiGet<ProcurementVendor[]>(`${root}/vendors`, signal, headers),
    createVendor: (input: { vendorCode: string; legalName: string; categoryCode: string; contactName?: string; email?: string; phone?: string }, signal?: AbortSignal) =>
      apiPost<ProcurementVendor>(`${root}/vendors`, input, signal, headers),
    reviewVendor: (id: string, approve: boolean, reason: string, signal?: AbortSignal) =>
      apiPost<ProcurementVendor>(`${root}/vendors/${encodeURIComponent(id)}/review`, { approve, reason }, signal, headers),
    listRequisitions: (signal?: AbortSignal) => apiGet<PurchaseRequisition[]>(`${root}/requisitions`, signal, headers),
    createRequisition: (input: { requisitionNumber: string; departmentCode: string; purpose: string; requiredBy: string; lines: { itemDescription: string; quantity: number; unitCode: string; estimatedUnitPrice: number }[] }, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<PurchaseRequisition>(`${root}/requisitions`, input, signal, { ...headers, "Idempotency-Key": idempotencyKey }),
    submitRequisition: (id: string, signal?: AbortSignal) =>
      apiPost<PurchaseRequisition>(`${root}/requisitions/${encodeURIComponent(id)}/submit`, {}, signal, headers),
    reviewRequisition: (id: string, approve: boolean, reason: string, signal?: AbortSignal) =>
      apiPost<PurchaseRequisition>(`${root}/requisitions/${encodeURIComponent(id)}/review`, { approve, reason }, signal, headers),
    listPurchaseOrders: (signal?: AbortSignal) => apiGet<PurchaseOrder[]>(`${root}/purchase-orders`, signal, headers),
    createPurchaseOrder: (input: { requisitionId: string; vendorId: string; purchaseOrderNumber: string; expectedDeliveryDate: string }, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<PurchaseOrder>(`${root}/purchase-orders`, input, signal, { ...headers, "Idempotency-Key": idempotencyKey }),
    issuePurchaseOrder: (id: string, note?: string, signal?: AbortSignal) =>
      apiPost<PurchaseOrder>(`${root}/purchase-orders/${encodeURIComponent(id)}/issue`, { note: note ?? null }, signal, headers),
    listGoodsReceipts: (signal?: AbortSignal) => apiGet<GoodsReceipt[]>(`${root}/goods-receipts`, signal, headers),
    listSupplierInvoices: (signal?: AbortSignal) => apiGet<SupplierInvoice[]>(`${root}/invoices`, signal, headers),
    createSupplierInvoice: (input: CreateSupplierInvoiceInput, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<SupplierInvoice>(`${root}/invoices`, input, signal, { ...headers, "Idempotency-Key": idempotencyKey }),
    replaceSupplierInvoiceLines: (id: string, input: { lines: CreateSupplierInvoiceInput["lines"] }, signal?: AbortSignal) =>
      apiPut<SupplierInvoice>(`${root}/invoices/${encodeURIComponent(id)}/lines`, input, signal, headers),
    matchSupplierInvoice: (id: string, signal?: AbortSignal) =>
      apiPost<{ invoice: SupplierInvoice; hasExceptions: boolean; message: string; exceptions: SupplierInvoiceMatchException[] }>(`${root}/invoices/${encodeURIComponent(id)}/match`, {}, signal, headers),
    createSupplierInvoiceJournal: (id: string, input: CreateSupplierInvoiceJournalInput, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<{ id: string; journalNumber: string; journalDate: string; statusCode: string; fiscalPeriodId: string; invoiceId: string }>(
        `${root}/invoices/${encodeURIComponent(id)}/journal`, input, signal,
        { ...headers, "Idempotency-Key": idempotencyKey }),
    approveSupplierInvoice: (id: string, reason: string, signal?: AbortSignal) =>
      apiPost<SupplierInvoice>(`${root}/invoices/${encodeURIComponent(id)}/approve`, { reason }, signal, headers),
    createGoodsReceipt: (input: { purchaseOrderId: string; receiptNumber: string; receivedOn: string; lines: { purchaseOrderLineId: string; receivedQuantity: number }[] }, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<GoodsReceipt>(`${root}/goods-receipts`, input, signal, { ...headers, "Idempotency-Key": idempotencyKey }),
  };
}
