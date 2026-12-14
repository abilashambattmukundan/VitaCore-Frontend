import { apiGet, apiPost } from "../../../app/api/api-client";

export type AllergyStatement = {
  id: string; patientId: string; substanceDisplay: string; substanceCodeSystem: string | null;
  substanceCode: string | null; reaction: string; severityCode: string; clinicalStatusCode: string;
  verificationStatusCode: "UNVERIFIED" | "VERIFIED" | "ENTERED_IN_ERROR";
  sourceCode: string; recordedByIdentityId: string; verifiedByIdentityId: string | null;
  onsetAtUtc: string | null; recordedAtUtc: string; verifiedAtUtc: string | null;
};
export type AllergyReconciliation = {
  id: string; patientId: string; statusCode: "RECONCILIATION_REQUIRED" | "REVIEWED_NO_KNOWN_ALLERGIES" | "ALLERGIES_RECORDED";
  sourceCode: string; sourceReference: string | null; notes: string | null;
  recordedByIdentityId: string; reviewedByIdentityId: string | null; recordedAtUtc: string;
  reviewedAtUtc: string | null; version: number;
};
export type MedicationReconciliation = {
  id: string; patientId: string; statusCode: "UNKNOWN" | "RECONCILIATION_REQUIRED" | "REVIEWED_NO_CURRENT_MEDICATION" | "MEDICATIONS_RECORDED";
  sourceCode: string; sourceReference: string | null; notes: string | null;
  recordedByIdentityId: string; reviewedByIdentityId: string | null; reconciledAtUtc: string;
  reviewedAtUtc: string | null; version: number;
};
export type MedicationStatement = {
  id: string; reconciliationId: string; medicationDisplay: string;
  medicationCodeSystem: string | null; medicationCode: string | null;
  statusCode: string; sourceCode: string; dose: string | null; route: string | null;
  frequency: string | null; effectiveFromUtc: string | null; effectiveToUtc: string | null;
  recordedByIdentityId: string;
};
export type MedicationSafetyContext = { organizationId: string; branchId: string };

export function createMedicationSafetyApi(context: MedicationSafetyContext) {
  if (!context.organizationId.trim() || !context.branchId.trim())
    throw new Error("An authorized organization and branch context are required.");
  const root = `organizations/${encodeURIComponent(context.organizationId)}/patients`;
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };
  const patientPath = (patientId: string, suffix: string) =>
    `${root}/${encodeURIComponent(patientId)}/${suffix}`;
  const get = <T,>(url: string) => apiGet<T>(url, undefined, headers);
  const post = <T,>(url: string, body: unknown) => apiPost<T>(url, body, undefined, headers);
  return {
    listAllergies: async (patientId: string) =>
      (await get<{ items: AllergyStatement[]; reconciliationRequired: boolean }>(patientPath(patientId, "allergies"))).items,
    addAllergy: (patientId: string, input: {
      substanceDisplay: string; substanceCodeSystem: string | null; substanceCode: string | null;
      reaction: string; severityCode: string; clinicalStatusCode: string; sourceCode: string;
      onsetAtUtc: string | null;
    }) => post<AllergyStatement>(patientPath(patientId, "allergies"), input),
    verifyAllergy: (patientId: string, allergyId: string) =>
      post<AllergyStatement>(patientPath(patientId, `allergies/${encodeURIComponent(allergyId)}/verify`), {}),
    enterAllergyInError: (patientId: string, allergyId: string, reason: string) =>
      post<AllergyStatement>(patientPath(patientId, `allergies/${encodeURIComponent(allergyId)}/entered-in-error`), { reason }),
    listAllergyReconciliations: async (patientId: string) =>
      (await get<{ items: AllergyReconciliation[]; currentStatus: string }>(
        patientPath(patientId, "allergy-reconciliation"))).items,
    createAllergyReconciliation: (patientId: string, input: {
      sourceCode: string; sourceReference: string | null; notes: string | null;
    }) => post<AllergyReconciliation>(patientPath(patientId, "allergy-reconciliation"), input),
    reviewAllergyReconciliation: (patientId: string, reconciliationId: string,
      decisionCode: "REVIEWED_NO_KNOWN_ALLERGIES" | "ALLERGIES_RECORDED") =>
      post<AllergyReconciliation>(patientPath(patientId,
        `allergy-reconciliation/${encodeURIComponent(reconciliationId)}/review`), { decisionCode }),
    listReconciliations: async (patientId: string) =>
      (await get<{ items: MedicationReconciliation[]; authorizationReady: boolean }>(
        patientPath(patientId, "medication-reconciliation"))).items,
    createReconciliation: (patientId: string, input: {
      statusCode: "UNKNOWN" | "RECONCILIATION_REQUIRED"; sourceCode: string;
      sourceReference: string | null; notes: string | null;
    }) => post<MedicationReconciliation>(patientPath(patientId, "medication-reconciliation"), input),
    reviewReconciliation: (patientId: string, reconciliationId: string,
      decisionCode: "REVIEWED_NO_CURRENT_MEDICATION" | "MEDICATIONS_RECORDED") =>
      post<MedicationReconciliation>(patientPath(patientId,
        `medication-reconciliation/${encodeURIComponent(reconciliationId)}/review`), { decisionCode }),
    listStatements: (patientId: string, reconciliationId: string) =>
      get<MedicationStatement[]>(patientPath(patientId,
        `medication-reconciliation/${encodeURIComponent(reconciliationId)}/statements`)),
    addStatement: (patientId: string, reconciliationId: string, input: {
      medicationDisplay: string; medicationCodeSystem: string | null; medicationCode: string | null;
      statusCode: string; sourceCode: string; dose: string | null; route: string | null;
      frequency: string | null; effectiveFromUtc: string | null; effectiveToUtc: string | null;
    }) => post<MedicationStatement>(patientPath(patientId,
      `medication-reconciliation/${encodeURIComponent(reconciliationId)}/statements`), input),
  };
}
