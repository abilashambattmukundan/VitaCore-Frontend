import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthContext, type AuthContextValue } from "../auth/auth-context";
import { ClinicalWorkspace } from "./ClinicalWorkspace";

const auth: AuthContextValue = {
  status: "authenticated", account: null, identity: null, selectedOrganization: null,
  selectedBranch: null, error: null, isConfigured: true,
  signIn: async () => {}, signOut: async () => {}, retryIdentity: async () => {},
  selectOrganization: () => {}, selectBranch: () => {},
};

describe("ClinicalWorkspace", () => {
  it("requires an authorized organization and branch before exposing clinical data", () => {
    render(<AuthContext.Provider value={auth}><ClinicalWorkspace /></AuthContext.Provider>);
    expect(screen.getByText(/Select an authorized organization and branch/i)).toBeInTheDocument();
  });

  it("denies clinical record access when the effective identity lacks clinical read permission", () => {
    const value = { ...auth, selectedOrganization: {
      organizationId: "org-1", name: "Clinic", slug: "clinic", membershipId: "member-1",
      roleCode: "CLINIC_MEMBER", roleName: "Clinic member", permissions: [], branches: [{ branchId: "branch-1", name: "Main", code: "MAIN" }],
    }, selectedBranch: { branchId: "branch-1", name: "Main", code: "MAIN" } };
    render(<AuthContext.Provider value={value}><ClinicalWorkspace /></AuthContext.Provider>);
    expect(screen.getByText(/does not have permission to read clinical records/i)).toBeInTheDocument();
  });
});
