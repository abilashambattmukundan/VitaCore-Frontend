import { apiDelete, apiGet, apiPost } from "../../../app/api/api-client";

export type ClinicalDepartment = {
  id: string; organizationId: string; branchId: string; departmentCode: string;
  displayName: string; isActive: boolean; createdByIdentityId: string;
  createdAtUtc: string; updatedAtUtc: string | null;
};
export type ClinicalDepartmentMembership = {
  id: string; departmentId: string; externalIdentityId: string; isActive: boolean;
  grantedByIdentityId: string; grantedAtUtc: string; revokedByIdentityId?: string | null;
  revokedAtUtc?: string | null;
};
export type DepartmentQueueItem = {
  id: string; patientId: string; encounterId: string; orderNumber: string;
  categoryCode: string; display: string; priorityCode: string; departmentCode: string;
  statusCode: string; requestedByIdentityId: string; assignedToIdentityId: string | null;
  createdAtUtc: string; submittedAtUtc: string | null; acceptedAtUtc: string | null;
  startedAtUtc: string | null; version: number;
};
type Context = { organizationId: string; branchId: string };

export function createClinicalDepartmentsApi(context: Context) {
  if (!context.organizationId.trim() || !context.branchId.trim())
    throw new Error("An authorized organization and branch context are required.");
  const root = `organizations/${encodeURIComponent(context.organizationId)}/departments`;
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };
  const get = <T,>(path: string) => apiGet<T>(path, undefined, headers);
  const post = <T,>(path: string, body: unknown) => apiPost<T>(path, body, undefined, headers);
  const del = <T,>(path: string) => apiDelete<T>(path, undefined, headers);
  return {
    list: () => get<ClinicalDepartment[]>(root),
    listMine: () => get<ClinicalDepartment[]>(`${root}/my`),
    create: (departmentCode: string, displayName: string) =>
      post<ClinicalDepartment>(root, { departmentCode, displayName }),
    listMemberships: (departmentId: string) =>
      get<ClinicalDepartmentMembership[]>(`${root}/${encodeURIComponent(departmentId)}/memberships`),
    grantMembership: (departmentId: string, externalIdentityId: string) =>
      post<ClinicalDepartmentMembership>(`${root}/${encodeURIComponent(departmentId)}/memberships`, { externalIdentityId }),
    revokeMembership: (departmentId: string, membershipId: string) =>
      del<ClinicalDepartmentMembership>(`${root}/${encodeURIComponent(departmentId)}/memberships/${encodeURIComponent(membershipId)}`),
    queue: (departmentId: string, status?: string) =>
      get<{ department: ClinicalDepartment; items: DepartmentQueueItem[] }>(
        `${root}/${encodeURIComponent(departmentId)}/queue${status ? `?status=${encodeURIComponent(status)}` : ""}`),
  };
}
