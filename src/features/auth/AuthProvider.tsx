import { BrowserCacheLocation, InteractionRequiredAuthError, PublicClientApplication } from "@azure/msal-browser";
import type { AccountInfo, AuthenticationResult } from "@azure/msal-browser";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { apiGet, clearApiRequestContext, configureApiRequestContext } from "../../app/api/api-client";

export interface IdentityBranch { branchId: string; name: string; code: string }
export interface IdentityOrganization {
  organizationId: string; name: string; slug: string; membershipId: string;
  roleCode: string; roleName: string; permissions: string[]; branches: IdentityBranch[];
}
export interface IdentityMeResponse {
  identityId: string; issuerTenantId: string; displayName: string | null; email: string | null;
  organizations: IdentityOrganization[]; selectedOrganizationId: string | null; selectedBranchId: string | null;
}
type AuthStatus = "initializing" | "unconfigured" | "signed-out" | "loading-identity" | "authenticated" | "error";
export interface AuthContextValue {
  status: AuthStatus; account: AccountInfo | null; identity: IdentityMeResponse | null;
  selectedOrganization: IdentityOrganization | null; selectedBranch: IdentityBranch | null;
  error: string | null; isConfigured: boolean; signIn: () => Promise<void>; signOut: () => Promise<void>;
  retryIdentity: () => Promise<void>; selectOrganization: (id: string) => void; selectBranch: (id: string) => void;
}
const clientId = import.meta.env.VITE_ENTRA_CLIENT_ID?.trim() ?? "";
const tenantId = import.meta.env.VITE_ENTRA_TENANT_ID?.trim() ?? "";
const apiScope = import.meta.env.VITE_ENTRA_API_SCOPE?.trim() ?? "";
const isConfigured = Boolean(clientId && tenantId && apiScope);
let client: PublicClientApplication | null = null;
let initialization: Promise<void> | null = null;
let redirectResult: Promise<AuthenticationResult | null> | null = null;
function getClient() {
  if (!isConfigured) throw new Error("Microsoft Entra authentication is not configured.");
  client ??= new PublicClientApplication({
    auth: { clientId, authority: `https://login.microsoftonline.com/${tenantId}`,
      redirectUri: import.meta.env.VITE_ENTRA_REDIRECT_URI || window.location.origin,
      postLogoutRedirectUri: window.location.origin },
    cache: { cacheLocation: BrowserCacheLocation.SessionStorage, storeAuthStateInCookie: false },
  });
  return client;
}
async function initialize(instance: PublicClientApplication) {
  initialization ??= instance.initialize();
  await initialization;
}
async function resolveRedirect(instance: PublicClientApplication) {
  redirectResult ??= instance.handleRedirectPromise();
  return redirectResult;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("initializing");
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [identity, setIdentity] = useState<IdentityMeResponse | null>(null);
  const [selectedOrganizationId, setSelectedOrganizationId] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const acquireAccessToken = useCallback(async (target: AccountInfo) => {
    const instance = getClient();
    try {
      const result = await instance.acquireTokenSilent({ account: target, scopes: [apiScope] });
      return result.accessToken;
    } catch (reason) {
      if (reason instanceof InteractionRequiredAuthError) {
        await instance.acquireTokenRedirect({ account: target, scopes: [apiScope] });
      }
      throw reason;
    }
  }, []);

  const loadIdentity = useCallback(async (target: AccountInfo) => {
    setStatus("loading-identity");
    setError(null);
    configureApiRequestContext({ getAccessToken: () => acquireAccessToken(target) });
    try {
      const result = await apiGet<IdentityMeResponse>("identity/me");
      setIdentity(result);
      const orgId = result.selectedOrganizationId ?? (result.organizations.length === 1 ? result.organizations[0].organizationId : "");
      const org = result.organizations.find(item => item.organizationId === orgId);
      setSelectedOrganizationId(orgId);
      setSelectedBranchId(result.selectedBranchId ?? org?.branches[0]?.branchId ?? "");
      setStatus("authenticated");
    } catch (reason) {
      setIdentity(null);
      setStatus("error");
      setError(reason instanceof Error ? reason.message : "Unable to load your verified VitaCore identity.");
    }
  }, [acquireAccessToken]);

  useEffect(() => {
    let active = true;
    if (!isConfigured) {
      setStatus("unconfigured");
      return () => { active = false; };
    }
    void (async () => {
      try {
        const instance = getClient();
        await initialize(instance);
        const result = await resolveRedirect(instance);
        const current = result?.account ?? instance.getActiveAccount() ?? instance.getAllAccounts()[0] ?? null;
        if (!active) return;
        if (!current) { setStatus("signed-out"); return; }
        instance.setActiveAccount(current);
        setAccount(current);
        await loadIdentity(current);
      } catch (reason) {
        if (!active) return;
        setStatus("error");
        setError(reason instanceof Error ? reason.message : "Authentication initialization failed.");
      }
    })();
    return () => { active = false; };
  }, [loadIdentity]);

  useEffect(() => {
    if (!account || status !== "authenticated") return;
    configureApiRequestContext({
      getAccessToken: () => acquireAccessToken(account),
      organizationId: selectedOrganizationId || undefined,
      branchId: selectedBranchId || undefined,
    });
  }, [account, status, selectedOrganizationId, selectedBranchId, acquireAccessToken]);

  const signIn = useCallback(async () => {
    const instance = getClient();
    await initialize(instance);
    await instance.loginRedirect({ scopes: [apiScope], prompt: "select_account" });
  }, []);
  const signOut = useCallback(async () => {
    clearApiRequestContext();
    await getClient().logoutRedirect({ account: account ?? undefined });
  }, [account]);
  const retryIdentity = useCallback(async () => { if (account) await loadIdentity(account); }, [account, loadIdentity]);
  const selectOrganization = useCallback((id: string) => {
    const org = identity?.organizations.find(item => item.organizationId === id);
    setSelectedOrganizationId(id);
    setSelectedBranchId(org?.branches[0]?.branchId ?? "");
  }, [identity]);
  const selectBranch = useCallback((id: string) => setSelectedBranchId(id), []);
  const selectedOrganization = identity?.organizations.find(item => item.organizationId === selectedOrganizationId) ?? null;
  const selectedBranch = selectedOrganization?.branches.find(item => item.branchId === selectedBranchId) ?? null;
  const value = useMemo<AuthContextValue>(() => ({
    status, account, identity, selectedOrganization, selectedBranch, error, isConfigured,
    signIn, signOut, retryIdentity, selectOrganization, selectBranch,
  }), [status, account, identity, selectedOrganization, selectedBranch, error, signIn, signOut, retryIdentity, selectOrganization, selectBranch]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
