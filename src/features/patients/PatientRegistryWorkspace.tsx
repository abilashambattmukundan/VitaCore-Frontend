import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Activity, Check, ClipboardList, Plus, RefreshCw, Search, ShieldCheck, Users, UserRound, X } from "lucide-react";
import { useAuth } from "../auth/auth-context";
import { createPatientCareApi } from "./providers/patient-care-api";
import type { PatientConsent, PatientFamily, PatientFamilyListItem, PatientSummary } from "./providers/patient-care-api";
import "./patient-registry.css";

type RegistryTab = "patients" | "families" | "consent";
const relationshipOptions = ["SELF", "SPOUSE", "CHILD", "PARENT", "SIBLING", "GUARDIAN", "OTHER"];
const consentScopes = ["CLINICAL_RECORD", "RECORD_SUMMARY", "CARE_COORDINATION", "DATA_SHARING"];
const consentPurposes = ["DIRECT_CARE", "CARE_COORDINATION", "PATIENT_REQUEST", "RESEARCH"];
const today = new Date().toISOString().slice(0, 10);

function fullName(patient: PatientSummary) {
  return [patient.givenName, patient.familyName].filter(Boolean).join(" ");
}
function errorMessage(reason: unknown) {
  return reason instanceof Error ? reason.message : "The patient service request could not be completed.";
}

export function PatientRegistryWorkspace() {
  const auth = useAuth();
  const organization = auth.selectedOrganization;
  const branch = auth.selectedBranch;
  const permissions = organization?.permissions ?? [];
  const canRead = permissions.includes("PATIENT.READ") || permissions.includes("PATIENT.MANAGE");
  const canManage = permissions.includes("PATIENT.MANAGE");
  const canManageFamilies = permissions.includes("PATIENT.FAMILY_MANAGE");
  const organizationId = organization?.organizationId;
  const branchId = branch?.branchId;
  const api = useMemo(() => organizationId && branchId
    ? createPatientCareApi({ organizationId, branchId })
    : null, [organizationId, branchId]);

  const [tab, setTab] = useState<RegistryTab>("patients");
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [families, setFamilies] = useState<PatientFamilyListItem[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [selectedFamilyId, setSelectedFamilyId] = useState("");
  const [familyDetails, setFamilyDetails] = useState<PatientFamily | null>(null);
  const [consents, setConsents] = useState<PatientConsent[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [mrn, setMrn] = useState("");
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [preferredName, setPreferredName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [familyNumber, setFamilyNumber] = useState("");
  const [familyNameInput, setFamilyNameInput] = useState("");
  const [familyPatientId, setFamilyPatientId] = useState("");
  const [relationshipCode, setRelationshipCode] = useState("SELF");
  const [isPrimaryContact, setIsPrimaryContact] = useState(true);\n  const [familyMemberPatientId, setFamilyMemberPatientId] = useState("");\n  const [familyMemberRelationship, setFamilyMemberRelationship] = useState("CHILD");\n  const [familyMemberPrimary, setFamilyMemberPrimary] = useState(false);
  const [consentScope, setConsentScope] = useState("CLINICAL_RECORD");
  const [consentPurpose, setConsentPurpose] = useState("DIRECT_CARE");
  const [evidenceReference, setEvidenceReference] = useState("");

  const loadDirectory = useCallback(async (signal?: AbortSignal) => {
    if (!api || !canRead) return;
    setLoading(true);
    setError("");
    try {
      const [patientRows, familyRows] = await Promise.all([
        api.listPatients(query, signal),
        api.listFamilies(query, signal),
      ]);
      setPatients(patientRows);
      setFamilies(familyRows);
      setSelectedPatientId(current => patientRows.some(item => item.id === current) ? current : patientRows[0]?.id ?? "");
      setSelectedFamilyId(current => familyRows.some(item => item.id === current) ? current : familyRows[0]?.id ?? "");
    } catch (reason) {
      if (!signal?.aborted) setError(errorMessage(reason));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [api, canRead, query]);

  useEffect(() => {
    const controller = new AbortController();
    void loadDirectory(controller.signal);
    return () => controller.abort();
  }, [loadDirectory]);

  useEffect(() => {
    if (!api || !selectedPatientId || !canRead) { setConsents([]); return; }
    const controller = new AbortController();
    void api.listConsents(selectedPatientId, controller.signal)
      .then(setConsents)
      .catch(reason => { if (!controller.signal.aborted) setError(errorMessage(reason)); });
    return () => controller.abort();
  }, [api, selectedPatientId, canRead]);

  useEffect(() => {
    if (!api || !selectedFamilyId || !canRead) { setFamilyDetails(null); return; }
    const controller = new AbortController();
    void api.getFamily(selectedFamilyId, controller.signal)
      .then(setFamilyDetails)
      .catch(reason => { if (!controller.signal.aborted) setError(errorMessage(reason)); });
    return () => controller.abort();
  }, [api, selectedFamilyId, canRead]);

  const selectedPatient = patients.find(patient => patient.id === selectedPatientId) ?? null;
  const activeConsents = consents.filter(item => !item.revokedAtUtc && (!item.expiresAtUtc || new Date(item.expiresAtUtc) > new Date()));
  const stats = useMemo(() => ({
    patients: patients.length,
    families: families.length,
    activeConsents: activeConsents.length,
  }), [patients.length, families.length, activeConsents.length]);

  async function registerPatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!api || !canManage) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const created = await api.registerPatient({
        medicalRecordNumber: mrn.trim(), givenName: givenName.trim(), familyName: familyName.trim(),
        dateOfBirth, preferredName: preferredName.trim() || null, phone: phone.trim() || null, email: email.trim() || null,
      });
      setMrn(""); setGivenName(""); setFamilyName(""); setDateOfBirth(""); setPreferredName(""); setPhone(""); setEmail("");
      setShowPatientForm(false);
      setSelectedPatientId(created.id);
      setTab("patients");
      setNotice(`Patient ${created.medicalRecordNumber} was registered successfully.`);
      await loadDirectory();
      setSelectedPatientId(created.id);
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setSaving(false); }
  }

  async function createFamily(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!api || !canManageFamilies || !familyPatientId) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const created = await api.createFamily({
        familyNumber: familyNumber.trim(), displayName: familyNameInput.trim(), patientId: familyPatientId,
        relationshipCode, isPrimaryContact,
      });
      setFamilyNumber(""); setFamilyNameInput(""); setFamilyPatientId(""); setIsPrimaryContact(false);
      setSelectedFamilyId(created.id);
      setTab("families");
      setNotice(`Family ${created.familyNumber} was created and its first member linked.`);
      await loadDirectory();
      setSelectedFamilyId(created.id);
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setSaving(false); }
  }

  async function addFamilyMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!api || !selectedFamilyId || !canManageFamilies || !familyMemberPatientId) return;
    setSaving(true); setError(""); setNotice("");
    try {
      await api.addFamilyMember(selectedFamilyId, {
        patientId: familyMemberPatientId,
        relationshipCode: familyMemberRelationship,
        isPrimaryContact: familyMemberPrimary,
      });
      const [details] = await Promise.all([
        api.getFamily(selectedFamilyId),
        loadDirectory(),
      ]);
      setFamilyDetails(details);
      setFamilyMemberPatientId("");
      setFamilyMemberPrimary(false);
      setNotice("Patient linked to the family group. Family membership does not grant representative access.");
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setSaving(false); }
  }

  async function grantConsent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!api || !selectedPatient || !canManage) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const created = await api.grantConsent(selectedPatient.id, {
        scopeCode: consentScope, purposeCode: consentPurpose, evidenceReference: evidenceReference.trim() || null,
      });
      setConsents(current => [created, ...current]);
      setEvidenceReference("");
      setNotice("Consent record created and audit logged.");
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setSaving(false); }
  }

  async function revokeConsent(consentId: string) {
    if (!api || !selectedPatient || !canManage) return;
    setSaving(true); setError(""); setNotice("");
    try {
      await api.revokeConsent(selectedPatient.id, consentId);
      setConsents(current => current.map(item => item.id === consentId ? { ...item, revokedAtUtc: new Date().toISOString() } : item));
      setNotice("Consent revoked and audit logged.");
    } catch (reason) { setError(errorMessage(reason)); }
    finally { setSaving(false); }
  }

  if (!organization) return <div className="patient-registry-page"><div className="registry-empty">Select an organization to continue.</div></div>;
  if (!branch) return <div className="patient-registry-page"><div className="registry-empty">Select an authorized branch to access its patient records.</div></div>;
  if (!canRead) return <div className="patient-registry-page"><div className="registry-error">Your role does not have permission to read patient records.</div></div>;

  return <main className="patient-registry-page">
    <header className="registry-heading">
      <div><span className="section-kicker">PATIENT CORE · LIVE BACKEND</span><h1>Patient registry</h1><p>{organization.name} · {branch.name} · branch-scoped patient identity and family records</p></div>
      {canManage && <button className="button button-primary" onClick={() => setShowPatientForm(value => !value)}><Plus size={16}/>{showPatientForm ? "Close form" : "Register patient"}</button>}
    </header>
    <div className="registry-security"><ShieldCheck size={17}/><span>Authenticated hospital workflow. Patient data is fetched from the selected organization and branch; the backend independently enforces membership, permissions and audit logging.</span></div>
    {notice && <div className="registry-notice" role="status"><Check size={15}/>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={14}/></button></div>}
    {error && <div className="registry-error" role="alert">{error}</div>}
    <section className="registry-stats">
      <article><span>Patients in this branch</span><strong>{stats.patients}</strong><small>Maximum 100 per query</small></article>
      <article><span>Linked family groups</span><strong>{stats.families}</strong><small>Visible branch memberships</small></article>
      <article><span>Effective consents</span><strong>{stats.activeConsents}</strong><small>Selected patient</small></article>
    </section>
    {showPatientForm && canManage && <form className="registry-form" onSubmit={registerPatient}>
      <div className="registry-form-heading"><div><span className="section-kicker">NEW PATIENT</span><h2>Register patient record</h2></div></div>
      <label>Medical record number<input value={mrn} onChange={event => setMrn(event.target.value)} maxLength={40} required autoComplete="off"/></label>
      <label>Given name<input value={givenName} onChange={event => setGivenName(event.target.value)} maxLength={120} required/></label>
      <label>Family name<input value={familyName} onChange={event => setFamilyName(event.target.value)} maxLength={120} required/></label>
      <label>Date of birth<input type="date" value={dateOfBirth} onChange={event => setDateOfBirth(event.target.value)} max={today} required/></label>
      <label>Preferred name<input value={preferredName} onChange={event => setPreferredName(event.target.value)} maxLength={120}/></label>
      <label>Phone<input value={phone} onChange={event => setPhone(event.target.value)} maxLength={40} autoComplete="tel"/></label>
      <label>Email<input type="email" value={email} onChange={event => setEmail(event.target.value)} maxLength={320} autoComplete="email"/></label>
      <div className="registry-form-actions"><button type="button" className="button button-quiet" onClick={() => setShowPatientForm(false)}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? "Registering…" : "Register patient"}</button></div>
    </form>}
    <nav className="registry-tabs" aria-label="Patient registry sections">
      <button className={tab === "patients" ? "active" : ""} onClick={() => setTab("patients")}><UserRound size={15}/> Patient directory</button>
      <button className={tab === "families" ? "active" : ""} onClick={() => setTab("families")}><Users size={15}/> Family groups</button>
      <button className={tab === "consent" ? "active" : ""} onClick={() => setTab("consent")}><ShieldCheck size={15}/> Consent records</button>
    </nav>
    <div className="registry-toolbar">
      <label className="registry-search"><Search size={15}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search patient, MRN or family" aria-label="Search patient and family directory"/></label>
      <button className="button button-quiet" onClick={() => void loadDirectory()} disabled={loading}><RefreshCw size={15}/> Refresh</button>
    </div>
    {loading ? <div className="registry-empty" role="status">Loading patient records…</div> : tab === "patients" ? <section className="registry-panel">
      <div className="registry-panel-heading"><div><span className="section-kicker">PATIENT DIRECTORY</span><h2>Registered patients</h2><p>Patient identifiers and demographic summary for the selected branch.</p></div><span className="registry-count">{patients.length} records</span></div>
      {patients.length === 0 ? <div className="registry-empty">No patient records found for this branch or search.</div> : <div className="registry-table-wrap"><table className="registry-table"><thead><tr><th>Patient</th><th>Medical record number</th><th>Date of birth</th><th>Record ID</th><th/></tr></thead><tbody>{patients.map(patient => <tr key={patient.id}><td><strong>{fullName(patient)}</strong>{patient.preferredName && <small>Preferred: {patient.preferredName}</small>}</td><td>{patient.medicalRecordNumber}</td><td>{patient.dateOfBirth}</td><td><small>{patient.id}</small></td><td><button className="registry-link" onClick={() => { setSelectedPatientId(patient.id); setTab("consent"); }}>Consent records</button></td></tr>)}</tbody></table></div>}
    </section> : tab === "families" ? <section className="registry-panel">
      <div className="registry-panel-heading"><div><span className="section-kicker">FAMILY DIRECTORY</span><h2>Linked family groups</h2><p>Family membership is separate from representative authority and patient consent.</p></div></div>
      {canManageFamilies && <form className="registry-family-form" onSubmit={createFamily}>
        <label>Family number<input value={familyNumber} onChange={event => setFamilyNumber(event.target.value)} maxLength={40} required/></label>
        <label>Family display name<input value={familyNameInput} onChange={event => setFamilyNameInput(event.target.value)} maxLength={160} required/></label>
        <label>First patient<select value={familyPatientId} onChange={event => setFamilyPatientId(event.target.value)} required><option value="">Select patient</option>{patients.map(patient => <option key={patient.id} value={patient.id}>{fullName(patient)} · {patient.medicalRecordNumber}</option>)}</select></label>
        <label>Relationship<select value={relationshipCode} onChange={event => setRelationshipCode(event.target.value)}>{relationshipOptions.map(code => <option key={code} value={code}>{code.replaceAll("_", " ")}</option>)}</select></label>
        <label className="registry-check"><input type="checkbox" checked={isPrimaryContact} onChange={event => setIsPrimaryContact(event.target.checked)}/> Primary contact</label>
        <button className="button button-primary" type="submit" disabled={saving || !familyPatientId}><Plus size={14}/>{saving ? "Creating…" : "Create family and link patient"}</button>
      </form>}
      {families.length === 0 ? <div className="registry-empty">No family groups are linked to patients in this branch.</div> : <div className="registry-family-list">{families.map(family => <button key={family.id} className={selectedFamilyId === family.id ? "registry-family-card selected" : "registry-family-card"} onClick={() => setSelectedFamilyId(family.id)}><span><strong>{family.displayName}</strong><small>{family.familyNumber}</small></span><b>{family.memberCount} members</b></button>)}</div>}
      {familyDetails && <div className="registry-family-details"><h3>{familyDetails.displayName} · Members</h3>{familyDetails.members.map(member => <div key={member.patientId}><span><strong>{member.givenName} {member.familyName}</strong><small>{member.medicalRecordNumber} · {member.relationshipCode}</small></span>{member.isPrimaryContact && <span className="registry-primary">Primary contact</span>}</div>)}
        {canManageFamilies && <form className="registry-member-form" onSubmit={addFamilyMember}>
          <label>Link another patient<select value={familyMemberPatientId} onChange={event => setFamilyMemberPatientId(event.target.value)} required><option value="">Select patient</option>{patients.filter(patient => !familyDetails.members.some(member => member.patientId === patient.id)).map(patient => <option key={patient.id} value={patient.id}>{fullName(patient)} · {patient.medicalRecordNumber}</option>)}</select></label>
          <label>Relationship<select value={familyMemberRelationship} onChange={event => setFamilyMemberRelationship(event.target.value)}>{relationshipOptions.map(code => <option key={code}>{code}</option>)}</select></label>
          <label className="registry-check"><input type="checkbox" checked={familyMemberPrimary} onChange={event => setFamilyMemberPrimary(event.target.checked)}/> Primary contact</label>
          <button className="button button-primary" type="submit" disabled={saving || !familyMemberPatientId}><Plus size={14}/> Link patient</button>
        </form>}
      </div>}
    </section> : <section className="registry-panel">
      <div className="registry-panel-heading"><div><span className="section-kicker">CONSENT GOVERNANCE</span><h2>Patient consent records</h2><p>Grant and revoke organization-managed consent records. Each mutation is audit logged.</p></div></div>
      <label className="registry-patient-select">Patient<select value={selectedPatientId} onChange={event => setSelectedPatientId(event.target.value)}><option value="">Select patient</option>{patients.map(patient => <option key={patient.id} value={patient.id}>{fullName(patient)} · {patient.medicalRecordNumber}</option>)}</select></label>
      {selectedPatient && canManage && <form className="registry-consent-form" onSubmit={grantConsent}>
        <label>Consent scope<select value={consentScope} onChange={event => setConsentScope(event.target.value)}>{consentScopes.map(code => <option key={code}>{code}</option>)}</select></label>
        <label>Purpose<select value={consentPurpose} onChange={event => setConsentPurpose(event.target.value)}>{consentPurposes.map(code => <option key={code}>{code}</option>)}</select></label>
        <label>Evidence reference<input value={evidenceReference} onChange={event => setEvidenceReference(event.target.value)} maxLength={160} placeholder="Vault reference (not document contents)"/></label>
        <button className="button button-primary" type="submit" disabled={saving}><Plus size={14}/> Grant consent</button>
      </form>}
      {!selectedPatient ? <div className="registry-empty">Select a patient to view consent records.</div> : consents.length === 0 ? <div className="registry-empty">No consent records are stored for this patient.</div> : <div className="registry-consent-list">{consents.map(consent => {
        const effective = !consent.revokedAtUtc && (!consent.expiresAtUtc || new Date(consent.expiresAtUtc) > new Date());
        return <article key={consent.id}><div><strong>{consent.scopeCode}</strong><small>{consent.purposeCode} · Granted {new Date(consent.grantedAtUtc).toLocaleString()}</small>{consent.evidenceReference && <small>Evidence reference: {consent.evidenceReference}</small>}</div><span className={effective ? "registry-status effective" : "registry-status"}>{effective ? "Effective" : consent.revokedAtUtc ? "Revoked" : "Expired"}</span>{canManage && effective && <button className="registry-revoke" onClick={() => void revokeConsent(consent.id)} disabled={saving}>Revoke</button>}</article>;
      })}</div>}
      {!canManage && <div className="registry-muted"><Activity size={14}/> Read-only access. Your role cannot grant or revoke consent.</div>}
    </section>}
    <p className="registry-footnote"><ClipboardList size={14}/> This workspace is connected to the organization patient APIs. It does not provide patient self-service login, identity-provider verification, appointment booking, clinical document delivery or representative authority management.</p>
  </main>;
}
