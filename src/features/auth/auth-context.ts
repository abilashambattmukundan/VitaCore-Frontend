import { createContext, useContext } from "react";
import type { AccountInfo } from "@azure/msal-browser";
export interface IdentityBranch { branchId: string; name: string; code: string }
export interface IdentityOrganization {
  organizationId: string; name: string; slug: string; membershipId: string;
  roleCode: string; roleName: string; permissions: string[]; branches: IdentityBranch[];
}
export interface IdentityMeResponse {
  identityId: string; issuerTenantId: string; displayName: string | null; email: string | null;
  organizations: IdentityOrganization[]; selectedOrganizationId: string | null; selectedBranchId: string | null;
}
export type AuthStatus = "initializing" | "unconfigured" | "signed-out" | "loading-identity" | "authenticated" | "error";
export interface AuthContextValue {
  status: AuthStatus; account: AccountInfo | null; identity: IdentityMeResponse | null;
  selectedOrganization: IdentityOrganization | null; selectedBranch: IdentityBranch | null;
  error: string | null; isConfigured: boolean; signIn: () => Promise<void>; signOut: () => Promise<void>;
  retryIdentity: () => Promise<void>; selectOrganization: (id: string) => void; selectBranch: (id: string) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
