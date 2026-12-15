import { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, Plus, RefreshCw, Users } from "lucide-react";
import { createClinicalDepartmentsApi, type ClinicalDepartment, type ClinicalDepartmentMembership, type DepartmentQueueItem } from "./providers/clinical-departments-api";

type Props = { organizationId: string; branchId: string; permissions: string[] };

export function ClinicalDepartmentWorkspace({ organizationId, branchId, permissions }: Props) {
  const api = useMemo(() => createClinicalDepartmentsApi({ organizationId, branchId }), [organizationId, branchId]);
  const canRead = permissions.some(x => ["DEPARTMENT.READ", "DEPARTMENT.MANAGE", "ORDER.DEPARTMENT_QUEUE_READ"].includes(x));
  const canManage = permissions.includes("DEPARTMENT.MANAGE");
  const canListAll = permissions.some(x => ["DEPARTMENT.READ", "DEPARTMENT.MANAGE"].includes(x));
  const canQueue = permissions.includes("ORDER.DEPARTMENT_QUEUE_READ");
  const [departments, setDepartments] = useState<ClinicalDepartment[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [memberships, setMemberships] = useState<ClinicalDepartmentMembership[]>([]);
  const [queue, setQueue] = useState<DepartmentQueueItem[]>([]);
  const [departmentCode, setDepartmentCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [memberIdentity, setMemberIdentity] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    if (!canRead) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const rows = await (canListAll ? api.list() : api.listMine());
      setDepartments(rows);
      setSelectedId(current => rows.some(x => x.id === current) ? current : rows[0]?.id ?? "");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load clinical departments."); }
    finally { setLoading(false); }
  }, [api, canRead, canListAll]);

  const loadDepartmentData = useCallback(async () => {
    if (!selectedId) { setMemberships([]); setQueue([]); return; }
    try {
      const [memberRows, queueResponse] = await Promise.all([
        canManage || permissions.includes("DEPARTMENT.READ") ? api.listMemberships(selectedId) : Promise.resolve([]),
        canQueue ? api.queue(selectedId).then(x => x.items) : Promise.resolve([]),
      ]);
      setMemberships(memberRows); setQueue(queueResponse);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load department work."); }
  }, [api, selectedId, canManage, canQueue, permissions]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { void loadDepartmentData(); }, [loadDepartmentData]);

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(message); await load(); await loadDepartmentData(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The department action failed."); }
    finally { setBusy(false); }
  }

  const selected = departments.find(x => x.id === selectedId) ?? null;
  if (!canRead) return <section className="clinical-section"><p className="clinical-empty">Your account does not have permission to access clinical departments or work queues.</p></section>;

  return <section className="clinical-section clinical-form">
    <div className="clinical-section-title"><div><span className="clinical-kicker">CLINICAL OPERATIONS</span><h3>Departments & work queues</h3></div>
      <button className="clinical-refresh" disabled={loading || busy} onClick={() => void load()}><RefreshCw size={14}/></button>
    </div>
    {error && <div className="clinical-notice clinical-error" role="alert">{error}</div>}
    {notice && <div className="clinical-notice">{notice}</div>}
    {canManage && <div className="clinical-create-grid">
      <label>Department code<input value={departmentCode} onChange={e => setDepartmentCode(e.target.value.toUpperCase())} placeholder="LAB"/></label>
      <label>Display name<input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Laboratory"/></label>
      <button disabled={busy || !departmentCode.trim() || !displayName.trim()} onClick={() => void run(async () => {
        const row = await api.create(departmentCode.trim(), displayName.trim());
        setSelectedId(row.id); setDepartmentCode(""); setDisplayName("");
      }, "Clinical department created.")}><Plus size={14}/> Create department</button>
    </div>}
    <div className="clinical-create-grid">
      <label>Active department<select value={selectedId} onChange={e => setSelectedId(e.target.value)}>
        <option value="">Select department</option>{departments.map(x => <option key={x.id} value={x.id}>{x.displayName} ({x.departmentCode})</option>)}
      </select></label>
    </div>
    {selected && <>
      <div className="clinical-encounter-top"><b><Building2 size={15}/> {selected.displayName}</b><span className="encounter-status">{selected.departmentCode}</span></div>
      {canQueue && <div className="clinical-section">
        <div className="clinical-section-title"><div><span className="clinical-kicker">ASSIGNED WORK</span><h3>Department queue</h3></div></div>
        <div className="clinical-record-list">{queue.map(item => <article key={item.id}>
          <div className="clinical-encounter-top"><b>{item.display}</b><span className="encounter-status">{item.statusCode.replaceAll("_"," ")}</span></div>
          <strong>{item.orderNumber} · {item.categoryCode} · {item.priorityCode}</strong>
          <small>Patient {item.patientId} · {item.createdAtUtc ? new Date(item.createdAtUtc).toLocaleString() : "Date unavailable"}</small>
        </article>)}{!queue.length && <p className="clinical-empty">No submitted or active orders are waiting in this department queue.</p>}</div>
      </div>}
      {(canManage || permissions.includes("DEPARTMENT.READ")) && <div className="clinical-section">
        <div className="clinical-section-title"><div><span className="clinical-kicker">ACCESS CONTROL</span><h3><Users size={15}/> Department members</h3></div></div>
        {canManage && <div className="clinical-create-grid">
          <label>External identity ID<input value={memberIdentity} onChange={e => setMemberIdentity(e.target.value)} placeholder="Identity GUID"/></label>
          <button disabled={busy || !memberIdentity.trim()} onClick={() => void run(() => api.grantMembership(selected.id, memberIdentity.trim()), "Department membership granted.")}>Grant membership</button>
        </div>}
        <div className="clinical-record-list">{memberships.map(member => <article key={member.id}>
          <div className="clinical-encounter-top"><b>{member.externalIdentityId}</b><span className={"encounter-status " + (member.isActive ? "active" : "inactive")}>{member.isActive ? "ACTIVE" : "REVOKED"}</span></div>
          <small>Granted {new Date(member.grantedAtUtc).toLocaleString()}</small>
          {canManage && member.isActive && <button disabled={busy} onClick={() => void run(() => api.revokeMembership(selected.id, member.id), "Department membership revoked.")}>Revoke access</button>}
        </article>)}{!memberships.length && <p className="clinical-empty">No department members are recorded.</p>}</div>
      </div>}
    </>}
    {!loading && !departments.length && <p className="clinical-empty">No clinical departments are configured for this branch.</p>}
  </section>;
}
