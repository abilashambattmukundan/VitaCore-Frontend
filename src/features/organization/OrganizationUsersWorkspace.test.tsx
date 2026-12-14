import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { organizationUsersApi } from "./organization-users-api";
const fetchMock = vi.fn();
describe("organization user API", () => {
  beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal("fetch", fetchMock); fetchMock.mockResolvedValue(new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } })); });
  afterEach(() => vi.unstubAllGlobals());
  it("loads users and roles using the documented organization routes", async () => {
    await organizationUsersApi.list("org-1");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-1/users/", expect.objectContaining({ method: "GET" }));
    await organizationUsersApi.roles("org-1");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-1/users/roles", expect.objectContaining({ method: "GET" }));
  });
  it("creates memberships using the verified issuer tenant and oid", async () => {
    await organizationUsersApi.create("org-1", { issuerTenantId: "tenant-1", subjectObjectId: "oid-1", displayName: "Nurse", email: "nurse@example.invalid", roleId: "role-1", branchIds: ["branch-1"] });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ issuerTenantId: "tenant-1", subjectObjectId: "oid-1", roleId: "role-1" });
  });
  it("uses backend membership lifecycle routes", async () => {
    await organizationUsersApi.setStatus("org-1", "membership-1", false);
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-1/users/memberships/membership-1/status", expect.objectContaining({ method: "PATCH", body: JSON.stringify({ isActive: false }) }));
    await organizationUsersApi.changeRole("org-1", "membership-1", "role-2");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-1/users/memberships/membership-1/role", expect.objectContaining({ method: "PATCH" }));
  });
  it("grants and revokes branch access using the documented routes", async () => {
    await organizationUsersApi.grantBranch("org-1", "membership-1", "branch-2");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-1/users/memberships/membership-1/branches/branch-2", expect.objectContaining({ method: "PUT" }));
    await organizationUsersApi.revokeBranch("org-1", "membership-1", "branch-2");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-1/users/memberships/membership-1/branches/branch-2", expect.objectContaining({ method: "DELETE" }));
  });
});
