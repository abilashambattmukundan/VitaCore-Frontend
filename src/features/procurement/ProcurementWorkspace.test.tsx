import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProcurementWorkspace } from "./ProcurementWorkspace";

const mocks = vi.hoisted(() => ({
  auth: { selectedOrganization: { organizationId: "org-1", permissions: [] as string[] },
    selectedBranch: { branchId: "branch-1" } },
  api: { listVendors: vi.fn(), createVendor: vi.fn(), reviewVendor: vi.fn(),
    listRequisitions: vi.fn(), createRequisition: vi.fn(), submitRequisition: vi.fn(),
    reviewRequisition: vi.fn(), listPurchaseOrders: vi.fn(), createPurchaseOrder: vi.fn(),
    issuePurchaseOrder: vi.fn(), listGoodsReceipts: vi.fn(), createGoodsReceipt: vi.fn() },
}));
vi.mock("../auth/auth-context", () => ({ useAuth: () => mocks.auth }));
vi.mock("./providers/procurement-api", () => ({ createProcurementApi: () => mocks.api }));

const vendor = { id: "vendor-1", vendorCode: "SUP-1", legalName: "Sterile Supplies",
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
      "PURCHASE_ORDER.ISSUE", "GOODS_RECEIPT.RECORD",
    ];
    mocks.api.listVendors.mockResolvedValue([vendor]);
    mocks.api.listRequisitions.mockResolvedValue([requisition]);
    mocks.api.listPurchaseOrders.mockResolvedValue([]);
    mocks.api.listGoodsReceipts.mockResolvedValue([]);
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

  it("routes Pharmacy navigation without claiming receipt updates inventory", async () => {
    const onNavigate = vi.fn();
    render(<ProcurementWorkspace onNavigate={onNavigate} />);
    await screen.findByText("REQ-1");
    fireEvent.click(screen.getByRole("button", { name: /Open pharmacy stock/i }));
    expect(onNavigate).toHaveBeenCalledWith("Pharmacy");
    expect(screen.getByText(/Goods receipt records do not update Pharmacy inventory/i)).toBeInTheDocument();
  });
});
