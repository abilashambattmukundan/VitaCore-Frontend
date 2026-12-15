import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Plus, RefreshCw, Search, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import type { OrganizationRole, OrganizationUser } from "./organization-users-api";
import { organizationUsersApi } from "./organization-users-api";

export function OrganizationUsersWorkspace() {
  const { identity, selectedOrganization } = useAuth();
  const [users, setUsers] = useState<OrganizationUser[]>([]);
  const [roles, setRoles] = useState<OrganizationRole[]>([]);
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [subjectObjectId, setSubjectObjectId] = useState("");
  const [roleId, setRoleId] = useState("");
  const [branchIds, setBranchIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const organizationId = selectedOrganization?.organizationId ?? "";
  const canRead = selectedOrganization?.permissions.includes("IDENTITY.USER_READ") || selectedOrganization?.permissions.includes("IDENTITY.USER_MANAGE") || false;
  const canManage = selectedOrganization?.permissions.includes("IDENTITY.USER_MANAGE") ?? false;

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!organizationId || !canRead) { setLoading(false); return; }
    setLoading(true); setError(null);
    try {
      const [rows, roleRows] = await Promise.all([
        organizationUsersApi.list(organizationId, signal),
        organizationUsersApi.roles(organizationId, signal),
      ]);
      setUsers(rows); setRoles(roleRows);
      setRoleId(current => roleRows.some(role => role.id === current) ? current : roleRows[0]?.id || "");
    } catch (reason) {
      if (!signal?.aborted) setError(reason instanceof Error ? reason.message : "Unable to load organization users.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [organizationId, canRead]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const filteredUsers = useMemo(() => users.filter(user =>
    `${user.displayName ?? ""} ${user.email ?? ""} ${user.roleName}`.toLowerCase().includes(query.toLowerCase())
  ), [users, query]);

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId || !identity || !roleId || !subjectObjectId.trim()) return;
    setSaving(true); setError(null);
    try {
      await organizationUsersApi.create(organizationId, {
        issuerTenantId: identity.issuerTenantId, subjectObjectId: subjectObjectId.trim(),
        displayName: displayName.trim(), email: email.trim(), roleId, branchIds,
      });
      setDisplayName(""); setEmail(""); setSubjectObjectId(""); setBranchIds([]);
      setShowCreate(false);
      setNotice("Organization membership created. The user must sign in through the configured identity provider.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create organization membership.");
    } finally { setSaving(false); }
  }

  async function changeRole(user: OrganizationUser, nextRoleId: string) {
    if (!organizationId || !canManage || nextRoleId === user.roleId) return;
    try { await organizationUsersApi.changeRole(organizationId, user.membershipId, nextRoleId); setNotice("User role updated."); await load(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update role."); }
  }
  async function changeStatus(user: OrganizationUser) {
    if (!organizationId || !canManage) return;
    try { await organizationUsersApi.setStatus(organizationId, user.membershipId, !user.isActive); setNotice("Membership status updated."); await load(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update membership status."); }
  }
  async function toggleBranch(user: OrganizationUser, branchId: string) {
    if (!organizationId || !canManage) return;
    const granted = user.branches.some(branch => branch.branchId === branchId);
    try {
      if (granted) await organizationUsersApi.revokeBranch(organizationId, user.membershipId, branchId);
      else await organizationUsersApi.grantBranch(organizationId, user.membershipId, branchId);
      setNotice("Branch access updated."); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update branch access."); }
  }

  if (!selectedOrganization) return <div className="org-users-page"><div className="org-users-empty">Select an organization to manage its users.</div></div>;
  if (!canRead) return <div className="org-users-page"><div className="org-users-error" role="alert">You do not have permission to view organization memberships.</div></div>;

  return <div className="org-users-page">
    <header className="org-users-heading">
      <div><span className="section-kicker">IDENTITY & ACCESS</span><h1>Organization users</h1><p>Manage memberships, roles and permitted branches for {selectedOrganization.name}.</p></div>
      {canManage && <button className="button button-primary" onClick={() => setShowCreate(value => !value)}><Plus size={16}/>{showCreate ? "Close form" : "Add user"}</button>}
    </header>
    <div className="identity-badge"><ShieldCheck size={17}/><span>Access is enforced by the API using your verified identity and effective organization permissions.</span></div>
    {notice && <p role="status" className="patient-notice">{notice}</p>}
    {error && <div className="org-users-error" role="alert">{error}</div>}
    {showCreate && canManage && <form className="org-users-form" onSubmit={createUser}>
      <label>Full name<input value={displayName} onChange={event => setDisplayName(event.target.value)} required maxLength={160}/></label>
      <label>Email (display only)<input type="email" value={email} onChange={event => setEmail(event.target.value)} maxLength={254}/></label>
      <label className="wide">Microsoft Entra object ID (oid)<input value={subjectObjectId} onChange={event => setSubjectObjectId(event.target.value)} required placeholder="Existing identity's object ID" autoComplete="off"/></label>
      <label>Organization role<select value={roleId} onChange={event => setRoleId(event.target.value)} required>{roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
      <div className="wide"><span className="section-kicker">INITIAL BRANCH ACCESS</span><div className="org-users-branch-picker">{selectedOrganization.branches.map(branch => <label key={branch.branchId}><input type="checkbox" checked={branchIds.includes(branch.branchId)} onChange={event => setBranchIds(current => event.target.checked ? [...current, branch.branchId] : current.filter(id => id !== branch.branchId))}/>{branch.name}</label>)}</div></div>
      <p className="wide auth-footnote">This creates a VitaCore membership for an existing identity in your verified identity-provider tenant. It does not create an identity-provider account or send an invitation. Email is never an authorization identifier.</p>
      <div className="wide"><button className="button button-primary" type="submit" disabled={saving || !roleId || !subjectObjectId.trim()}>{saving ? "Creating…" : "Create membership"}</button></div>
    </form>}
    <div className="org-users-toolbar"><label className="org-users-search"><Search size={15}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search users or roles" aria-label="Search organization users"/></label><button className="button button-quiet" onClick={() => void load()} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
    {loading ? <div className="org-users-empty" role="status">Loading organization memberships…</div> : filteredUsers.length === 0 ? <div className="org-users-empty"><Users size={24}/><p>No organization users found.</p></div> : <table className="org-users-table">
      <thead><tr><th>User</th><th>Role</th><th>Branch access</th><th>Status</th></tr></thead>
      <tbody>{filteredUsers.map(user => <tr key={user.membershipId}>
        <td><strong>{user.displayName || "Unnamed identity"}</strong><small>{user.email || user.identityId}</small></td>
        <td>{canManage ? <select aria-label={`Role for ${user.displayName ?? user.identityId}`} value={user.roleId} onChange={event => void changeRole(user, event.target.value)}>{roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}</select> : <strong>{user.roleName}</strong>}</td>
        <td><div className="org-users-branches">{user.branches.map(branch => <span className="org-users-branch" key={branch.branchId}>{branch.branchName}</span>)}{user.branches.length === 0 && <small>No active branch grants</small>}</div>{canManage && <div className="org-users-branch-picker">{selectedOrganization.branches.map(branch => <label key={branch.branchId}><input type="checkbox" aria-label={`${branch.name} access for ${user.displayName ?? user.identityId}`} checked={user.branches.some(item => item.branchId === branch.branchId)} onChange={() => void toggleBranch(user, branch.branchId)}/>{branch.code}</label>)}</div>}</td>
        <td>{canManage ? <button className={user.isActive ? "org-users-status" : "org-users-status inactive"} onClick={() => void changeStatus(user)}>{user.isActive ? "Active · Deactivate" : "Inactive · Activate"}</button> : <span>{user.isActive ? "Active" : "Inactive"}</span>}</td>
      </tr>)}</tbody>
    </table>}
  </div>;
}
