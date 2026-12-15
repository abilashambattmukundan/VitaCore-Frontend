import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProcurementWorkspace } from "./ProcurementWorkspace";

const mocks = vi.hoisted(() => ({
  auth: { selectedOrganization: { organizationId: "org-1", permissions: [] as string[] },
    selectedBranch: { branchId: "branch-1" }, identity: { identityId: "identity-1" } },
  api: { listVendors: vi.fn(), createVendor: vi.fn(), reviewVendor: vi.fn(),
    listRequisitions: vi.fn(), createRequisition: vi.fn(), submitRequisition: vi.fn(),
    reviewRequisition: vi.fn(), listPurchaseOrders: vi.fn(), createPurchaseOrder: vi.fn(),
    issuePurchaseOrder: vi.fn(), listGoodsReceipts: vi.fn(), createGoodsReceipt: vi.fn(), listSupplierInvoices: vi.fn(), createSupplierInvoice: vi.fn(), matchSupplierInvoice: vi.fn(), approveSupplierInvoice: vi.fn(), replaceSupplierInvoiceLines: vi.fn() },
}));
vi.mock("../auth/auth-context", () => ({ useAuth: () => mocks.auth }));
vi.mock("./providers/procurement-api", () => ({ createProcurementApi: () => mocks.api }));

const vendor = { id: "vendor-1", vendorCode: "SUP-1", legalName: "Sterile Supplies", createdByIdentityId: "identity-2",
  categoryCode: "MEDICAL", contactName: null, email: "supplier@example.test", phone: null,
  statusCode: "ACTIVE", reviewReason: null, reviewedAtUtc: null };
const requisition = { id: "req-1", requisitionNumber: "REQ-1", departmentCode: "ER",
  purpose: "Emergency supplies", requiredBy: "2026-12-20", requestedByIdentityId: "identity-1",
  statusCode: "DRAFT", estimatedTotal: 40, reviewedByIdentityId: null, reviewReason: null,
  version: 1, lines: [{ id: "req-line-1", lineNumber: 1, itemDescription: "Dressing pack",
    quantity: 4, unitCode: "PACK", estimatedUnitPrice: 10 }] };

describe("ProcurementWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.selectedOrganization.permissions = [
      "PROCUREMENT.READ", "PROCUREMENT.MANAGE", "VENDOR.REVIEW", "REQUISITION.CREATE",
      "REQUISITION.SUBMIT", "REQUISITION.REVIEW", "PURCHASE_ORDER.CREATE",
      "PURCHASE_ORDER.ISSUE", "GOODS_RECEIPT.RECORD", "SUPPLIER_INVOICE.CAPTURE", "SUPPLIER_INVOICE.MATCH",
    ];
    mocks.api.listVendors.mockResolvedValue([vendor]);
    mocks.api.listRequisitions.mockResolvedValue([requisition]);
    mocks.api.listPurchaseOrders.mockResolvedValue([]);
    mocks.api.listGoodsReceipts.mockResolvedValue([]);
    mocks.api.listSupplierInvoices.mockResolvedValue([]);
  });

  it("renders persisted branch procurement data and does not label the workspace as a preview", async () => {
    render(<ProcurementWorkspace onNavigate={vi.fn()} />);
    expect(await screen.findByText("REQ-1")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Vendors" }));
    expect(await screen.findByText("Sterile Supplies")).toBeInTheDocument();
    expect(screen.queryByText(/Procurement preview only/i)).not.toBeInTheDocument();
  });

  it("opens a requisition form only for authorized branch users", async () => {
    render(<ProcurementWorkspace onNavigate={vi.fn()} />);
    await screen.findByText("REQ-1");
    fireEvent.click(screen.getByRole("button", { name: /New requisition/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Department code")).toBeInTheDocument();
    expect(screen.getByLabelText("Item description")).toBeInTheDocument();
  });

  it("hides vendor and requisition self-review actions from their creators", async () => {
    mocks.api.listVendors.mockResolvedValue([{ ...vendor, statusCode: "UNDER_REVIEW", createdByIdentityId: "identity-1" }]);
    mocks.api.listRequisitions.mockResolvedValue([{ ...requisition, statusCode: "SUBMITTED", requestedByIdentityId: "identity-1" }]);
    render(<ProcurementWorkspace onNavigate={vi.fn()} />);
    await screen.findByText("REQ-1");
    fireEvent.click(screen.getByRole("button", { name: "Vendors" }));
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Requisitions" }));
    expect(screen.queryByRole("button", { name: "Reject" })).not.toBeInTheDocument();
  });

  it("routes Pharmacy navigation without claiming receipt updates inventory", async () => {
    const onNavigate = vi.fn();
    render(<ProcurementWorkspace onNavigate={onNavigate} />);
    await screen.findByText("REQ-1");
    fireEvent.click(screen.getByRole("button", { name: /Open pharmacy stock/i }));
    expect(onNavigate).toHaveBeenCalledWith("Pharmacy");
    expect(screen.getByText(/Goods receipt records do not update Pharmacy inventory/i)).toBeInTheDocument();
  });

  it("opens the supplier invoice register and displays captured invoices", async () => {
    mocks.api.listSupplierInvoices.mockResolvedValue([{
      id: "invoice-1", vendorId: "vendor-1", vendorName: "Sterile Supplies", purchaseOrderId: "po-1",
      invoiceNumber: "INV-2026-01", invoiceDate: "2026-12-16", dueDate: "2027-01-15", currencyCode: "INR",
      statusCode: "DRAFT", subtotal: 100, taxTotal: 18, invoiceTotal: 118, createdByIdentityId: "identity-2",
      matchedByIdentityId: null, matchedAtUtc: null, approvedByIdentityId: null, approvedAtUtc: null,
      approvalReason: null, journalEntryId: null, version: 1, lines: [],
    }]);
    render(<ProcurementWorkspace onNavigate={vi.fn()} />);
    await screen.findByText("REQ-1");
    fireEvent.click(screen.getByRole("button", { name: "Supplier invoices" }));
    expect(await screen.findByText("INV-2026-01")).toBeInTheDocument();
  });

  it("lets the invoice creator correct every line of a multi-line exception before rematching", async () => {
    mocks.api.listPurchaseOrders.mockResolvedValue([{
      id: "po-1", requisitionId: "req-1", vendorId: "vendor-1", vendorName: "Sterile Supplies",
      purchaseOrderNumber: "PO-1", expectedDeliveryDate: "2026-12-20", currencyCode: "INR", statusCode: "ISSUED",
      createdByIdentityId: "identity-2", issuedByIdentityId: "identity-3", issuedAtUtc: "2026-12-15T10:00:00Z",
      version: 1, lines: [
        { id: "po-line-1", requisitionLineId: "req-line-1", lineNumber: 1, itemDescription: "Dressing pack",
          orderedQuantity: 5, receivedQuantity: 5, remainingQuantity: 0, unitCode: "PACK", unitPrice: 10 },
        { id: "po-line-2", requisitionLineId: "req-line-2", lineNumber: 2, itemDescription: "Surgical gloves",
          orderedQuantity: 8, receivedQuantity: 8, remainingQuantity: 0, unitCode: "BOX", unitPrice: 20 },
      ],
    }]);
    mocks.api.listSupplierInvoices.mockResolvedValue([{
      id: "invoice-1", vendorId: "vendor-1", vendorName: "Sterile Supplies", purchaseOrderId: "po-1",
      invoiceNumber: "INV-1", invoiceDate: "2026-12-16", dueDate: "2027-01-15", currencyCode: "INR",
      statusCode: "EXCEPTION", subtotal: 42, taxTotal: 0, invoiceTotal: 42, createdByIdentityId: "identity-1",
      matchedByIdentityId: "identity-2", matchedAtUtc: "2026-12-16T10:00:00Z", approvedByIdentityId: null,
      approvedAtUtc: null, approvalReason: null, journalEntryId: null, version: 2,
      lines: [
        { id: "invoice-line-1", purchaseOrderLineId: "po-line-1", lineNumber: 1, description: "Dressing pack",
          quantity: 2, unitCode: "PACK", unitPrice: 11, taxAmount: 0, lineSubtotal: 22 },
        { id: "invoice-line-2", purchaseOrderLineId: "po-line-2", lineNumber: 2, description: "Surgical gloves",
          quantity: 1, unitCode: "BOX", unitPrice: 20, taxAmount: 0, lineSubtotal: 20 },
      ],
    }]);
    render(<ProcurementWorkspace onNavigate={vi.fn()} />);
    await screen.findByText("REQ-1");
    fireEvent.click(screen.getByRole("button", { name: "Supplier invoices" }));
    fireEvent.click(await screen.findByRole("button", { name: "Revise" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Line 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save correction" })).toBeInTheDocument();
  });


  it("shows line-level reasons when a supplier invoice fails three-way matching", async () => {
    mocks.api.listPurchaseOrders.mockResolvedValue([{
      id: "po-1", requisitionId: "req-1", vendorId: "vendor-1", vendorName: "Sterile Supplies",
      purchaseOrderNumber: "PO-1", expectedDeliveryDate: "2026-12-20", currencyCode: "INR", statusCode: "ISSUED",
      createdByIdentityId: "identity-2", issuedByIdentityId: "identity-3", issuedAtUtc: "2026-12-15T10:00:00Z",
      version: 1, lines: [{ id: "po-line-1", requisitionLineId: "req-line-1", lineNumber: 1,
        itemDescription: "Dressing pack", orderedQuantity: 5, receivedQuantity: 5,
        remainingQuantity: 0, unitCode: "PACK", unitPrice: 10 }],
    }]);
    mocks.api.listSupplierInvoices.mockResolvedValue([{
      id: "invoice-1", vendorId: "vendor-1", vendorName: "Sterile Supplies", purchaseOrderId: "po-1",
      invoiceNumber: "INV-2", invoiceDate: "2026-12-16", dueDate: "2027-01-15", currencyCode: "INR",
      statusCode: "DRAFT", subtotal: 22, taxTotal: 0, invoiceTotal: 22, createdByIdentityId: "identity-2",
      matchedByIdentityId: null, matchedAtUtc: null, approvedByIdentityId: null, approvedAtUtc: null,
      approvalReason: null, journalEntryId: null, version: 1,
      lines: [{ id: "invoice-line-1", purchaseOrderLineId: "po-line-1", lineNumber: 1,
        description: "Dressing pack", quantity: 2, unitCode: "PACK", unitPrice: 11, taxAmount: 0, lineSubtotal: 22 }],
    }]);
    mocks.api.matchSupplierInvoice.mockResolvedValue({
      invoice: {}, hasExceptions: true, message: "Invoice requires exception review.",
      exceptions: [{ code: "UNIT_PRICE_MISMATCH", lineNumber: 1, message: "Invoice line 1 unit price differs from the purchase order." }],
    });
    render(<ProcurementWorkspace onNavigate={vi.fn()} />);
    await screen.findByText("REQ-1");
    fireEvent.click(screen.getByRole("button", { name: "Supplier invoices" }));
    fireEvent.click(await screen.findByRole("button", { name: "Run match" }));
    expect(await screen.findByText(/Invoice line 1 unit price differs from the purchase order/)).toBeInTheDocument();
  });

});
