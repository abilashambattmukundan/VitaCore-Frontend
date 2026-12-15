import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet, apiPost } from "../../../app/api/api-client";
import { createWorkforceApi } from "./workforce-provider";

vi.mock("../../../app/api/api-client", () => ({
  apiGet: vi.fn(), apiPost: vi.fn(),
}));

const context = { organizationId: "org-1", branchId: "branch-1" };

describe("workforce provider", () => {
  beforeEach(() => vi.clearAllMocks());

  it("requires a selected organization and branch", () => {
    expect(() => createWorkforceApi({ organizationId: "", branchId: "branch-1" })).toThrow();
    expect(() => createWorkforceApi({ organizationId: "org-1", branchId: "" })).toThrow();
  });

  it("loads branch-scoped staff and shift records through the central API client", () => {
    const api = createWorkforceApi(context);
    api.listStaff();
    api.listShifts();
    api.listAssignments("2026-12-15", "2026-12-31");
    expect(apiGet).toHaveBeenNthCalledWith(1, "organizations/org-1/workforce/staff", undefined, {
      "X-Organization-Id": "org-1", "X-Branch-Id": "branch-1",
    });
    expect(apiGet).toHaveBeenNthCalledWith(2, "organizations/org-1/workforce/shifts", undefined, expect.any(Object));
    expect(apiGet).toHaveBeenNthCalledWith(3,
      "organizations/org-1/workforce/assignments?from=2026-12-15&to=2026-12-31",
      undefined, expect.any(Object));
  });

  it("sends an idempotency key for manual attendance check-in", () => {
    const api = createWorkforceApi(context);
    api.checkIn("assignment-1", "2026-12-15", "attendance-key");
    expect(apiPost).toHaveBeenCalledWith(
      "organizations/org-1/workforce/attendance/check-in",
      { shiftAssignmentId: "assignment-1", attendanceDate: "2026-12-15" },
      undefined,
      { "X-Organization-Id": "org-1", "X-Branch-Id": "branch-1", "Idempotency-Key": "attendance-key" },
    );
  });

  it("requires a documented reason when reviewing leave", () => {
    const api = createWorkforceApi(context);
    api.reviewLeaveRequest("leave-1", false, "Roster coverage unavailable");
    expect(apiPost).toHaveBeenCalledWith(
      "organizations/org-1/workforce/leave-requests/leave-1/review",
      { approve: false, reason: "Roster coverage unavailable" },
      undefined,
      { "X-Organization-Id": "org-1", "X-Branch-Id": "branch-1" },
    );
  });
});
