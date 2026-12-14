import { useCallback, useEffect, useMemo, useState } from "react";
import { BedDouble, Check, ChevronRight, ClipboardList, DoorOpen, Plus, RefreshCw, Search, ShieldAlert, Wrench, X } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import { createPatientCareApi, type PatientSummary } from "../patients/providers/patient-care-api";
import {
  createAdmissionApi, type HospitalBed, type HospitalBedStatus, type HospitalWard,
  type PatientAdmission, type PatientAdmissionStatus,
} from "./providers/admission-provider";

type Tab = "Bed inventory" | "Admissions" | "Discharge & housekeeping";
type Dialog = "admit" | "transfer" | "discharge" | "ward" | "bed" | null;
type DisplayBed = HospitalBed & {
  wardName: string; statusLabel: string; patientId?: string; patientName?: string; since?: string;
};
type DisplayAdmission = PatientAdmission & { patientName: string; wardName: string; statusLabel: string };

const bedLabels: Record<HospitalBedStatus, string> = {
  AVAILABLE: "Available", OCCUPIED: "Occupied", CLEANING: "Cleaning",
  MAINTENANCE: "Maintenance", RESERVED: "Reserved",
};
const admissionLabels: Record<PatientAdmissionStatus, string> = {
  ADMITTED: "Admitted", DISCHARGE_PENDING: "Discharge pending", DISCHARGED: "Discharged",
};
const patientName = (patient?: PatientSummary) =>
  patient ? [patient.preferredName || patient.givenName, patient.familyName].filter(Boolean).join(" ") : "Patient record";

export function AdmissionWorkspace() {
  const auth = useAuth();
  const organizationId = auth.selectedOrganization?.organizationId ?? "";
  const branchId = auth.selectedBranch?.branchId ?? "";
  const permissions = auth.selectedOrganization?.permissions ?? [];
  const canReadAdmissions = permissions.includes("ADT.READ") || permissions.includes("ADT.MANAGE");
  const canReadBeds = ["ADT.READ", "ADT.MANAGE", "BED.READ", "BED.MANAGE", "HOUSEKEEPING.MANAGE"].some(x => permissions.includes(x));
  const canManageAdmissions = permissions.includes("ADT.MANAGE");
  const canReadPatientDetails = permissions.includes("PATIENT.READ") || permissions.includes("PATIENT.MANAGE");
  const canCreateAdmission = canManageAdmissions && canReadPatientDetails;
  const canManageBeds = permissions.includes("BED.MANAGE");
  const canHousekeep = permissions.includes("HOUSEKEEPING.MANAGE");

  const api = useMemo(() => organizationId && branchId ? createAdmissionApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);
  const patientApi = useMemo(() => organizationId && branchId ? createPatientCareApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);

  const [wards, setWards] = useState<HospitalWard[]>([]);
  const [beds, setBeds] = useState<HospitalBed[]>([]);
  const [admissions, setAdmissions] = useState<PatientAdmission[]>([]);
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [tab, setTab] = useState<Tab>("Bed inventory");
  const [wardFilter, setWardFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [selected, setSelected] = useState("");
  const [patientId, setPatientId] = useState("");
  const [reason, setReason] = useState("");
  const [targetWardId, setTargetWardId] = useState("");
  const [targetBedId, setTargetBedId] = useState("");
  const [wardCode, setWardCode] = useState("");
  const [wardName, setWardName] = useState("");
  const [newBedWardId, setNewBedWardId] = useState("");
  const [bedCode, setBedCode] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [bedTypeCode, setBedTypeCode] = useState("STANDARD");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAll = useCallback(async (signal?: AbortSignal) => {
    if (!api) {
      setLoading(false);
      setError("Select an authorized organization and branch to access inpatient operations.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [wardRows, bedRows, admissionRows, patientRows] = await Promise.all([
        canReadBeds ? api.listWards(signal) : Promise.resolve([]),
        canReadBeds ? api.listBeds(signal) : Promise.resolve([]),
        canReadAdmissions ? api.listAdmissions(signal) : Promise.resolve([]),
        canReadPatientDetails && canReadAdmissions && patientApi ? patientApi.listPatients(undefined, signal) : Promise.resolve([]),
      ]);
      setWards(wardRows);
      setBeds(bedRows);
      setAdmissions(admissionRows);
      setPatients(patientRows);
    } catch (cause) {
      if (!signal?.aborted) setError(cause instanceof Error ? cause.message : "Unable to load inpatient operations.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [api, patientApi, canReadBeds, canReadAdmissions, canReadPatientDetails]);

  useEffect(() => {
    const controller = new AbortController();
    void loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  const wardMap = useMemo(() => new Map(wards.map(w => [w.id, w])), [wards]);
  const patientMap = useMemo(() => new Map(patients.map(p => [p.id, p])), [patients]);
  const activeAdmissionByBed = useMemo(() => new Map(
    admissions.filter(a => a.statusCode !== "DISCHARGED").map(a => [a.bedId, a]),
  ), [admissions]);
  const displayBeds = useMemo<DisplayBed[]>(() => beds.map(bed => {
    const admission = activeAdmissionByBed.get(bed.id);
    const patient = admission ? patientMap.get(admission.patientId) : undefined;
    return {
      ...bed,
      wardName: wardMap.get(bed.wardId)?.displayName ?? "Ward unavailable",
      statusLabel: bedLabels[bed.statusCode],
      patientId: canReadPatientDetails ? admission?.patientId : undefined,
      patientName: canReadPatientDetails && admission ? patientName(patient) : undefined,
      since: admission ? new Date(admission.admittedAtUtc).toLocaleString() : undefined,
    };
  }), [beds, activeAdmissionByBed, patientMap, wardMap, canReadPatientDetails]);
  const displayAdmissions = useMemo<DisplayAdmission[]>(() => admissions.map(admission => ({
    ...admission,
    patientName: canReadPatientDetails ? patientName(patientMap.get(admission.patientId)) : "Patient record",
    wardName: wardMap.get(admission.wardId)?.displayName ?? "Ward unavailable",
    statusLabel: admissionLabels[admission.statusCode],
  })), [admissions, patientMap, wardMap, canReadPatientDetails]);

  const counts = useMemo(() => ({
    total: beds.length,
    occupied: beds.filter(b => b.statusCode === "OCCUPIED").length,
    available: beds.filter(b => b.statusCode === "AVAILABLE").length,
    service: beds.filter(b => ["CLEANING", "MAINTENANCE", "RESERVED"].includes(b.statusCode)).length,
  }), [beds]);
  const filtered = displayBeds.filter(b =>
    (wardFilter === "All" || b.wardId === wardFilter) &&
    (statusFilter === "All" || b.statusLabel === statusFilter) &&
    [b.bedCode, b.patientName ?? "", b.patientId ?? "", b.wardName, b.roomNumber]
      .join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const activeAdmission = displayAdmissions.find(a => a.id === selected);
  const availableTargets = displayBeds.filter(b => b.statusCode === "AVAILABLE" && b.wardId === targetWardId);
  const cleaningBeds = displayBeds.filter(b => b.statusCode === "CLEANING");
  const pendingDischarges = displayAdmissions.filter(a => a.statusCode === "DISCHARGE_PENDING");
  const activeWards = wards.filter(w => w.isActive);

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await loadAll();
      setNotice(success);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The operation could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  const startDialog = (kind: Exclude<Dialog, null>, record?: DisplayAdmission) => {
    if (record) setSelected(record.id);
    setDialog(kind);
    setNotice("");
    setReason("");
    setTargetWardId(record?.wardId ?? activeWards[0]?.id ?? "");
    setTargetBedId("");
    setPatientId("");
  };

  const admit = () => {
    const bed = beds.find(b => b.id === targetBedId);
    if (!api || !bed || !patientId || !reason.trim()) return;
    const ward = wardMap.get(bed.wardId);
    if (!ward) return;
    void run(async () => {
      const created = await api.createAdmission({
        patientId, wardId: ward.id, bedId: bed.id,
        admissionNumber: `ADM-${new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14)}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
        admissionReason: reason.trim(),
      }, crypto.randomUUID());
      setSelected(created.id);
      setDialog(null);
      setPatientId("");
      setReason("");
    }, "Admission recorded and bed allocated.");
  };

  const transfer = () => {
    if (!api || !activeAdmission || !targetBedId || !reason.trim()) return;
    void run(async () => {
      await api.transferAdmission(activeAdmission.id, {
        targetWardId, targetBedId, reason: reason.trim(),
      });
      setDialog(null);
      setReason("");
    }, "Patient transfer recorded. The previous bed is awaiting housekeeping.");
  };

  const requestDischarge = () => {
    if (!api || !activeAdmission || !reason.trim()) return;
    void run(async () => {
      await api.requestDischarge(activeAdmission.id, reason.trim());
      setDialog(null);
      setReason("");
    }, "Discharge request recorded. The bed remains occupied until discharge is confirmed.");
  };

  const completeDischarge = (admission: PatientAdmission) => {
    if (!api) return;
    void run(() => api.completeDischarge(admission.id), "Discharge confirmed. The bed is now awaiting housekeeping.");
  };

  const markClean = (bed: HospitalBed) => {
    if (!api) return;
    void run(() => api.markBedClean(bed.id), `${bed.bedCode} is available after housekeeping.`);
  };

  const changeBedStatus = (bed: HospitalBed, statusCode: HospitalBedStatus) => {
    if (!api) return;
    const statusReason = statusCode === "AVAILABLE" ? null : "Temporarily unavailable for operational reasons.";
    void run(() => api.setBedStatus(bed.id, { statusCode, reason: statusReason }),
      `${bed.bedCode} status updated to ${bedLabels[statusCode]}.`);
  };

  const createWard = () => {
    if (!api || !wardCode.trim() || !wardName.trim()) return;
    void run(async () => {
      const created = await api.createWard({ wardCode: wardCode.trim(), displayName: wardName.trim() });
      setWardCode("");
      setWardName("");
      setDialog(null);
      setWardFilter(created.id);
    }, "Ward created.");
  };

  const createBed = () => {
    if (!api || !newBedWardId || !bedCode.trim() || !roomNumber.trim() || !bedTypeCode.trim()) return;
    void run(async () => {
      await api.createBed({ wardId: newBedWardId, bedCode: bedCode.trim(),
        roomNumber: roomNumber.trim(), bedTypeCode: bedTypeCode.trim() });
      setBedCode("");
      setRoomNumber("");
      setBedTypeCode("STANDARD");
      setDialog(null);
    }, "Bed created and added to inventory.");
  };

  if (!canReadBeds && !canReadAdmissions) return <section className="admission-panel"><div className="admission-empty">You do not have permission to view inpatient operations.</div></section>;

  return <div className="admission-workspace">
    <section className="admission-hero">
      <div><span className="admission-eyebrow"><span/> INPATIENT OPERATIONS · BED MANAGEMENT</span><h1>Every bed, in<br/><em>the right place.</em></h1><p>Coordinate ward capacity, patient placement, transfers and discharge readiness from one operational view.</p></div>
      <div className="admission-hero-action"><BedDouble size={25}/><b>Ward capacity overview</b><small>{loading ? "Updating operational data" : `${counts.total} beds across ${activeWards.length} wards`}</small>{canCreateAdmission && <button onClick={() => startDialog("admit")}><Plus size={15}/> New admission</button>}</div>
    </section>
    <section className="admission-metrics">
      <div><span>Total beds</span><b>{counts.total}</b><small>Across active wards</small></div>
      <div><span>Occupied</span><b>{counts.occupied}</b><small>{counts.total ? Math.round(counts.occupied / counts.total * 100) : 0}% occupancy</small></div>
      <div><span>Available</span><b>{counts.available}</b><small>Ready for placement</small></div>
      <div><span>Other statuses</span><b>{counts.service}</b><small>Cleaning, reserved or maintenance</small></div>
    </section>
    {canManageAdmissions && !canReadPatientDetails && <div className="admission-notice error"><ShieldAlert size={15}/><span>Patient read permission is required to select a patient and create an admission.</span></div>}
    {error && <div className="admission-notice error"><ShieldAlert size={15}/><span>{error}</span><button onClick={() => void loadAll()} aria-label="Retry"><RefreshCw size={14}/></button></div>}
    {notice && <div className="admission-notice"><Check size={15}/><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
    <nav className="admission-tabs">
      {(["Bed inventory", ...(canReadAdmissions ? ["Admissions" as const] : []), ...(canReadAdmissions || canHousekeep ? ["Discharge & housekeeping" as const] : [])] as Tab[]).map(t =>
        <button key={t} className={tab === t ? "active" : ""} onClick={() => { setTab(t); setNotice(""); }}>{t}</button>)}
    </nav>

    {tab === "Bed inventory" && <section className="admission-panel">
      <div className="admission-panel-head"><div><span className="admission-kicker">BRANCH CAPACITY</span><h2>Ward & bed inventory</h2><p>Review current bed state and housekeeping readiness.</p></div>
        <div className="admission-panel-actions">
          <button onClick={() => void loadAll()} disabled={loading || busy}><RefreshCw size={14}/> Refresh</button>
          {canManageAdmissions && <button className="admission-primary" onClick={() => startDialog("ward")}><Plus size={14}/> Add ward</button>}
          {canManageBeds && <button className="admission-primary" onClick={() => startDialog("bed")}><Plus size={14}/> Add bed</button>}
          {canCreateAdmission && <button className="admission-primary" onClick={() => startDialog("admit")}><Plus size={14}/> Admit patient</button>}
        </div>
      </div>
      <div className="admission-filters">
        <label className="admission-search"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search bed, patient or ward"/></label>
        <select value={wardFilter} onChange={e => setWardFilter(e.target.value)}><option value="All">All wards</option>{activeWards.map(w => <option key={w.id} value={w.id}>{w.displayName}</option>)}</select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All</option>{Object.values(bedLabels).map(s => <option key={s}>{s}</option>)}</select>
      </div>
      {loading ? <p className="admission-empty">Loading ward and bed inventory…</p> : <div className="admission-bed-grid">
        {filtered.map(b => <article className="admission-bed-card" key={b.id}>
          <div className="admission-bed-top"><span className="admission-bed-icon"><BedDouble size={17}/></span><span className={`admission-status ${b.statusLabel.toLowerCase()}`}>{b.statusLabel}</span></div>
          <h3>{b.bedCode}</h3><p>{b.wardName} · Room {b.roomNumber}</p><small>{b.bedTypeCode}</small>
          {b.patientName ? <div className="admission-bed-patient"><b>{b.patientName}</b><span>{b.patientId} · {b.since}</span></div> :
            <div className="admission-bed-patient muted"><b>{b.statusCode === "AVAILABLE" ? "Ready for placement" : b.statusCode === "CLEANING" ? "Housekeeping required" : b.statusCode === "MAINTENANCE" ? "Temporarily out of service" : b.statusCode === "OCCUPIED" ? "Occupied" : "Held for planned admission"}</b></div>}
          {b.statusCode === "CLEANING" && canHousekeep && <button className="admission-inline-action" disabled={busy} onClick={() => markClean(b)}><Check size={13}/> Mark cleaned & ready</button>}
          {b.statusCode === "AVAILABLE" && canCreateAdmission && <button className="admission-inline-action" onClick={() => { setTargetWardId(b.wardId); setTargetBedId(b.id); setDialog("admit"); }}><ChevronRight size={13}/> Use for admission</button>}
          {b.statusCode === "MAINTENANCE" && canManageBeds && <button className="admission-inline-action" disabled={busy} onClick={() => changeBedStatus(b, "AVAILABLE")}>Return to available</button>}
          {b.statusCode === "RESERVED" && canManageBeds && <button className="admission-inline-action" disabled={busy} onClick={() => changeBedStatus(b, "AVAILABLE")}>Release reservation</button>}
          {b.statusCode === "AVAILABLE" && canManageBeds && <><button className="admission-inline-action" disabled={busy} onClick={() => changeBedStatus(b, "MAINTENANCE")}><Wrench size={13}/> Mark maintenance</button><button className="admission-inline-action" disabled={busy} onClick={() => changeBedStatus(b, "RESERVED")}>Reserve bed</button></>}
        </article>)}
      </div>}
      {!loading && filtered.length === 0 && <p className="admission-empty">No beds match these filters.</p>}
    </section>}

    {tab === "Admissions" && canReadAdmissions && <section className="admission-panel">
      <div className="admission-panel-head"><div><span className="admission-kicker">INPATIENT REGISTER</span><h2>Admission records</h2><p>Review placements, transfers and discharge progression.</p></div>
        {canCreateAdmission && <button className="admission-primary" onClick={() => startDialog("admit")}><Plus size={14}/> New admission</button>}</div>
      <div className="admission-record-list">{displayAdmissions.map(a => <article className="admission-record" key={a.id}>
        <div className="admission-record-icon"><ClipboardList size={17}/></div>
        <div className="admission-record-main"><b>{a.patientName}</b><span>{a.admissionNumber}</span><small>{a.admissionReason}</small></div>
        <div className="admission-record-location"><b>{a.wardName}</b><span>Bed {beds.find(b => b.id === a.bedId)?.bedCode ?? a.bedId} · {new Date(a.admittedAtUtc).toLocaleString()}</span></div>
        <span className={`admission-status ${a.statusCode === "ADMITTED" ? "occupied" : a.statusCode === "DISCHARGED" ? "available" : "cleaning"}`}>{a.statusLabel}</span>
        <div className="admission-record-actions">
          <button disabled={!canManageAdmissions || a.statusCode !== "ADMITTED" || busy} onClick={() => startDialog("transfer", a)}>Transfer</button>
          <button disabled={!canManageAdmissions || a.statusCode === "DISCHARGED" || busy} onClick={() => startDialog("discharge", a)}>{a.statusCode === "DISCHARGE_PENDING" ? "Confirm discharge" : "Request discharge"}</button>
        </div>
      </article>)}</div>
      {!displayAdmissions.length && <p className="admission-empty">No admissions have been recorded for this branch.</p>}
    </section>}

    {tab === "Discharge & housekeeping" && (canReadAdmissions || canHousekeep) && <section className="admission-panel">
      <div className="admission-panel-head"><div><span className="admission-kicker">BED TURNAROUND</span><h2>Discharge & housekeeping</h2><p>Complete discharge and cleaning steps before beds return to availability.</p></div>
        <span className="admission-housekeeping-count">{pendingDischarges.length + cleaningBeds.length} actions pending</span></div>
      <div className="admission-record-list">
        {canReadAdmissions && pendingDischarges.map(a => <article className="admission-record" key={a.id}>
          <div className="admission-record-icon"><DoorOpen size={17}/></div><div className="admission-record-main"><b>{a.patientName}</b><span>{a.admissionNumber} · Bed {beds.find(b => b.id === a.bedId)?.bedCode ?? a.bedId}</span><small>{a.dischargeReason}</small></div>
          <div className="admission-record-location"><b>Discharge pending</b><span>Bed remains occupied until confirmation</span></div>
          <span className="admission-status cleaning">Awaiting confirmation</span>
          {canManageAdmissions && <button className="admission-primary compact" disabled={busy} onClick={() => completeDischarge(a)}><Check size={13}/> Confirm discharge</button>}
        </article>)}
        {cleaningBeds.map(b => <article className="admission-record" key={b.id}>
          <div className="admission-record-icon"><DoorOpen size={17}/></div><div className="admission-record-main"><b>{b.patientName ?? "Vacant bed"}</b><span>{b.patientId ?? "No current patient"} · {b.bedCode}</span><small>{b.wardName} · Room {b.roomNumber}</small></div>
          <div className="admission-record-location"><b>Housekeeping</b><span>Cleaning required</span></div>
          <span className="admission-status cleaning">Not ready</span>
          {canHousekeep && <button className="admission-primary compact" disabled={busy} onClick={() => markClean(b)}><Check size={13}/> Complete cleaning</button>}
        </article>)}
        {!pendingDischarges.length && !cleaningBeds.length && <p className="admission-empty">No discharges or beds are currently awaiting housekeeping.</p>}
      </div>
    </section>}

    {dialog && <div className="admission-modal-backdrop"><section className="admission-modal" role="dialog" aria-modal="true" aria-labelledby="admission-dialog-title">
      <div className="admission-modal-head"><div><span className="admission-kicker">INPATIENT OPERATIONS</span><h2 id="admission-dialog-title">
        {dialog === "admit" ? "Create admission" : dialog === "transfer" ? "Transfer patient" : dialog === "discharge" ? activeAdmission?.statusCode === "DISCHARGE_PENDING" ? "Confirm discharge" : "Request discharge" : dialog === "ward" ? "Create ward" : "Create bed"}
      </h2><p>{dialog === "discharge" ? "A discharge request does not free the bed. Confirming discharge sends the bed to housekeeping." : "All changes are saved to the selected hospital branch."}</p></div>
        <button onClick={() => setDialog(null)} aria-label="Close"><X size={17}/></button></div>
      {dialog === "admit" && <>
        <label>Patient<select value={patientId} onChange={e => setPatientId(e.target.value)}><option value="">Select an active patient</option>{patients.map(p => <option key={p.id} value={p.id}>{patientName(p)} · {p.medicalRecordNumber}</option>)}</select></label>
        <label>Admission reason<textarea rows={2} value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason for admission"/></label>
      </>}
      {dialog === "transfer" && <>
        <div className="admission-current-placement"><b>{activeAdmission?.patientName}</b><span>{activeAdmission?.admissionNumber} · Current bed {beds.find(b => b.id === activeAdmission?.bedId)?.bedCode}</span></div>
        <label>Transfer reason<textarea rows={2} value={reason} onChange={e => setReason(e.target.value)} placeholder="Required reason for transfer"/></label>
      </>}
      {dialog === "discharge" && <div className="admission-current-placement"><b>{activeAdmission?.patientName}</b><span>{activeAdmission?.admissionNumber} · {activeAdmission?.wardName}, bed {beds.find(b => b.id === activeAdmission?.bedId)?.bedCode}</span>
        {activeAdmission?.statusCode === "ADMITTED" ? <label>Discharge reason<textarea rows={2} value={reason} onChange={e => setReason(e.target.value)} placeholder="Required discharge request reason"/></label> : <p>Confirm the discharge after the required clinical workflow is complete. The bed will move to cleaning.</p>}
      </div>}
      {dialog === "ward" && <>
        <label>Ward code<input value={wardCode} onChange={e => setWardCode(e.target.value)} placeholder="e.g. MED-A"/></label>
        <label>Ward name<input value={wardName} onChange={e => setWardName(e.target.value)} placeholder="Medical Ward A"/></label>
      </>}
      {dialog === "bed" && <>
        <label>Ward<select value={newBedWardId} onChange={e => setNewBedWardId(e.target.value)}><option value="">Select a ward</option>{activeWards.map(w => <option key={w.id} value={w.id}>{w.displayName}</option>)}</select></label>
        <label>Bed code<input value={bedCode} onChange={e => setBedCode(e.target.value)} placeholder="MED-A-101"/></label>
        <label>Room number<input value={roomNumber} onChange={e => setRoomNumber(e.target.value)} placeholder="101"/></label>
        <label>Bed type<input value={bedTypeCode} onChange={e => setBedTypeCode(e.target.value)} placeholder="STANDARD"/></label>
      </>}
      {dialog === "transfer" && <>
        <label>Destination ward<select value={targetWardId} onChange={e => { setTargetWardId(e.target.value); setTargetBedId(""); }}>{activeWards.map(w => <option key={w.id} value={w.id}>{w.displayName}</option>)}</select></label>
        <label>Available bed<select value={targetBedId} onChange={e => setTargetBedId(e.target.value)}><option value="">Select an available bed</option>{availableTargets.map(b => <option key={b.id} value={b.id}>{b.bedCode} · Room {b.roomNumber}</option>)}</select></label>
        {!availableTargets.length && <p className="admission-empty">No available beds in this ward.</p>}
      </>}
      {dialog === "admit" && <>
        <label>Destination ward<select value={targetWardId} onChange={e => { setTargetWardId(e.target.value); setTargetBedId(""); }}>{activeWards.map(w => <option key={w.id} value={w.id}>{w.displayName}</option>)}</select></label>
        <label>Available bed<select value={targetBedId} onChange={e => setTargetBedId(e.target.value)}><option value="">Select an available bed</option>{availableTargets.map(b => <option key={b.id} value={b.id}>{b.bedCode} · Room {b.roomNumber} · {b.bedTypeCode}</option>)}</select></label>
        {!availableTargets.length && <p className="admission-empty">No available beds in this ward.</p>}
      </>}
      <div className="admission-modal-actions"><button onClick={() => setDialog(null)}>Cancel</button>
        <button className="admission-primary" disabled={busy ||
          (dialog === "admit" && !(patientId && reason.trim() && targetBedId)) ||
          (dialog === "transfer" && !(reason.trim() && targetBedId)) ||
          (dialog === "discharge" && activeAdmission?.statusCode === "ADMITTED" && !reason.trim()) ||
          (dialog === "ward" && !(wardCode.trim() && wardName.trim())) ||
          (dialog === "bed" && !(newBedWardId && bedCode.trim() && roomNumber.trim() && bedTypeCode.trim()))}
          onClick={dialog === "admit" ? admit : dialog === "transfer" ? transfer :
            dialog === "discharge" ? activeAdmission?.statusCode === "DISCHARGE_PENDING" ? () => activeAdmission && completeDischarge(activeAdmission) : requestDischarge :
            dialog === "ward" ? createWard : createBed}>
          {dialog === "admit" ? "Create admission" : dialog === "transfer" ? "Confirm transfer" : dialog === "discharge" ? activeAdmission?.statusCode === "DISCHARGE_PENDING" ? "Confirm discharge" : "Request discharge" : dialog === "ward" ? "Create ward" : "Create bed"}
        </button>
      </div>
    </section></div>}
    {loading && <div className="admission-loading"><RefreshCw size={14}/> Synchronizing branch operations…</div>}
  </div>;
}
