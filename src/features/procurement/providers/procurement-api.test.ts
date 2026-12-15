import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet, apiPost, apiPut } from "../../../app/api/api-client";
import { createProcurementApi } from "./procurement-api";

vi.mock("../../../app/api/api-client", () => ({ apiGet: vi.fn(), apiPost: vi.fn(), apiPut: vi.fn() }));
const headers = { "X-Organization-Id": "org-1", "X-Branch-Id": "branch-1" };

describe("procurement API provider", () => {
  beforeEach(() => vi.clearAllMocks());

  it("requires an organization and branch", () => {
    expect(() => createProcurementApi({ organizationId: "", branchId: "branch-1" })).toThrow();
    expect(() => createProcurementApi({ organizationId: "org-1", branchId: "" })).toThrow();
  });

  it("loads vendor requisition order and receipt records in branch scope", () => {
    const api = createProcurementApi({ organizationId: "org-1", branchId: "branch-1" });
    api.listVendors(); api.listRequisitions(); api.listPurchaseOrders(); api.listGoodsReceipts();
    expect(apiGet).toHaveBeenNthCalledWith(1, "organizations/org-1/procurement/vendors", undefined, headers);
    expect(apiGet).toHaveBeenNthCalledWith(2, "organizations/org-1/procurement/requisitions", undefined, headers);
    expect(apiGet).toHaveBeenNthCalledWith(3, "organizations/org-1/procurement/purchase-orders", undefined, headers);
    expect(apiGet).toHaveBeenNthCalledWith(4, "organizations/org-1/procurement/goods-receipts", undefined, headers);
  });

  it("sends idempotency keys for requisition, purchase order and goods receipt commands", () => {
    const api = createProcurementApi({ organizationId: "org-1", branchId: "branch-1" });
    const requisition = { requisitionNumber: "REQ-1", departmentCode: "ER", purpose: "Supplies",
      requiredBy: "2026-12-20", lines: [{ itemDescription: "Dressing pack", quantity: 4, unitCode: "PACK", estimatedUnitPrice: 10 }] };
    api.createRequisition(requisition, "req-key");
    expect(apiPost).toHaveBeenNthCalledWith(1, "organizations/org-1/procurement/requisitions",
      requisition, undefined, { ...headers, "Idempotency-Key": "req-key" });
    const order = { requisitionId: "req-1", vendorId: "vendor-1", purchaseOrderNumber: "PO-1", expectedDeliveryDate: "2026-12-20" };
    api.createPurchaseOrder(order, "po-key");
    expect(apiPost).toHaveBeenNthCalledWith(2, "organizations/org-1/procurement/purchase-orders",
      order, undefined, { ...headers, "Idempotency-Key": "po-key" });
    const receipt = { purchaseOrderId: "po-1", receiptNumber: "GRN-1", receivedOn: "2026-12-20",
      lines: [{ purchaseOrderLineId: "line-1", receivedQuantity: 2 }] };
    api.createGoodsReceipt(receipt, "grn-key");
    expect(apiPost).toHaveBeenNthCalledWith(3, "organizations/org-1/procurement/goods-receipts",
      receipt, undefined, { ...headers, "Idempotency-Key": "grn-key" });
  });
  it("uses branch-scoped invoice APIs and idempotency for capture", () => {
    const api = createProcurementApi({ organizationId: "org-1", branchId: "branch-1" });
    api.listSupplierInvoices();
    expect(apiGet).toHaveBeenCalledWith("organizations/org-1/procurement/invoices", undefined, headers);
    const invoice = { purchaseOrderId: "po-1", invoiceNumber: "INV-1", invoiceDate: "2026-12-16",
      dueDate: "2027-01-15", currencyCode: "INR",
      lines: [{ purchaseOrderLineId: "line-1", description: "Dressing pack", quantity: 2,
        unitCode: "PACK", unitPrice: 10, taxAmount: 3.6 }] };
    api.createSupplierInvoice(invoice, "invoice-key");
    expect(apiPost).toHaveBeenCalledWith("organizations/org-1/procurement/invoices", invoice,
      undefined, { ...headers, "Idempotency-Key": "invoice-key" });
    api.replaceSupplierInvoiceLines("invoice-1", { lines: invoice.lines });
    expect(apiPut).toHaveBeenCalledWith("organizations/org-1/procurement/invoices/invoice-1/lines",
      { lines: invoice.lines }, undefined, headers);
    api.matchSupplierInvoice("invoice-1");
    api.approveSupplierInvoice("invoice-1", "Independent review complete.");
    expect(apiPost).toHaveBeenCalledWith("organizations/org-1/procurement/invoices/invoice-1/match", {}, undefined, headers);
    expect(apiPost).toHaveBeenLastCalledWith("organizations/org-1/procurement/invoices/invoice-1/approve",
      { reason: "Independent review complete." }, undefined, headers);
  });
});
