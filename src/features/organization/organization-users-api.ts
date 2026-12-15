import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "../../app/api/api-client";
export interface OrganizationUserBranch { branchId: string; branchName: string; branchCode: string }
export interface OrganizationUser {
  membershipId: string; identityId: string; displayName: string | null; email: string | null;
  isActive: boolean; roleId: string; roleCode: string; roleName: string; branches: OrganizationUserBranch[];
}
export interface OrganizationRole { id: string; code: string; name: string }
export interface CreateOrganizationUserInput {
  issuerTenantId: string; subjectObjectId: string; displayName: string; email: string; roleId: string; branchIds: string[];
}
const root = (organizationId: string) => `organizations/${encodeURIComponent(organizationId)}/users`;
export const organizationUsersApi = {
  list: (organizationId: string, signal?: AbortSignal) => apiGet<OrganizationUser[]>(`${root(organizationId)}/`, signal),
  roles: (organizationId: string, signal?: AbortSignal) => apiGet<OrganizationRole[]>(`${root(organizationId)}/roles`, signal),
  create: (organizationId: string, input: CreateOrganizationUserInput) => apiPost<{ membershipId: string; identityId: string }>(`${root(organizationId)}/`, input),
  setStatus: (organizationId: string, membershipId: string, isActive: boolean) => apiPatch<void>(`${root(organizationId)}/memberships/${encodeURIComponent(membershipId)}/status`, { isActive }),
  changeRole: (organizationId: string, membershipId: string, roleId: string) => apiPatch<void>(`${root(organizationId)}/memberships/${encodeURIComponent(membershipId)}/role`, { roleId }),
  grantBranch: (organizationId: string, membershipId: string, branchId: string) => apiPut<void>(`${root(organizationId)}/memberships/${encodeURIComponent(membershipId)}/branches/${encodeURIComponent(branchId)}`, {}),
  revokeBranch: (organizationId: string, membershipId: string, branchId: string) => apiDelete<void>(`${root(organizationId)}/memberships/${encodeURIComponent(membershipId)}/branches/${encodeURIComponent(branchId)}`),
};
