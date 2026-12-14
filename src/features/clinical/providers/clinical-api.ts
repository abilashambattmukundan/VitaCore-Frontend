import { apiGet, apiPost, apiPut } from "../../../app/api/api-client";

export type ClinicalEncounter = {
  id: string; patientId: string; encounterNumber: string; encounterType: string;
  reason: string; occurredAtUtc: string; statusCode: "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  completedAtUtc: string | null; cancelledAtUtc: string | null;
};
export type ClinicalObservation = {
  id: string; encounterId: string; recordedByIdentityId: string; code: string;
  display: string; numericValue: number | null; textValue: string | null;
  unit: string | null; effectiveAtUtc: string;
};
export type ClinicalNote = {
  id: string; encounterId: string; authoredByIdentityId: string; signedByIdentityId: string | null;
  noteType: string; subjective: string | null; objective: string | null; assessment: string | null;
  plan: string | null; statusCode: "DRAFT" | "SIGNED"; signedAtUtc: string | null;
};
export type ClinicalDiagnosis = {
  id: string; encounterId: string; recordedByIdentityId: string; codingSystem: string;
  code: string; display: string; categoryCode: string; isPrimary: boolean;
};
export type ClinicalMedicationPlan = {
  id: string; encounterId: string; authoredByIdentityId: string; medicationDisplay: string;
  medicationCode: string | null; dose: string | null; route: string | null; frequency: string | null;
  duration: string | null; quantity: number | null; instructions: string | null; statusCode: "DRAFT";
};
export type ClinicalContext = { organizationId: string; branchId: string };
const base = (organizationId: string) => `organizations/${encodeURIComponent(organizationId)}/clinical`;
const path = (organizationId: string, encounterId: string, resource = "") =>
  `${base(organizationId)}/encounters/${encodeURIComponent(encounterId)}${resource}`;

export function createClinicalApi(context: ClinicalContext) {
  if (!context.organizationId.trim() || !context.branchId.trim()) throw new Error("An authorized organization and branch context are required.");
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };
  const get = <T,>(url: string) => apiGet<T>(url, undefined, headers);
  const post = <T,>(url: string, body: unknown) => apiPost<T>(url, body, undefined, headers);
  return {
    listEncounters: () => get<ClinicalEncounter[]>(`${base(context.organizationId)}/encounters`),
    createEncounter: (input: { patientId: string; encounterNumber: string; encounterType: string; reason: string }) =>
      post<ClinicalEncounter>(`${base(context.organizationId)}/encounters`, input),
    listObservations: (id: string) => get<ClinicalObservation[]>(path(context.organizationId, id, "/observations")),
    addObservation: (id: string, input: { code: string; display: string; numericValue: number | null; textValue: string | null; unit: string | null }) =>
      post<ClinicalObservation>(path(context.organizationId, id, "/observations"), input),
    listNotes: (id: string) => get<ClinicalNote[]>(path(context.organizationId, id, "/notes")),
    addNote: (id: string, input: { noteType: string; subjective: string | null; objective: string | null; assessment: string | null; plan: string | null }) =>
      post<ClinicalNote>(path(context.organizationId, id, "/notes"), input),
    updateNote: (id: string, noteId: string, input: { noteType: string; subjective: string | null; objective: string | null; assessment: string | null; plan: string | null }) => apiPut<ClinicalNote>(path(context.organizationId, id, `/notes/${encodeURIComponent(noteId)}`), input, undefined, headers),
    signNote: (id: string, noteId: string) => post<ClinicalNote>(path(context.organizationId, id, `/notes/${encodeURIComponent(noteId)}/sign`), {}),
    listDiagnoses: (id: string) => get<ClinicalDiagnosis[]>(path(context.organizationId, id, "/diagnoses")),
    addDiagnosis: (id: string, input: { codingSystem: string; code: string; display: string; categoryCode: string; isPrimary: boolean }) =>
      post<ClinicalDiagnosis>(path(context.organizationId, id, "/diagnoses"), input),
    listMedicationPlans: (id: string) => get<ClinicalMedicationPlan[]>(path(context.organizationId, id, "/medication-plans")),
    addMedicationPlan: (id: string, input: { medicationDisplay: string; medicationCode: string | null; dose: string | null; route: string | null; frequency: string | null; duration: string | null; quantity: number | null; instructions: string | null }) =>
      post<ClinicalMedicationPlan>(path(context.organizationId, id, "/medication-plans"), input),
    completeEncounter: (id: string) => post<ClinicalEncounter>(path(context.organizationId, id, "/complete"), {}),
    cancelEncounter: (id: string) => post<ClinicalEncounter>(path(context.organizationId, id, "/cancel"), {}),
  };
}
