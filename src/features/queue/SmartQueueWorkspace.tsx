import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Check, ChevronRight, Clock3, Pause, Play, Plus, Radio, RefreshCw, Search, ShieldAlert, Ticket, UserCheck, Volume2, X } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import { createPatientCareApi, type PatientSummary } from "../patients/providers/patient-care-api";
import {
  createQueueApi, type QueueDepartment, type QueueEntry, type QueueEvent,
  type QueuePriority, type QueueStatus, type QueueVisitType,
} from "./providers/queue-provider";

type DisplayEntry = QueueEntry & {
  patientName: string; medicalRecordNumber: string; arrival: string;
  statusLabel: string; priorityLabel: string; visitTypeLabel: string;
};
const statusLabels: Record<QueueStatus, string> = {
  WAITING: "Waiting", CALLED: "Called", IN_CONSULTATION: "In consultation",
  PAUSED: "Paused", COMPLETED: "Completed", CANCELLED: "Cancelled",
};
const priorityLabels: Record<QueuePriority, string> = {
  ROUTINE: "Routine", PRIORITY: "Priority", URGENT: "Urgent",
};
const visitTypes: { code: QueueVisitType; label: string }[] = [
  { code: "CONSULTATION", label: "Consultation" }, { code: "FOLLOW_UP", label: "Follow-up" },
  { code: "REVIEW", label: "Review" }, { code: "PROCEDURE_REVIEW", label: "Procedure review" },
  { code: "LABORATORY", label: "Laboratory" }, { code: "IMAGING", label: "Imaging" },
  { code: "EMERGENCY", label: "Emergency" },
];
const statusClass = (value: string) => value.toLowerCase().replaceAll("_", "-");
const getPatientName = (patient?: PatientSummary) =>
  patient ? [patient.preferredName || patient.givenName, patient.familyName].filter(Boolean).join(" ") : "Patient record";
const createIdempotencyKey = () => {
  try {
    const key = globalThis.crypto?.randomUUID?.();
    if (key) return key;
  } catch { /* Fall back when the browser crypto provider is unavailable. */ }
  return `queue-${Date.now()}-${Math.random().toString(36).slice(2, 14)}`;
};

export function SmartQueueWorkspace() {
  const auth = useAuth();
  const organizationId = auth.selectedOrganization?.organizationId ?? "";
  const branchId = auth.selectedBranch?.branchId ?? "";
  const permissions = auth.selectedOrganization?.permissions ?? [];
  const hasPatientRead = permissions.includes("PATIENT.READ");
  const hasDepartmentRead = permissions.includes("DEPARTMENT.READ");
  const canReadQueue = permissions.includes("QUEUE.READ") && hasPatientRead && hasDepartmentRead;
  const canCheckIn = permissions.includes("QUEUE.CHECK_IN") && hasPatientRead && hasDepartmentRead;
  const canCallNext = permissions.includes("QUEUE.CALL_NEXT") && hasPatientRead && hasDepartmentRead;
  const canManageQueue = permissions.includes("QUEUE.MANAGE") && hasPatientRead && hasDepartmentRead;
  const canTriage = permissions.includes("QUEUE.TRIAGE") && hasPatientRead && hasDepartmentRead;

  const api = useMemo(() => organizationId && branchId ? createQueueApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);
  const patientApi = useMemo(() => organizationId && branchId ? createPatientCareApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);

  const [departments, setDepartments] = useState<QueueDepartment[]>([]);
  const [items, setItems] = useState<QueueEntry[]>([]);
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [events, setEvents] = useState<QueueEvent[]>([]);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);
  const [showCheckin, setShowCheckin] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [visitType, setVisitType] = useState<QueueVisitType>("CONSULTATION");
  const [priorityReason, setPriorityReason] = useState("");
  const [statusReason, setStatusReason] = useState("");
  const [showBoard, setShowBoard] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async (signal?: AbortSignal) => {
    if (!api || !canReadQueue || !patientApi) {
      setLoading(false);
      setError("Queue access requires an authorized organization, branch, patient-read and department-read permissions.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [departmentRows, queueRows, patientRows] = await Promise.all([
        api.listDepartments(signal), api.listEntries(signal), patientApi.listPatients(undefined, signal),
      ]);
      setDepartments(departmentRows.filter(x => x.isActive));
      setItems(queueRows);
      setPatients(patientRows);
      setSelected(current => current && queueRows.some(x => x.id === current) ? current : queueRows[0]?.id ?? null);
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "Unable to load the patient queue.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [api, patientApi, canReadQueue]);

  useEffect(() => {
    const controller = new AbortController();
    void loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  const patientMap = useMemo(() => new Map(patients.map(x => [x.id, x])), [patients]);
  const displayItems = useMemo<DisplayEntry[]>(() => items.map(entry => {
    const patient = patientMap.get(entry.patientId);
    return {
      ...entry,
      patientName: getPatientName(patient),
      medicalRecordNumber: patient?.medicalRecordNumber ?? "",
      arrival: new Date(entry.checkedInAtUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      statusLabel: statusLabels[entry.statusCode],
      priorityLabel: priorityLabels[entry.priorityCode],
      visitTypeLabel: visitTypes.find(x => x.code === entry.visitTypeCode)?.label ?? entry.visitTypeCode,
    };
  }), [items, patientMap]);
  const filtered = useMemo(() => displayItems.filter(x =>
    (department === "All" || x.departmentId === department) &&
    (status === "All" || x.statusCode === status) &&
    (priority === "All" || x.priorityCode === priority) &&
    [x.patientName, x.medicalRecordNumber, x.token, x.departmentName, x.departmentCode]
      .join(" ").toLowerCase().includes(query.toLowerCase()),
  ).sort((a, b) => {
    const rank = (p: QueuePriority) => p === "URGENT" ? 0 : p === "PRIORITY" ? 1 : 2;
    return rank(a.priorityCode) - rank(b.priorityCode) || a.checkedInAtUtc.localeCompare(b.checkedInAtUtc);
  }), [displayItems, department, status, priority, query]);

  const active = displayItems.find(x => x.id === selected);
  const waiting = items.filter(x => ["WAITING", "CALLED", "PAUSED"].includes(x.statusCode)).length;
  const currentWaits = items.filter(x => ["WAITING", "CALLED"].includes(x.statusCode));
  const averageWait = Math.round(currentWaits.reduce((sum, x) => sum + x.waitingMinutes, 0) / Math.max(1, currentWaits.length));
  const completed = items.filter(x => x.statusCode === "COMPLETED").length;
  const callHistory = displayItems.filter(x => x.calledAtUtc).sort((a, b) =>
    (b.calledAtUtc ?? "").localeCompare(a.calledAtUtc ?? "")).slice(0, 6);
  const pendingForDepartment = (departmentId: string) => displayItems
    .filter(x => x.departmentId === departmentId && x.statusCode === "WAITING")
    .sort((a, b) => (a.priorityCode === "URGENT" ? 0 : a.priorityCode === "PRIORITY" ? 1 : 2) -
      (b.priorityCode === "URGENT" ? 0 : b.priorityCode === "PRIORITY" ? 1 : 2) ||
      a.checkedInAtUtc.localeCompare(b.checkedInAtUtc))[0];

  const activeId = active?.id;
  useEffect(() => {
    if (!api || !activeId) { setEvents([]); return; }
    const controller = new AbortController();
    void api.listEvents(activeId, controller.signal).then(setEvents).catch(() => {
      if (!controller.signal.aborted) setEvents([]);
    });
    return () => controller.abort();
  }, [api, activeId]);

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await loadAll();
      setToast(success);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Queue action could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  const checkIn = () => {
    if (!api || !patientId || !departmentId) return;
    void run(async () => {
      const created = await api.checkIn({ patientId, departmentId, visitTypeCode: visitType }, createIdempotencyKey());
      setSelected(created.id);
      setShowCheckin(false);
      setPatientId("");
      setDepartmentId("");
      setVisitType("CONSULTATION");
    }, "Patient checked in. The queue token is active.");
  };

  const callNext = () => {
    if (!api) return;
    if (department === "All") {
      setToast("Select a department before calling the next patient.");
      return;
    }
    let noWaitingPatient = false;
    void run(async () => {
      const called = await api.callNext(department);
      if (!called) { noWaitingPatient = true; return; }
      setSelected(called.id);
    }, "Next patient called.").then(() => {
      if (noWaitingPatient) setToast("No waiting patient is available in this department.");
    });
  };

  const updateStatus = (entry: DisplayEntry, statusCode: QueueStatus) => {
    if (!api) return;
    if ((statusCode === "PAUSED" || statusCode === "CANCELLED") && !statusReason.trim()) return;
    void run(async () => {
      await api.updateStatus(entry.id, { statusCode,
        reason: statusCode === "PAUSED" || statusCode === "CANCELLED" ? statusReason.trim() : null });
      setStatusReason("");
    }, `${entry.token} moved to ${statusLabels[statusCode]}.`);
  };

  const updatePriority = (entry: DisplayEntry) => {
    if (!api || !priorityReason.trim()) return;
    void run(async () => {
      await api.updatePriority(entry.id, { priorityCode: entry.priorityCode, reason: priorityReason.trim() });
      setPriorityReason("");
    }, `${entry.token} priority updated.`);
  };

  if (!canReadQueue) return <section className="queue-panel"><div className="queue-empty">Queue access requires QUEUE.READ, PATIENT.READ and DEPARTMENT.READ permissions.</div></section>;

  return <div className="queue-workspace">
    <header className="queue-hero"><div><span className="queue-eyebrow"><i/> PATIENT FLOW CONTROL</span><h1>Every patient, <em>in motion.</em></h1><p>Coordinate walk-in check-in, triage, calling and department handoffs from one branch queue.</p><div className="queue-hero-actions">
      {canCheckIn && <button className="queue-primary" onClick={() => { setShowCheckin(true); setDepartmentId(departments[0]?.id ?? ""); }}><Plus size={15}/> Check in patient</button>}
      {canCallNext && <button className="queue-secondary" disabled={busy || department === "All"} onClick={callNext}><Volume2 size={15}/> Call next patient</button>}
    </div></div><div className="queue-hero-side"><div className="queue-live-orbit"><Activity size={34}/><span>FLOW</span></div><b>Queue control centre</b><small>{loading ? "Refreshing branch queue" : `${departments.length} active departments`}</small></div></header>
    {error && <div className="queue-caution error"><ShieldAlert size={16}/><span>{error}</span><button onClick={() => void loadAll()} aria-label="Retry"><RefreshCw size={14}/></button></div>}
    <section className="queue-kpis"><article><span>Patients in flow</span><b>{waiting.toString().padStart(2, "0")}</b><small>Waiting, called or paused</small></article><article><span>Waiting / called</span><b>{currentWaits.length.toString().padStart(2, "0")}</b><small>Across all departments</small></article><article><span>Average elapsed wait</span><b>{averageWait} <small>min</small></b><small>Observed in current queue</small></article><article><span>Completed visits</span><b>{completed.toString().padStart(2, "0")}</b><small>Completed queue entries</small></article></section>
    <div className="queue-toolbar"><div className="queue-tabs"><button className={!showBoard ? "active" : ""} onClick={() => setShowBoard(false)}>Queue register</button><button className={showBoard ? "active" : ""} onClick={() => setShowBoard(true)}>Department board</button></div><span className="queue-updated"><Radio size={13}/> Connected branch queue</span><button className="queue-refresh" disabled={loading || busy} onClick={() => void loadAll()}><RefreshCw size={13}/> Refresh</button></div>
    {!showBoard ? <div className="queue-columns"><section className="queue-panel"><div className="queue-panel-head"><div><span className="queue-kicker">CURRENT WORKLIST</span><h2>Patient queue</h2><p>Priority and arrival order for active visits.</p></div><span className="queue-result-count">{filtered.length} entries</span></div>
      <div className="queue-filters"><label><Search size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search patient or token"/></label>
        <select value={department} onChange={e => setDepartment(e.target.value)}><option value="All">All departments</option>{departments.map(d => <option key={d.id} value={d.id}>{d.displayName}</option>)}</select>
        <select value={status} onChange={e => setStatus(e.target.value)}><option value="All">All statuses</option>{Object.entries(statusLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select>
        <select value={priority} onChange={e => setPriority(e.target.value)}><option value="All">All priorities</option>{Object.entries(priorityLabels).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select>
      </div>
      <div className="queue-table-wrap"><table className="queue-table"><thead><tr><th>Token / patient</th><th>Department</th><th>Wait</th><th>Priority</th><th>Status</th><th/></tr></thead><tbody>
        {filtered.map(entry => <tr key={entry.id} className={selected === entry.id ? "selected" : ""} onClick={() => setSelected(entry.id)} tabIndex={0} role="button" onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(entry.id); } }}>
          <td><b>{entry.token}</b><small>{entry.patientName} · {entry.medicalRecordNumber}</small></td><td>{entry.departmentName}<small>{entry.visitTypeLabel}</small></td><td>{entry.waitingMinutes} min</td>
          <td><span className={"queue-priority " + entry.priorityCode.toLowerCase()}>{entry.priorityLabel}</span></td>
          <td><span className={"queue-state " + statusClass(entry.statusCode)}>{entry.statusLabel}</span></td><td><ChevronRight size={15}/></td>
        </tr>)}</tbody></table>{loading && <div className="queue-empty">Loading patient queue…</div>}{!loading && filtered.length === 0 && <div className="queue-empty">No queue entries match these filters.</div>}</div>
    </section><aside className="queue-panel queue-detail"><div className="queue-panel-head"><div><span className="queue-kicker">PATIENT FLOW DETAIL</span><h2>{active?.token ?? "Select a patient"}</h2><p>{active?.patientName ?? "Choose an entry to review its workflow."}</p></div><Ticket size={22}/></div>
      {active && <><div className="queue-detail-status"><span className={"queue-state " + statusClass(active.statusCode)}>{active.statusLabel}</span><span className={"queue-priority " + active.priorityCode.toLowerCase()}>{active.priorityLabel} priority</span></div>
        <div className="queue-detail-grid"><div><small>Patient ID</small><b>{active.patientId}</b></div><div><small>MRN</small><b>{active.medicalRecordNumber}</b></div><div><small>Arrival</small><b>{new Date(active.checkedInAtUtc).toLocaleString()}</b></div><div><small>Department</small><b>{active.departmentName}</b></div><div><small>Visit type</small><b>{active.visitTypeLabel}</b></div><div><small>Elapsed wait</small><b>{active.waitingMinutes} min</b></div></div>
        {canTriage && !["COMPLETED", "CANCELLED"].includes(active.statusCode) && <label className="queue-field-label">Priority<select value={active.priorityCode} onChange={e => setItems(old => old.map(x => x.id === active.id ? { ...x, priorityCode: e.target.value as QueuePriority } : x))}><option value="ROUTINE">Routine</option><option value="PRIORITY">Priority</option><option value="URGENT">Urgent</option></select></label>}
        {canTriage && !["COMPLETED", "CANCELLED"].includes(active.statusCode) && <label className="queue-field-label">Triage reason<input value={priorityReason} onChange={e => setPriorityReason(e.target.value)} placeholder="Required clinical triage reason"/></label>}
        {canTriage && !["COMPLETED", "CANCELLED"].includes(active.statusCode) && <button className="queue-secondary" disabled={busy || !priorityReason.trim()} onClick={() => updatePriority(active)}>Save priority</button>}
        {canManageQueue && <div className="queue-action-stack">
          {active.statusCode === "CALLED" && <button className="queue-primary" disabled={busy} onClick={() => updateStatus(active, "IN_CONSULTATION")}><UserCheck size={14}/> Start consultation</button>}
          {active.statusCode === "IN_CONSULTATION" && <button className="queue-primary" disabled={busy} onClick={() => updateStatus(active, "COMPLETED")}><Check size={14}/> Complete visit</button>}
          {["WAITING", "CALLED", "PAUSED"].includes(active.statusCode) && <label className="queue-field-label">Action reason<input value={statusReason} onChange={e => setStatusReason(e.target.value)} placeholder="Required for pause or cancellation"/></label>}
          {(active.statusCode === "WAITING" || active.statusCode === "CALLED") && <button className="queue-secondary" disabled={busy || !statusReason.trim()} onClick={() => updateStatus(active, "PAUSED")}><Pause size={14}/> Pause queue entry</button>}
          {active.statusCode === "PAUSED" && <button className="queue-secondary" disabled={busy} onClick={() => updateStatus(active, "WAITING")}><Play size={14}/> Resume waiting</button>}
          {["WAITING", "CALLED", "PAUSED"].includes(active.statusCode) && <button className="queue-danger" disabled={busy || !statusReason.trim()} onClick={() => updateStatus(active, "CANCELLED")}><X size={14}/> Cancel entry</button>}
        </div>}
        <div className="queue-call-history"><b>Recent call history</b>{callHistory.slice(0, 4).map(x => <span key={x.id}><Clock3 size={12}/>{x.token} · {x.patientName} · {new Date(x.calledAtUtc!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>)}{!callHistory.length && <small>No calls recorded yet.</small>}</div>
        <div className="queue-call-history"><b>Queue event history</b>{events.map(event => <span key={event.id}><Clock3 size={12}/>{event.eventCode.replaceAll("_", " ")} · {new Date(event.occurredAtUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>)}</div>
      </>}
    </aside></div> : <section className="queue-panel"><div className="queue-panel-head"><div><span className="queue-kicker">DEPARTMENT DISTRIBUTION</span><h2>Queue by care team</h2><p>Current workload and next patient by department.</p></div></div>
      <div className="queue-department-grid">{departments.map(d => { const group = displayItems.filter(x => x.departmentId === d.id && !["COMPLETED", "CANCELLED"].includes(x.statusCode)); const next = pendingForDepartment(d.id); return <article key={d.id}>
        <span>{d.displayName}</span><b>{group.length.toString().padStart(2, "0")} <small>active</small></b><div className="queue-load"><i style={{ width: Math.min(100, group.length * 22) + "%" }}/></div>
        <small>{next ? "Next: " + next.token + " · " + next.patientName : "No patient waiting"}</small><button onClick={() => { setDepartment(d.id); setShowBoard(false); }}>Open queue <ChevronRight size={13}/></button>
      </article>; })}</div>
    </section>}
    {toast && <div className="queue-toast"><Check size={15}/><span>{toast}</span><button onClick={() => setToast("")} aria-label="Dismiss"><X size={13}/></button></div>}
    {showCheckin && <div className="queue-overlay"><section className="queue-modal" role="dialog" aria-modal="true" aria-labelledby="checkin-title">
      <div className="queue-modal-head"><div><span className="queue-kicker">WALK-IN QUEUE ENTRY</span><h2 id="checkin-title">Patient check-in</h2><p>Creates a branch-scoped token. New entries start at routine priority.</p></div><button onClick={() => setShowCheckin(false)} aria-label="Close"><X size={17}/></button></div>
      <label>Patient<select value={patientId} onChange={e => setPatientId(e.target.value)}><option value="">Select an active patient</option>{patients.map(p => <option key={p.id} value={p.id}>{getPatientName(p)} · {p.medicalRecordNumber}</option>)}</select></label>
      <label>Department<select value={departmentId} onChange={e => setDepartmentId(e.target.value)}><option value="">Select department</option>{departments.map(d => <option key={d.id} value={d.id}>{d.displayName}</option>)}</select></label>
      <label>Visit type<select value={visitType} onChange={e => setVisitType(e.target.value as QueueVisitType)}>{visitTypes.map(v => <option key={v.code} value={v.code}>{v.label}</option>)}</select></label>
      <div className="queue-modal-actions"><button className="queue-secondary" onClick={() => setShowCheckin(false)}>Cancel</button><button className="queue-primary" disabled={busy || !patientId || !departmentId} onClick={checkIn}>Create queue token</button></div>
    </section></div>}
  </div>;
}
