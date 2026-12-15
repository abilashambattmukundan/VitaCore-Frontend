import { apiGet, apiPost } from "../../../app/api/api-client";

export type WorkforceContext = { organizationId: string; branchId: string };
export type WorkforceStaff = {
  id: string; externalIdentityId: string; employeeNumber: string; displayName: string;
  jobTitle: string; employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "TEMPORARY";
  joinedOn: string; statusCode: "ACTIVE" | "ON_LEAVE" | "INACTIVE";
};
export type WorkforceOrganizationUser = {
  membershipId: string; identityId: string; displayName: string | null; email: string | null;
  isActive: boolean; roleCode: string; roleName: string;
  branches: { branchId: string; branchName: string; branchCode: string }[];
};
export type ShiftTemplate = {
  id: string; shiftCode: string; displayName: string; startsAt: string;
  endsAt: string; departmentCode: string | null; isActive: boolean;
};
export type ShiftAssignment = {
  id: string; staffProfileId: string; shiftTemplateId: string;
  shiftDate: string; statusCode: "SCHEDULED" | "CANCELLED"; version: number;
};
export type AttendanceRecord = {
  id: string; staffProfileId: string; shiftAssignmentId: string; attendanceDate: string;
  statusCode: "PRESENT" | "LATE" | "ABSENT"; sourceCode: "MANUAL";
  checkedInAtUtc: string; checkedOutAtUtc: string | null; version: number;
};
export type WorkforceLeaveRequest = {
  id: string; staffProfileId: string; leaveTypeCode: string; startsOn: string; endsOn: string;
  reason: string; statusCode: "PENDING" | "APPROVED" | "REJECTED";
  requestedAtUtc: string; reviewedByIdentityId: string | null; reviewedAtUtc: string | null;
  reviewReason: string | null; version: number;
};
export type CreateStaffInput = {
  externalIdentityId: string; employeeNumber: string; displayName: string; jobTitle: string;
  employmentType: WorkforceStaff["employmentType"]; joinedOn: string;
};
export type CreateShiftInput = {
  shiftCode: string; displayName: string; startsAt: string; endsAt: string; departmentCode?: string | null;
};
const root = (organizationId: string) => `organizations/${encodeURIComponent(organizationId)}`;

export function createWorkforceApi(context: WorkforceContext) {
  if (!context.organizationId.trim() || !context.branchId.trim())
    throw new Error("An authorized organization and branch context are required.");
  const base = `${root(context.organizationId)}/workforce`;
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };
  return {
    listStaff: (signal?: AbortSignal) => apiGet<WorkforceStaff[]>(`${base}/staff`, signal, headers),
    createStaff: (input: CreateStaffInput, signal?: AbortSignal) => apiPost<WorkforceStaff>(`${base}/staff`, input, signal, headers),
    listOrganizationUsers: (signal?: AbortSignal) => apiGet<WorkforceOrganizationUser[]>(`${root(context.organizationId)}/users/`, signal, headers),
    listShifts: (signal?: AbortSignal) => apiGet<ShiftTemplate[]>(`${base}/shifts`, signal, headers),
    createShift: (input: CreateShiftInput, signal?: AbortSignal) => apiPost<ShiftTemplate>(`${base}/shifts`, input, signal, headers),
    listAssignments: (from?: string, to?: string, signal?: AbortSignal) => {
      const query = new URLSearchParams();
      if (from) query.set("from", from);
      if (to) query.set("to", to);
      const suffix = query.size ? `?${query.toString()}` : "";
      return apiGet<ShiftAssignment[]>(`${base}/assignments${suffix}`, signal, headers);
    },
    createAssignment: (input: { staffProfileId: string; shiftTemplateId: string; shiftDate: string }, signal?: AbortSignal) =>
      apiPost<ShiftAssignment>(`${base}/assignments`, input, signal, headers),
    cancelAssignment: (id: string, reason: string, signal?: AbortSignal) =>
      apiPost<ShiftAssignment>(`${base}/assignments/${encodeURIComponent(id)}/cancel`, { reason }, signal, headers),
    listAttendance: (date?: string, signal?: AbortSignal) => {
      const suffix = date ? `?date=${encodeURIComponent(date)}` : "";
      return apiGet<AttendanceRecord[]>(`${base}/attendance${suffix}`, signal, headers);
    },
    checkIn: (shiftAssignmentId: string, attendanceDate: string, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<AttendanceRecord>(`${base}/attendance/check-in`, { shiftAssignmentId, attendanceDate }, signal,
        { ...headers, "Idempotency-Key": idempotencyKey }),
    checkOut: (id: string, signal?: AbortSignal) =>
      apiPost<AttendanceRecord>(`${base}/attendance/${encodeURIComponent(id)}/check-out`, {}, signal, headers),
    listLeaveRequests: (signal?: AbortSignal) => apiGet<WorkforceLeaveRequest[]>(`${base}/leave-requests`, signal, headers),
    createLeaveRequest: (input: { staffProfileId: string; leaveTypeCode: string; startsOn: string; endsOn: string; reason: string }, signal?: AbortSignal) =>
      apiPost<WorkforceLeaveRequest>(`${base}/leave-requests`, input, signal, headers),
    reviewLeaveRequest: (id: string, approve: boolean, reason: string, signal?: AbortSignal) =>
      apiPost<WorkforceLeaveRequest>(`${base}/leave-requests/${encodeURIComponent(id)}/review`, { approve, reason }, signal, headers),
  };
}
