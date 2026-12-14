import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, AlertCircle, Check, ClipboardList, FileText, HeartPulse, Plus, RefreshCw, ShieldAlert, Stethoscope } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import { createPatientCareApi, type PatientSummary } from "../patients/providers/patient-care-api";
import {
  createClinicalApi, type ClinicalEncounter, type ClinicalObservation, type ClinicalNote,
  type ClinicalDiagnosis, type ClinicalMedicationPlan,
} from "./providers/clinical-api";
import { createClinicalOrdersApi, type ClinicalOrder, type ClinicalOrderCategory } from "./providers/clinical-orders-api";
import { PatientMedicationSafetyPanel } from "./PatientMedicationSafetyPanel";
import { ClinicalDepartmentWorkspace } from "./ClinicalDepartmentWorkspace";
import { ClinicalOrderResultsPanel } from "./ClinicalOrderResultsPanel";
import { ClinicalOrderReplacementPanel } from "./ClinicalOrderReplacementPanel";

type Panel = "overview" | "notes" | "observations" | "diagnoses" | "orders" | "medications" | "safety" | "departments";
const dateLabel = (value: string) => new Date(value).toLocaleString();

export function ClinicalWorkspace() {
  const auth = useAuth();
  const organizationId = auth.selectedOrganization?.organizationId ?? "";
  const branchId = auth.selectedBranch?.branchId ?? "";
  const permissions = auth.selectedOrganization?.permissions ?? [];
  const canRead = permissions.includes("CLINICAL.READ") || permissions.includes("CLINICAL.MANAGE");
  const canManage = permissions.includes("CLINICAL.MANAGE");
  const canOrderRead = permissions.includes("ORDER.READ");
  const canOrderCreate = permissions.includes("ORDER.CREATE");
  const canOrderSubmit = permissions.includes("ORDER.SUBMIT");
  const canOrderAccept = permissions.includes("ORDER.DEPARTMENT_ACCEPT");
  const canOrderExecute = permissions.includes("ORDER.DEPARTMENT_EXECUTE");
  const canOrderCancel = permissions.includes("ORDER.CANCEL");
  const canOrderReplace = permissions.includes("ORDER.REPLACE");
  const clinicalApi = useMemo(() => organizationId && branchId ? createClinicalApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);
  const patientApi = useMemo(() => organizationId && branchId ? createPatientCareApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);
  const ordersApi = useMemo(() => organizationId && branchId ? createClinicalOrdersApi({ organizationId, branchId }) : null,
    [organizationId, branchId]);

  const [encounters, setEncounters] = useState<ClinicalEncounter[]>([]);
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [panel, setPanel] = useState<Panel>("overview");
  const [observations, setObservations] = useState<ClinicalObservation[]>([]);
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [diagnoses, setDiagnoses] = useState<ClinicalDiagnosis[]>([]);
  const [medications, setMedications] = useState<ClinicalMedicationPlan[]>([]);
  const [orders, setOrders] = useState<ClinicalOrder[]>([]);
  const [orderCategory, setOrderCategory] = useState<ClinicalOrderCategory>("LABORATORY");
  const [orderDisplay, setOrderDisplay] = useState("");
  const [orderPriority, setOrderPriority] = useState("ROUTINE");
  const [orderIndication, setOrderIndication] = useState("");
  const [orderDepartment, setOrderDepartment] = useState("LABORATORY");
  const [orderMedicationDose, setOrderMedicationDose] = useState("");
  const [orderMedicationUnit, setOrderMedicationUnit] = useState("mg");
  const [orderMedicationRoute, setOrderMedicationRoute] = useState("ORAL");
  const [orderMedicationFrequency, setOrderMedicationFrequency] = useState("");
  const [orderReason, setOrderReason] = useState("");
  const [replacementOrderNumber, setReplacementOrderNumber] = useState("");
  const [replacementReason, setReplacementReason] = useState("");
  const [orderResultReference, setOrderResultReference] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [patientId, setPatientId] = useState("");
  const [encounterType, setEncounterType] = useState("OUTPATIENT");
  const [reason, setReason] = useState("");
  const [noteSubjective, setNoteSubjective] = useState("");
  const [noteObjective, setNoteObjective] = useState("");
  const [noteAssessment, setNoteAssessment] = useState("");
  const [notePlan, setNotePlan] = useState("");
  const [observationCode, setObservationCode] = useState("HEART_RATE");
  const [observationDisplay, setObservationDisplay] = useState("Heart rate");
  const [observationValue, setObservationValue] = useState("");
  const [observationUnit, setObservationUnit] = useState("bpm");
  const [diagnosisCode, setDiagnosisCode] = useState("");
  const [diagnosisDisplay, setDiagnosisDisplay] = useState("");
  const [medicationDisplay, setMedicationDisplay] = useState("");
  const [medicationDose, setMedicationDose] = useState("");

  const selected = encounters.find(item => item.id === selectedId) ?? null;
  const patientNames = useMemo(() => new Map(patients.map(patient => [
    patient.id, [patient.preferredName || patient.givenName, patient.familyName].join(" "),
  ])), [patients]);

  const loadAll = useCallback(async () => {
    if (!clinicalApi || !patientApi || !canRead) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const [encounterRows, patientRows] = await Promise.all([
        clinicalApi.listEncounters(), patientApi.listPatients(),
      ]);
      setEncounters(encounterRows);
      setPatients(patientRows);
      setSelectedId(current => encounterRows.some(item => item.id === current) ? current : encounterRows[0]?.id ?? "");
      setPatientId(current => patientRows.some(item => item.id === current) ? current : patientRows[0]?.id ?? "");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load clinical records.");
    } finally { setLoading(false); }
  }, [clinicalApi, patientApi, canRead]);

  useEffect(() => {
    setEncounters([]); setPatients([]); setSelectedId("");
    setObservations([]); setNotes([]); setDiagnoses([]); setMedications([]);
  }, [organizationId, branchId]);

  useEffect(() => { void loadAll(); }, [loadAll]);

  const loadSelected = useCallback(async (id: string) => {
    if (!clinicalApi || !id) {
      setObservations([]); setNotes([]); setDiagnoses([]); setMedications([]); setOrders([]); return;
    }
    try {
      const [vitals, noteRows, diagnosisRows, medicationRows, orderRows] = await Promise.all([
        clinicalApi.listObservations(id), clinicalApi.listNotes(id),
        clinicalApi.listDiagnoses(id), clinicalApi.listMedicationPlans(id),
        ordersApi && canOrderRead ? ordersApi.list(id) : Promise.resolve([]),
      ]);
      setObservations(vitals); setNotes(noteRows); setDiagnoses(diagnosisRows); setMedications(medicationRows);
      setOrders(orderRows);
      const draft = noteRows.find(note => note.statusCode === "DRAFT");
      setNoteSubjective(draft?.subjective ?? ""); setNoteObjective(draft?.objective ?? "");
      setNoteAssessment(draft?.assessment ?? ""); setNotePlan(draft?.plan ?? "");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load encounter details."); }
  }, [clinicalApi, ordersApi, canOrderRead]);

  useEffect(() => { if (selectedId) void loadSelected(selectedId); }, [selectedId, loadSelected]);

  async function perform(action: () => Promise<unknown>, message: string) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(message); await loadAll(); if (selectedId) await loadSelected(selectedId); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The clinical action could not be completed."); }
    finally { setBusy(false); }
  }

  if (!organizationId || !branchId) return <div className="clinical-workspace"><div className="clinical-safety"><ShieldAlert size={16}/> Select an authorized organization and branch to access clinical records.</div></div>;
  if (!canRead) return <div className="clinical-workspace"><div className="clinical-safety"><ShieldAlert size={16}/> Your account does not have permission to read clinical records.</div></div>;

  return <div className="clinical-workspace">
    <section className="clinical-hero">
      <div><span className="clinical-eyebrow"><span/> CLINICAL CARE · CONNECTED WORKSPACE</span>
        <h1>Every encounter,<br/><em>connected to care.</em></h1>
        <p>Authenticated encounter records, observations and clinician-authored documentation for the selected hospital branch.</p>
      </div>
      <div className="clinical-hero-side"><div><HeartPulse size={19}/><b>{encounters.length} encounters</b><small>Organization and branch scoped</small></div>

      </div>
    </section>
    <div className="clinical-safety"><ShieldAlert size={16}/><span><b>Clinical governance required.</b> Entries are attributable and audited. Signed notes are immutable. Medication entries are draft clinical plans only—not prescriptions, dispensing requests or patient instructions. Validate coding, clinical workflows, retention and local governance before live care.</span></div>
    {error && <div className="clinical-notice clinical-error" role="alert"><AlertCircle size={15}/>{error}</div>}
    {notice && <div className="clinical-notice"><Check size={15}/>{notice}</div>}
    <div className="clinical-create-grid">
      <label>Patient<select value={patientId} onChange={event => setPatientId(event.target.value)} disabled={!canManage || busy}>
        <option value="">Select patient</option>{patients.map(patient => <option key={patient.id} value={patient.id}>{patientNames.get(patient.id)} · {patient.medicalRecordNumber}</option>)}
      </select></label>
      <label>Encounter type<select value={encounterType} onChange={event => setEncounterType(event.target.value)} disabled={!canManage || busy}>
        <option value="OUTPATIENT">Outpatient</option><option value="INPATIENT">Inpatient</option><option value="EMERGENCY">Emergency</option><option value="FOLLOW_UP">Follow-up</option>
      </select></label>
      <label>Reason for visit<input value={reason} onChange={event => setReason(event.target.value)} placeholder="Enter visit reason" disabled={!canManage || busy}/></label>
      <button disabled={!canManage || busy || !patientId || !reason.trim()} onClick={() => void perform(async () => {
        await clinicalApi!.createEncounter({ patientId, encounterNumber: "ENC-" + crypto.randomUUID().slice(0, 8).toUpperCase(), encounterType, reason: reason.trim() }); setReason("");
      }, "Encounter created.")}><Plus size={14}/> New encounter</button>
    </div>
    <div className="clinical-layout">
      <aside className="clinical-list-panel">
        <div className="clinical-list-head"><div><span className="clinical-kicker">CARE ACTIVITY</span><h2>Encounters</h2></div><button className="clinical-refresh" onClick={() => void loadAll()} disabled={loading}><RefreshCw size={14}/></button></div>
        {loading ? <div className="clinical-empty">Loading clinical records…</div> : <div className="clinical-encounter-list">
          {encounters.map(item => <button key={item.id} onClick={() => setSelectedId(item.id)} className={selectedId === item.id ? "clinical-encounter selected" : "clinical-encounter"}>
            <div className="clinical-encounter-top"><b>{patientNames.get(item.patientId) ?? "Patient record"}</b><span className={"encounter-status " + item.statusCode.toLowerCase().replace("_", "-")}>{item.statusCode.replace("_", " ")}</span></div>
            <small>{item.encounterNumber} · {item.encounterType}</small><strong>{item.reason}</strong><small>{dateLabel(item.occurredAtUtc)}</small>
          </button>)}
          {!encounters.length && <div className="clinical-empty">No clinical encounters exist for this branch.</div>}
        </div>}
      </aside>
      <main className="clinical-detail">
        {!selected ? <div className="clinical-empty"><Stethoscope size={22}/> Select an encounter or create one to begin.</div> : <>
          <div className="clinical-patient-head"><div className="clinical-patient-avatar">{(patientNames.get(selected.patientId) ?? "P").split(" ").map(part => part[0]).slice(0, 2).join("")}</div>
            <div className="clinical-patient-copy"><span className="clinical-kicker">PATIENT · {selected.patientId}</span><h2>{patientNames.get(selected.patientId) ?? "Patient"}</h2>
              <p>{selected.encounterNumber} · {selected.encounterType} · {dateLabel(selected.occurredAtUtc)}</p></div>
            <span className={"encounter-status large " + selected.statusCode.toLowerCase().replace("_", "-")}>{selected.statusCode.replace("_", " ")}</span>
          </div>
          <div className="clinical-context-grid"><div><span>Reason</span><b>{selected.reason}</b></div><div><span>Encounter</span><b>{selected.encounterNumber}</b></div><div><span>Branch</span><b>{auth.selectedBranch?.name}</b></div></div>
          <nav className="clinical-tabs">{(["overview","notes","observations","diagnoses","orders","medications", ...(permissions.some(x => ["ALLERGY.READ","ALLERGY.MANAGE","ALLERGY.VERIFY","MEDICATION.RECONCILE"].includes(x)) ? ["safety" as Panel] : []), ...(permissions.some(x => ["DEPARTMENT.READ","DEPARTMENT.MANAGE","ORDER.DEPARTMENT_QUEUE_READ"].includes(x)) ? ["departments" as Panel] : [])] as Panel[]).map(item =>
            <button key={item} className={panel === item ? "active" : ""} onClick={() => setPanel(item)}>{item === "overview" ? "Overview" : item === "safety" ? "Allergies & medicines" : item === "departments" ? "Departments & queues" : item[0].toUpperCase() + item.slice(1)}</button>)}</nav>
          {panel === "safety" && selected && <PatientMedicationSafetyPanel organizationId={organizationId} branchId={branchId} patientId={selected.patientId} permissions={permissions}/>}
          {panel === "departments" && <ClinicalDepartmentWorkspace organizationId={organizationId} branchId={branchId} permissions={permissions}/>}
          {panel === "overview" && <section className="clinical-section"><div className="clinical-section-title"><div><span className="clinical-kicker">LONGITUDINAL ENCOUNTER</span><h3>Clinical record summary</h3></div></div>
            <div className="clinical-summary-grid"><div><Activity size={16}/><b>{observations.length}</b><span>Observations</span></div><div><FileText size={16}/><b>{notes.length}</b><span>Clinical notes</span></div><div><ClipboardList size={16}/><b>{diagnoses.length}</b><span>Diagnoses</span></div><div><HeartPulse size={16}/><b>{medications.length}</b><span>Medication plans</span></div><div><ClipboardList size={16}/><b>{orders.length}</b><span>Clinical orders</span></div></div>
            <p className="clinical-form-hint">All clinical entries are linked to this encounter. Corrections should be made through a governed amendment workflow; hard deletion is not exposed.</p>
          </section>}
          {panel === "observations" && <section className="clinical-section clinical-form">
            <div className="clinical-section-title"><div><span className="clinical-kicker">OBSERVATIONS</span><h3>Vitals & measurements</h3></div></div>
            {canManage && selected.statusCode === "IN_PROGRESS" && <div className="clinical-create-grid">
              <label>Code<input value={observationCode} onChange={event => setObservationCode(event.target.value)}/></label>
              <label>Display<input value={observationDisplay} onChange={event => setObservationDisplay(event.target.value)}/></label>
              <label>Numeric value<input type="number" value={observationValue} onChange={event => setObservationValue(event.target.value)}/></label>
              <label>Unit<input value={observationUnit} onChange={event => setObservationUnit(event.target.value)}/></label>
              <button disabled={busy || !observationCode.trim() || !observationDisplay.trim() || observationValue === ""} onClick={() => void perform(async () => {
                await clinicalApi!.addObservation(selected.id, { code: observationCode, display: observationDisplay, numericValue: Number(observationValue), textValue: null, unit: observationUnit || null }); setObservationValue("");
              }, "Observation recorded.")}><Plus size={14}/> Record observation</button>
            </div>}
            <div className="clinical-record-list">{observations.map(item => <article key={item.id}><b>{item.display}</b><strong>{item.numericValue ?? item.textValue} {item.unit}</strong><small>{item.code} · {dateLabel(item.effectiveAtUtc)} · recorded by {item.recordedByIdentityId}</small></article>)}{!observations.length && <p className="clinical-empty">No observations recorded.</p>}</div>
          </section>}
          {panel === "notes" && <section className="clinical-section clinical-form">
            <div className="clinical-section-title"><div><span className="clinical-kicker">DOCUMENTATION</span><h3>Clinical note</h3></div></div>
            {canManage && selected.statusCode === "IN_PROGRESS" && <><label>Subjective<textarea rows={3} value={noteSubjective} onChange={event => setNoteSubjective(event.target.value)}/></label>
              <label>Objective<textarea rows={3} value={noteObjective} onChange={event => setNoteObjective(event.target.value)}/></label>
              <label>Assessment<textarea rows={3} value={noteAssessment} onChange={event => setNoteAssessment(event.target.value)}/></label>
              <label>Plan<textarea rows={3} value={notePlan} onChange={event => setNotePlan(event.target.value)}/></label>
              <button disabled={busy || ![noteSubjective,noteObjective,noteAssessment,notePlan].some(value => value.trim())} onClick={() => void perform(async () => {
                const input = { noteType: "CONSULTATION", subjective: noteSubjective || null, objective: noteObjective || null, assessment: noteAssessment || null, plan: notePlan || null };
                const existingDraft = notes.find(note => note.statusCode === "DRAFT");
                if (existingDraft) await clinicalApi!.updateNote(selected.id, existingDraft.id, input);
                else await clinicalApi!.addNote(selected.id, input);
              }, "Clinical note draft saved.")}><Plus size={14}/> Save note draft</button></>}
            <div className="clinical-record-list">{notes.map(note => <article key={note.id}><div className="clinical-encounter-top"><b>{note.noteType}</b><span className={"encounter-status " + note.statusCode.toLowerCase()}>{note.statusCode}</span></div>
              {note.subjective && <p><b>Subjective:</b> {note.subjective}</p>}{note.objective && <p><b>Objective:</b> {note.objective}</p>}
              {note.assessment && <p><b>Assessment:</b> {note.assessment}</p>}{note.plan && <p><b>Plan:</b> {note.plan}</p>}
              <small>Authored by {note.authoredByIdentityId}{note.signedAtUtc ? " · Signed " + dateLabel(note.signedAtUtc) : ""}</small>
              {canManage && note.statusCode === "DRAFT" && <button disabled={busy || selected.statusCode !== "IN_PROGRESS"} onClick={() => void perform(() => clinicalApi!.signNote(selected.id, note.id), "Clinical note signed.")}>Sign note</button>}
            </article>)}{!notes.length && <p className="clinical-empty">No notes recorded.</p>}</div>
          </section>}
          {panel === "diagnoses" && <section className="clinical-section clinical-form">
            <div className="clinical-section-title"><div><span className="clinical-kicker">CLINICAL ASSESSMENT</span><h3>Diagnoses</h3></div></div>
            {canManage && selected.statusCode === "IN_PROGRESS" && <div className="clinical-create-grid">
              <label>Code system<input value="ICD-10" readOnly/></label><label>Diagnosis code<input value={diagnosisCode} onChange={event => setDiagnosisCode(event.target.value)}/></label>
              <label>Display<input value={diagnosisDisplay} onChange={event => setDiagnosisDisplay(event.target.value)}/></label>
              <button disabled={busy || !diagnosisCode.trim() || !diagnosisDisplay.trim()} onClick={() => void perform(async () => {
                await clinicalApi!.addDiagnosis(selected.id, { codingSystem: "ICD-10", code: diagnosisCode, display: diagnosisDisplay, categoryCode: "WORKING", isPrimary: diagnoses.length === 0 }); setDiagnosisCode(""); setDiagnosisDisplay("");
              }, "Diagnosis recorded.")}><Plus size={14}/> Add diagnosis</button>
            </div>}
            <div className="clinical-record-list">{diagnoses.map(item => <article key={item.id}><b>{item.display}</b><strong>{item.code} · {item.codingSystem}</strong><small>{item.categoryCode}{item.isPrimary ? " · Primary" : ""} · recorded by {item.recordedByIdentityId}</small></article>)}{!diagnoses.length && <p className="clinical-empty">No diagnoses recorded.</p>}</div>
          </section>}
          {panel === "orders" && <section className="clinical-section clinical-form">
            <div className="clinical-section-title"><div><span className="clinical-kicker">ORDER MANAGEMENT</span><h3>Encounter-linked clinical orders</h3></div></div>
            <p className="clinical-form-hint">Orders are branch-scoped and audited. Medication orders remain drafts until patient reconciliation, allergy review, prescriber privilege and a governed safety assessment are available. No external department system is connected by this milestone.</p>
            {canOrderCreate && selected.statusCode === "IN_PROGRESS" && <div className="clinical-create-grid">
              <label>Order category<select value={orderCategory} onChange={event => { const value = event.target.value as ClinicalOrderCategory; setOrderCategory(value); setOrderDepartment(value === "MEDICATION" ? "PHARMACY" : value); }}>
                <option value="LABORATORY">Laboratory</option><option value="IMAGING">Imaging</option><option value="PROCEDURE">Procedure</option><option value="NURSING">Nursing</option><option value="REFERRAL">Referral</option><option value="MEDICATION">Medication</option>
              </select></label>
              <label>Order description<input value={orderDisplay} onChange={event => setOrderDisplay(event.target.value)} placeholder="Test, imaging or procedure name"/></label>
              <label>Priority<select value={orderPriority} onChange={event => setOrderPriority(event.target.value)}><option value="ROUTINE">Routine</option><option value="URGENT">Urgent</option><option value="STAT">STAT</option></select></label>
              <label>Department<input value={orderDepartment} onChange={event => setOrderDepartment(event.target.value.toUpperCase())}/></label>
              <label>Clinical indication<input value={orderIndication} onChange={event => setOrderIndication(event.target.value)} placeholder="Required clinical indication"/></label>
              {orderCategory === "MEDICATION" && <>
                <label>Dose<input value={orderMedicationDose} onChange={event => setOrderMedicationDose(event.target.value)}/></label>
                <label>Dose unit<input value={orderMedicationUnit} onChange={event => setOrderMedicationUnit(event.target.value)}/></label>
                <label>Route<input value={orderMedicationRoute} onChange={event => setOrderMedicationRoute(event.target.value.toUpperCase())}/></label>
                <label>Frequency<input value={orderMedicationFrequency} onChange={event => setOrderMedicationFrequency(event.target.value)}/></label>
              </>}
              <button disabled={busy || !orderDisplay.trim() || !orderIndication.trim() || (orderCategory === "MEDICATION" && (!orderMedicationDose.trim() || !orderMedicationFrequency.trim()))} onClick={() => void perform(async () => {
                await ordersApi!.create({
                  patientId: selected.patientId, encounterId: selected.id,
                  orderNumber: "ORD-" + crypto.randomUUID().slice(0, 10).toUpperCase(),
                  categoryCode: orderCategory, display: orderDisplay.trim(), priorityCode: orderPriority,
                  codeSystem: null, orderCode: null, indication: orderIndication.trim(), instructions: null,
                  departmentCode: orderDepartment.trim() || null,
                  medicationDoseValue: orderCategory === "MEDICATION" ? orderMedicationDose.trim() : null,
                  medicationDoseUnit: orderCategory === "MEDICATION" ? orderMedicationUnit.trim() : null,
                  medicationRouteCode: orderCategory === "MEDICATION" ? orderMedicationRoute.trim() : null,
                  medicationFrequencyCode: orderCategory === "MEDICATION" ? orderMedicationFrequency.trim() : null,
                  medicationDuration: null, medicationQuantity: null, medicationQuantityUnit: null,
                });
                setOrderDisplay(""); setOrderIndication(""); setOrderMedicationDose(""); setOrderMedicationFrequency("");
              }, "Clinical order draft created.")}><Plus size={14}/> Create order draft</button>
            </div>}
            <div className="clinical-record-list">{orders.map(order => <article key={order.id}>
              <div className="clinical-encounter-top"><b>{order.display}</b><span className={"encounter-status " + order.statusCode.toLowerCase().replace("_","-")}>{order.statusCode.replace("_"," ")}</span></div>
              <strong>{order.categoryCode} · {order.priorityCode} · {order.orderNumber}</strong>
              <small>{order.departmentCode ?? "Unassigned department"} · {order.indication ?? "No indication"} · v{order.version}</small>
              {order.categoryCode === "MEDICATION" && <p className="clinical-form-hint">Medication safety status: {order.safetyAssessmentStatusCode}. Prescribing and pharmacy dispatch are blocked until the governed safety workflow is connected.</p>}
              <div className="clinical-order-actions">
                {canOrderSubmit && order.statusCode === "DRAFT" && order.categoryCode !== "MEDICATION" && <button disabled={busy} onClick={() => void perform(() => ordersApi!.submit(order.id), "Order submitted to its department.")}>Submit order</button>}
                {canOrderSubmit && order.statusCode === "DRAFT" && order.categoryCode === "MEDICATION" && <button disabled={busy} onClick={() => void perform(() => ordersApi!.requestMedicationSafetyAssessment(order.id), "Medication safety assessment requested.")}>Request safety review</button>}
                {canOrderAccept && order.statusCode === "SUBMITTED" && <button disabled={busy} onClick={() => void perform(() => ordersApi!.accept(order.id), "Department accepted the order.")}>Accept</button>}
                {canOrderExecute && order.statusCode === "ACCEPTED" && <button disabled={busy} onClick={() => void perform(() => ordersApi!.start(order.id), "Order execution started.")}>Start</button>}
                {canOrderExecute && order.statusCode === "IN_PROGRESS" && !["LABORATORY","IMAGING"].includes(order.categoryCode) && <><input aria-label="Optional result reference" value={orderResultReference} onChange={event => setOrderResultReference(event.target.value)} placeholder="Optional result reference"/><button disabled={busy} onClick={() => void perform(async () => { await ordersApi!.complete(order.id, orderResultReference.trim() || null); setOrderResultReference(""); }, "Order completed.")}>Complete</button></>}
                {canOrderReplace && ["DRAFT","SUBMITTED","ACCEPTED","IN_PROGRESS"].includes(order.statusCode) && <div className="clinical-create-grid">
                  <label>Replacement order number<input value={replacementOrderNumber} onChange={event => setReplacementOrderNumber(event.target.value)} placeholder="New unique order number"/></label>
                  <label>Replacement reason<input value={replacementReason} onChange={event => setReplacementReason(event.target.value)} placeholder="Required reason for replacing this order"/></label>
                  <button disabled={busy || !replacementReason.trim()} onClick={() => void perform(async () => {
                    await ordersApi!.replace(order.id, replacementOrderNumber.trim() || "ORD-REPL-" + crypto.randomUUID().slice(0, 8).toUpperCase(), replacementReason.trim());
                    setReplacementOrderNumber(""); setReplacementReason("");
                  }, "Prior order cancelled and linked replacement draft created.")}>Replace order</button>
                </div>}
                {canOrderCancel && !["COMPLETED","CANCELLED","REJECTED"].includes(order.statusCode) && <button disabled={busy || !orderReason.trim()} onClick={() => void perform(() => ordersApi!.cancel(order.id, orderReason.trim()), "Order cancelled.")}>Cancel</button>}
              </div>
              {canOrderRead && ["LABORATORY","IMAGING"].includes(order.categoryCode) && (order.statusCode === "IN_PROGRESS" || order.statusCode === "COMPLETED") && <ClinicalOrderResultsPanel organizationId={organizationId} branchId={branchId} order={order} canRead={canOrderRead} canExecute={canOrderExecute} canReview={permissions.includes("ORDER.DEPARTMENT_REVIEW")} onUpdated={() => void loadAll()}/>}
              <ClinicalOrderReplacementPanel organizationId={organizationId} branchId={branchId} order={order} canReplace={permissions.includes("ORDER.REPLACE")} onUpdated={() => void loadAll()}/>
            </article>)}{!orders.length && <p className="clinical-empty">No clinical orders are linked to this encounter.</p>}</div>
            {canOrderCancel && <label>Cancellation reason<input value={orderReason} onChange={event => setOrderReason(event.target.value)} placeholder="Required before cancelling an order"/></label>}
          </section>}
          {panel === "medications" && <section className="clinical-section clinical-form">
            <div className="clinical-section-title"><div><span className="clinical-kicker">MEDICATION RECONCILIATION</span><h3>Draft medication plans</h3></div></div>
            <p className="clinical-form-hint">Draft only. No drug catalog validation, allergy checking, prescribing, dispensing or pharmacy transmission is performed by this milestone.</p>
            {canManage && selected.statusCode === "IN_PROGRESS" && <div className="clinical-create-grid">
              <label>Medication display<input value={medicationDisplay} onChange={event => setMedicationDisplay(event.target.value)}/></label>
              <label>Dose<input value={medicationDose} onChange={event => setMedicationDose(event.target.value)}/></label>
              <button disabled={busy || !medicationDisplay.trim()} onClick={() => void perform(async () => {
                await clinicalApi!.addMedicationPlan(selected.id, { medicationDisplay, medicationCode: null, dose: medicationDose || null, route: null, frequency: null, duration: null, quantity: null, instructions: null }); setMedicationDisplay(""); setMedicationDose("");
              }, "Draft medication plan saved.")}><Plus size={14}/> Save draft plan</button>
            </div>}
            <div className="clinical-record-list">{medications.map(item => <article key={item.id}><div className="clinical-encounter-top"><b>{item.medicationDisplay}</b><span className="encounter-status draft">DRAFT ONLY</span></div><strong>{item.dose ?? "Dose not specified"}</strong><small>Authored by {item.authoredByIdentityId}</small></article>)}{!medications.length && <p className="clinical-empty">No medication plans recorded.</p>}</div>
          </section>}
          <div className="clinical-actions"><span><Stethoscope size={14}/> Authenticated API · branch-scoped · audit logged</span><div>
            {canManage && selected.statusCode === "IN_PROGRESS" && <><button className="clinical-save" disabled={busy} onClick={() => void perform(() => clinicalApi!.cancelEncounter(selected.id), "Encounter cancelled.")}>Cancel encounter</button>
              <button className="clinical-close" disabled={busy || !notes.some(note => note.statusCode === "SIGNED")} onClick={() => void perform(() => clinicalApi!.completeEncounter(selected.id), "Encounter completed.")}>Complete encounter</button></>}
          </div></div>
        </>}
      </main>
    </div>
  </div>;
}
