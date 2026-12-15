import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { WorkforceWorkspace } from "./WorkforceWorkspace";

const mocks = vi.hoisted(() => ({
  auth: {
    selectedOrganization: { organizationId: "org-1", permissions: [] as string[] },
    selectedBranch: { branchId: "branch-1" },
  },
  api: {
    listStaff: vi.fn(), listOrganizationUsers: vi.fn(), listShifts: vi.fn(),
    listAssignments: vi.fn(), listAttendance: vi.fn(), listLeaveRequests: vi.fn(),
    createStaff: vi.fn(), createShift: vi.fn(), createAssignment: vi.fn(),
    cancelAssignment: vi.fn(), checkIn: vi.fn(), checkOut: vi.fn(),
    createLeaveRequest: vi.fn(), reviewLeaveRequest: vi.fn(),
  },
}));

vi.mock("../auth/auth-context", () => ({ useAuth: () => mocks.auth }));
vi.mock("./providers/workforce-provider", () => ({ createWorkforceApi: () => mocks.api }));

const staff = {
  id: "staff-1", externalIdentityId: "identity-1", employeeNumber: "EMP-001",
  displayName: "Maya Thomas", jobTitle: "Registered Nurse", employmentType: "FULL_TIME",
  joinedOn: "2024-01-01", statusCode: "ACTIVE",
};

describe("WorkforceWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.selectedOrganization.permissions = [
      "STAFF.READ", "STAFF.MANAGE", "IDENTITY.USER_READ",
      "SHIFT.READ", "SHIFT.MANAGE", "ATTENDANCE.READ", "ATTENDANCE.MANAGE",
      "WORKFORCE.LEAVE_REVIEW",
    ];
    mocks.api.listStaff.mockResolvedValue([staff]);
    mocks.api.listOrganizationUsers.mockResolvedValue([]);
    mocks.api.listShifts.mockResolvedValue([]);
    mocks.api.listAssignments.mockResolvedValue([]);
    mocks.api.listAttendance.mockResolvedValue([]);
    mocks.api.listLeaveRequests.mockResolvedValue([]);
  });

  it("loads branch workforce records without demo staff data", async () => {
    render(<WorkforceWorkspace />);
    expect(await screen.findByText("Maya Thomas")).toBeInTheDocument();
    expect(screen.getByText("Live branch records")).toBeInTheDocument();
    expect(screen.queryByText(/illustrative staff|fictional staff|preview data/i)).not.toBeInTheDocument();
    expect(mocks.api.listStaff).toHaveBeenCalled();
    expect(mocks.api.listShifts).toHaveBeenCalled();
    expect(mocks.api.listAttendance).toHaveBeenCalled();
  });

  it("does not request staff data without staff-read permission", async () => {
    mocks.auth.selectedOrganization.permissions = ["SHIFT.READ"];
    render(<WorkforceWorkspace />);
    await waitFor(() => expect(mocks.api.listShifts).toHaveBeenCalled());
    expect(mocks.api.listStaff).not.toHaveBeenCalled();
    expect(mocks.api.listOrganizationUsers).not.toHaveBeenCalled();
  });
});
