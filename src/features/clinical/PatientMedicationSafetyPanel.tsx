import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, RefreshCw, ShieldAlert } from "lucide-react";
import {
  createMedicationSafetyApi, type AllergyStatement, type AllergyReconciliation, type MedicationReconciliation,
  type MedicationStatement,
} from "./providers/medication-safety-api";

export function hasMedicationReconciliationReviewPermission(permissions: string[]): boolean {
  return permissions.includes("MEDICATION.RECONCILE_REVIEW");
}

type Props = {
  organizationId: string;
  branchId: string;
  patientId: string;
  permissions: string[];
};

export function PatientMedicationSafetyPanel({ organizationId, branchId, patientId, permissions }: Props) {
  const api = useMemo(() => createMedicationSafetyApi({ organizationId, branchId }), [organizationId, branchId]);
  const canReadAllergies = permissions.some(x => ["ALLERGY.READ", "ALLERGY.MANAGE", "ALLERGY.VERIFY"].includes(x));
  const canManageAllergies = permissions.includes("ALLERGY.MANAGE");
  const canVerifyAllergies = permissions.includes("ALLERGY.VERIFY");
  const canReconcile = permissions.includes("MEDICATION.RECONCILE");
  const canReviewReconciliation = hasMedicationReconciliationReviewPermission(permissions);
  const [allergies, setAllergies] = useState<AllergyStatement[]>([]);
  const [allergyReviews, setAllergyReviews] = useState<AllergyReconciliation[]>([]);
  const [reconciliations, setReconciliations] = useState<MedicationReconciliation[]>([]);
  const [statements, setStatements] = useState<MedicationStatement[]>([]);
  const [selectedReconciliationId, setSelectedReconciliationId] = useState("");
  const [substance, setSubstance] = useState("");
  const [reaction, setReaction] = useState("");
  const [enteredInErrorReason, setEnteredInErrorReason] = useState("");
  const [severity, setSeverity] = useState("UNKNOWN");
  const [allergySource, setAllergySource] = useState("PATIENT_REPORTED");
  const [medication, setMedication] = useState("");
  const [dose, setDose] = useState("");
  const [medicationSource, setMedicationSource] = useState("PATIENT_REPORTED");
  const [reconciliationNotes, setReconciliationNotes] = useState("");
  const [sourceReference, setSourceReference] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    if (!patientId) return;
    setLoading(true); setError("");
    try {
      const [allergyRows, allergyReviewRows, reconciliationRows] = await Promise.all([
        canReadAllergies ? api.listAllergies(patientId) : Promise.resolve([]),
        canReadAllergies ? api.listAllergyReconciliations(patientId) : Promise.resolve([]),
        canReconcile ? api.listReconciliations(patientId) : Promise.resolve([]),
      ]);
      setAllergies(allergyRows); setAllergyReviews(allergyReviewRows); setReconciliations(reconciliationRows);
      setSelectedReconciliationId(current => reconciliationRows.some(x => x.id === current)
        ? current : reconciliationRows[0]?.id ?? "");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load patient medication safety records."); }
    finally { setLoading(false); }
  }, [api, patientId, canReadAllergies, canReconcile]);

  useEffect(() => { setAllergies([]); setAllergyReviews([]); setReconciliations([]); setStatements([]); void load(); }, [load]);

  useEffect(() => {
    if (!selectedReconciliationId || !canReconcile) { setStatements([]); return; }
    let active = true;
    void api.listStatements(patientId, selectedReconciliationId).then(rows => { if (active) setStatements(rows); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load medication statements."); });
    return () => { active = false; };
  }, [api, patientId, selectedReconciliationId, canReconcile]);

  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(message); await load(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The medication safety action failed."); }
    finally { setBusy(false); }
  }

  const selectedReconciliation = reconciliations.find(x => x.id === selectedReconciliationId) ?? null;
  const hasOpenAllergyReview = allergyReviews[0]?.statusCode === "RECONCILIATION_REQUIRED";
  if (!canReadAllergies && !canReconcile) return <section className="clinical-section"><div className="clinical-safety"><ShieldAlert size={16}/> Your account does not have permission to view allergy or medication reconciliation records.</div></section>;

  return <section className="clinical-section clinical-form">
    <div className="clinical-section-title"><div><span className="clinical-kicker">PATIENT SAFETY · STAGE 4B</span><h3>Allergies & medication reconciliation</h3></div>
      <button className="clinical-refresh" onClick={() => void load()} disabled={loading || busy}><RefreshCw size={14}/></button>
    </div>
    <div className="clinical-safety"><AlertTriangle size={16}/><span><b>Safety gate:</b> unverified or missing allergy data is not a negative allergy history. This workflow records source and reviewer attribution; it does not run drug interaction, dose, renal, hepatic, pregnancy or formulary checks. Medication authorization remains blocked until the governed clinical safety service and prescriber privilege checks are connected.</span></div>
    {error && <div className="clinical-notice clinical-error" role="alert">{error}</div>}
    {notice && <div className="clinical-notice"><CheckCircle2 size={15}/>{notice}</div>}
    {canReadAllergies && <div className="clinical-section">
      <div className="clinical-section-title"><div><span className="clinical-kicker">ALLERGY RECORD</span><h3>Allergy statements</h3></div></div>
      {canManageAllergies && <div className="clinical-create-grid">
        <label>Substance<input value={substance} onChange={e => setSubstance(e.target.value)} placeholder="e.g. Penicillin"/></label>
        <label>Reaction<input value={reaction} onChange={e => setReaction(e.target.value)} placeholder="Document reported reaction"/></label>
        <label>Severity<select value={severity} onChange={e => setSeverity(e.target.value)}><option value="UNKNOWN">Unknown</option><option value="MILD">Mild</option><option value="MODERATE">Moderate</option><option value="SEVERE">Severe</option></select></label>
        <label>Source<select value={allergySource} onChange={e => setAllergySource(e.target.value)}><option value="PATIENT_REPORTED">Patient reported</option><option value="CAREGIVER_REPORTED">Caregiver reported</option><option value="EXTERNAL_RECORD">External record</option><option value="CLINICIAN_OBSERVED">Clinician observed</option></select></label>
        <button disabled={busy || !substance.trim() || !reaction.trim()} onClick={() => void run(async () => {
          await api.addAllergy(patientId, { substanceDisplay: substance.trim(), substanceCodeSystem: null, substanceCode: null,
            reaction: reaction.trim(), severityCode: severity, clinicalStatusCode: "ACTIVE", sourceCode: allergySource, onsetAtUtc: null });
          setSubstance(""); setReaction("");
        }, "Allergy statement recorded as unverified.")}><Plus size={14}/> Record allergy</button>
      </div>}
      <div className="clinical-section">
        <div className="clinical-section-title"><div><span className="clinical-kicker">EXPLICIT CLINICAL REVIEW</span><h3>Patient allergy history decision</h3></div></div>
        <p className="clinical-form-hint">A verified negative allergy history must be recorded explicitly by an authorized reviewer. An empty allergy list remains UNKNOWN.</p>
        {canManageAllergies && !hasOpenAllergyReview && <button disabled={busy} onClick={() => void run(async () => {
          await api.createAllergyReconciliation(patientId, { sourceCode: "CLINICIAN_INTERVIEW",
            sourceReference: null, notes: null });
        }, "Allergy reconciliation started.")}>Start allergy review</button>}
        <div className="clinical-record-list">{allergyReviews.map(review => <article key={review.id}>
          <div className="clinical-encounter-top"><b>{review.sourceCode}</b><span className={"encounter-status " + review.statusCode.toLowerCase().replaceAll("_","-")}>{review.statusCode.replaceAll("_"," ")}</span></div>
          <small>{new Date(review.recordedAtUtc).toLocaleString()} · version {review.version} · {review.reviewedByIdentityId ? "Reviewed by " + review.reviewedByIdentityId : "Awaiting authorized review"}</small>
          {review.statusCode === "RECONCILIATION_REQUIRED" && canVerifyAllergies && <>
            <button disabled={busy} onClick={() => void run(() => api.reviewAllergyReconciliation(patientId, review.id, "REVIEWED_NO_KNOWN_ALLERGIES"), "Reviewed no known allergies decision recorded.")}>Review: no known allergies</button>
            <button disabled={busy} onClick={() => void run(() => api.reviewAllergyReconciliation(patientId, review.id, "ALLERGIES_RECORDED"), "Allergies recorded decision confirmed.")}>Review: allergies recorded</button>
          </>}
        </article>)}{!allergyReviews.length && <p className="clinical-empty">Allergy history status: UNKNOWN. Start a review; do not infer a negative history.</p>}</div>
      </div>
      <div className="clinical-record-list">{allergies.map(item => <article key={item.id}>
        <div className="clinical-encounter-top"><b>{item.substanceDisplay}</b><span className={"encounter-status " + item.verificationStatusCode.toLowerCase().replaceAll("_","-")}>{item.verificationStatusCode.replaceAll("_"," ")}</span></div>
        <strong>{item.reaction} · {item.severityCode}</strong><small>{item.sourceCode} · {item.clinicalStatusCode} · recorded {new Date(item.recordedAtUtc).toLocaleString()}</small>
        {canVerifyAllergies && item.verificationStatusCode === "UNVERIFIED" && <button disabled={busy} onClick={() => void run(() => api.verifyAllergy(patientId, item.id), "Allergy verification recorded.")}>Verify statement</button>}
        {canManageAllergies && item.verificationStatusCode !== "ENTERED_IN_ERROR" && <div className="clinical-create-grid">
          <label>Correction reason<input value={enteredInErrorReason} onChange={e => setEnteredInErrorReason(e.target.value)} placeholder="Required reason; original statement is retained"/></label>
          <button disabled={busy || !enteredInErrorReason.trim()} onClick={() => void run(async () => {
            await api.enterAllergyInError(patientId, item.id, enteredInErrorReason.trim());
            setEnteredInErrorReason("");
          }, "Allergy assertion marked entered in error with attribution.")}>Mark entered in error</button>
        </div>}
      </article>)}{!allergies.length && <p className="clinical-empty">No allergy statements are recorded. This does not mean the patient has no known allergies.</p>}</div>
    </div>}
    {canReconcile && <div className="clinical-section">
      <div className="clinical-section-title"><div><span className="clinical-kicker">MEDICATION HISTORY</span><h3>Reconciliation snapshots</h3></div></div>
      <div className="clinical-create-grid">
        <label>Source reference<input value={sourceReference} onChange={e => setSourceReference(e.target.value)} placeholder="External record / interview reference"/></label>
        <label>Review notes<input value={reconciliationNotes} onChange={e => setReconciliationNotes(e.target.value)} placeholder="Context for the reconciliation"/></label>
        <button disabled={busy} onClick={() => void run(async () => {
          const row = await api.createReconciliation(patientId, { statusCode: "RECONCILIATION_REQUIRED",
            sourceCode: "CLINICIAN_REVIEW", sourceReference: sourceReference.trim() || null,
            notes: reconciliationNotes.trim() || null });
          setSelectedReconciliationId(row.id); setSourceReference(""); setReconciliationNotes("");
        }, "Reconciliation snapshot created and requires review.")}>Start reconciliation</button>
      </div>
      <div className="clinical-record-list">{reconciliations.map(item => <article key={item.id}>
        <div className="clinical-encounter-top"><b>{item.sourceCode}</b><span className={"encounter-status " + item.statusCode.toLowerCase().replaceAll("_","-")}>{item.statusCode.replaceAll("_"," ")}</span></div>
        <small>{new Date(item.reconciledAtUtc).toLocaleString()} · version {item.version} · {item.sourceReference ?? "No external reference"}</small>
        <button disabled={busy} onClick={() => setSelectedReconciliationId(item.id)}>View snapshot</button>
        {item.statusCode === "RECONCILIATION_REQUIRED" && canReviewReconciliation && <>
          <button disabled={busy} onClick={() => void run(() => api.reviewReconciliation(patientId, item.id, "REVIEWED_NO_CURRENT_MEDICATION"), "Reviewed no current medication decision recorded.")}>Review: no current medication</button>
          <button disabled={busy} onClick={() => void run(() => api.reviewReconciliation(patientId, item.id, "MEDICATIONS_RECORDED"), "Medications recorded decision confirmed.")}>Review: medications recorded</button>
        </>}
      </article>)}{!reconciliations.length && <p className="clinical-empty">Medication history has not been reconciled. Missing history is not evidence that the patient takes no medication.</p>}</div>
      {selectedReconciliation && <div className="clinical-section">
        <h3>Medication statements · {selectedReconciliation.statusCode}</h3>
        {!["REVIEWED_NO_CURRENT_MEDICATION", "MEDICATIONS_RECORDED"].includes(selectedReconciliation.statusCode) && <div className="clinical-create-grid">
          <label>Medication<input value={medication} onChange={e => setMedication(e.target.value)} placeholder="Medication name"/></label>
          <label>Dose<input value={dose} onChange={e => setDose(e.target.value)} placeholder="Dose as reported"/></label>
          <label>Source<select value={medicationSource} onChange={e => setMedicationSource(e.target.value)}><option value="PATIENT_REPORTED">Patient reported</option><option value="CAREGIVER_REPORTED">Caregiver reported</option><option value="EXTERNAL_RECORD">External record</option><option value="PHARMACY_RECORD">Pharmacy record</option></select></label>
          <button disabled={busy || !medication.trim()} onClick={() => void run(async () => {
            await api.addStatement(patientId, selectedReconciliation.id, { medicationDisplay: medication.trim(),
              medicationCodeSystem: null, medicationCode: null, statusCode: "REPORTED", sourceCode: medicationSource,
              dose: dose.trim() || null, route: null, frequency: null, effectiveFromUtc: null, effectiveToUtc: null });
            setMedication(""); setDose("");
          }, "Source-aware medication statement recorded.")}><Plus size={14}/> Add statement</button>
        </div>}
        <div className="clinical-record-list">{statements.map(item => <article key={item.id}><b>{item.medicationDisplay}</b><strong>{item.dose ?? "Dose not documented"} · {item.statusCode}</strong><small>{item.sourceCode} · {item.recordedByIdentityId}</small></article>)}{!statements.length && <p className="clinical-empty">No medication statements in this snapshot. Confirm explicitly during clinical review; do not infer an empty list means no current medication.</p>}</div>
      </div>}
    </div>}
  </section>;
}
