import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ClinicalOrderReplacementPanel } from "./ClinicalOrderReplacementPanel";

const { getReplacementChain } = vi.hoisted(() => ({ getReplacementChain: vi.fn() }));

vi.mock("./providers/clinical-orders-api", () => ({
  createClinicalOrdersApi: () => ({
    getReplacementChain,
    replace: vi.fn(),
  }),
}));

const order = {
  id: "order-2",
  patientId: "patient-1",
  encounterId: "encounter-1",
  orderNumber: "ORD-002",
  categoryCode: "LABORATORY" as const,
  display: "Complete blood count",
  priorityCode: "ROUTINE",
  codeSystem: null,
  orderCode: null,
  indication: "Follow-up",
  instructions: null,
  departmentCode: "LAB",
  statusCode: "DRAFT" as const,
  safetyAssessmentStatusCode: "NOT_APPLICABLE",
  safetyAssessmentReference: null,
  resultReference: null,
  supersedesOrderId: "order-1",
  replacementReason: "Corrected specification",
  requestedByIdentityId: "actor-1",
  assignedToIdentityId: null,
  acceptedByIdentityId: null,
  completedByIdentityId: null,
  authorizedByIdentityId: null,
  createdAtUtc: "2026-12-15T10:00:00Z",
  submittedAtUtc: null,
  acceptedAtUtc: null,
  startedAtUtc: null,
  completedAtUtc: null,
  cancelledAtUtc: null,
  rejectedAtUtc: null,
  authorizedAtUtc: null,
  version: 1,
};

describe("ClinicalOrderReplacementPanel", () => {
  beforeEach(() => {
    getReplacementChain.mockReset();
    getReplacementChain.mockResolvedValue({
      selectedOrderId: "order-2",
      orders: [
        { ...order, id: "order-1", orderNumber: "ORD-001", supersedesOrderId: null, replacementReason: null, statusCode: "CANCELLED" },
        order,
      ],
      history: [{
        id: "event-1",
        fromStatusCode: "DRAFT",
        toStatusCode: "CANCELLED",
        actionCode: "ORDER_REPLACED",
        reason: "Corrected specification",
        orderVersion: 2,
        actorIdentityId: "actor-1",
        occurredAtUtc: "2026-12-15T10:01:00Z",
      }],
    });
  });

  it("renders the original order, replacement and cross-order audit event", async () => {
    render(
      <ClinicalOrderReplacementPanel
        organizationId="org-1"
        branchId="branch-1"
        order={order}
        canReplace={false}
        onUpdated={() => undefined}
      />,
    );

    expect(await screen.findByText("Original order")).toBeInTheDocument();
    expect(screen.getByText("Current replacement")).toBeInTheDocument();
    expect(screen.getByText("ORD-001 · Complete blood count")).toBeInTheDocument();
    expect(screen.getByText("ORD-002 · Complete blood count")).toBeInTheDocument();
    expect(screen.getByText("ORDER REPLACED")).toBeInTheDocument();
    expect(screen.getByText("Corrected specification")).toBeInTheDocument();
    expect(getReplacementChain).toHaveBeenCalledWith("order-2");
  });
});
