import { apiGet, apiPost } from "../../../app/api/api-client";

export type PatientCareContext = { organizationId: string; branchId: string };
export type PatientSummary = { id: string; medicalRecordNumber: string; givenName: string; familyName: string; preferredName: string | null; dateOfBirth: string };
export type RegisterPatientInput = { medicalRecordNumber: string; givenName: string; familyName: string; dateOfBirth: string; preferredName?: string | null; phone?: string | null; email?: string | null };
export type PatientConsent = { id: string; scopeCode: string; purposeCode: string; grantedAtUtc: string; expiresAtUtc: string | null; revokedAtUtc: string | null; evidenceReference: string | null };
export type GrantPatientConsentInput = { scopeCode: string; purposeCode: string; expiresAtUtc?: string | null; evidenceReference?: string | null };
export type PatientFamilyMember = { patientId: string; medicalRecordNumber: string; givenName: string; familyName: string; relationshipCode: string; isPrimaryContact: boolean };
export type PatientFamily = { id: string; familyNumber: string; displayName: string; members: PatientFamilyMember[] };
export type PatientFamilyListItem = { id: string; familyNumber: string; displayName: string; memberCount: number };
export type CreatePatientFamilyInput = {
  familyNumber: string; displayName: string; patientId?: string | null;
  relationshipCode?: string | null; isPrimaryContact?: boolean;
};
export type AddPatientFamilyMemberInput = { patientId: string; relationshipCode: string; isPrimaryContact: boolean };
export type RepresentativeAuthorization = { id: string; patientId: string; representativePatientId: string; authorityCode: string; scopeCode: string; grantedAtUtc: string; expiresAtUtc: string | null; revokedAtUtc: string | null };
export type GrantRepresentativeInput = { representativePatientId: string; authorityCode: string; scopeCode: string; expiresAtUtc?: string | null; evidenceReference: string };
export type InsuranceCoverage = { id: string; patientId: string | null; familyId: string | null; coverageOrder: string; payerCode: string; verificationStatus: string; effectiveFrom: string; effectiveTo: string | null };
export type CreateInsuranceCoverageInput = { patientId?: string | null; familyId?: string | null; coverageOrder: string; payerCode: string; coverageVaultReference: string; effectiveFrom: string; effectiveTo?: string | null };

const organizationPath = (organizationId: string) => `organizations/${encodeURIComponent(organizationId)}`;

export function createPatientCareApi(context: PatientCareContext) {
  if (!context.organizationId.trim() || !context.branchId.trim()) throw new Error("An authorized organization and branch context are required.");
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };
  const patientsPath = `${organizationPath(context.organizationId)}/patients`;
  const familiesPath = `${organizationPath(context.organizationId)}/patient-families`;
  return {
    listPatients: (search?: string, signal?: AbortSignal) => {
      const query = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      return apiGet<PatientSummary[]>(`${patientsPath}/${query}`, signal, headers);
    },
    registerPatient: (input: RegisterPatientInput, signal?: AbortSignal) => apiPost<PatientSummary>(`${patientsPath}/`, input, signal, headers),
    listConsents: (patientId: string, signal?: AbortSignal) => apiGet<PatientConsent[]>(`${patientsPath}/${encodeURIComponent(patientId)}/consents`, signal, headers),
    grantConsent: (patientId: string, input: GrantPatientConsentInput, signal?: AbortSignal) => apiPost<PatientConsent>(`${patientsPath}/${encodeURIComponent(patientId)}/consents`, input, signal, headers),
    revokeConsent: (patientId: string, consentId: string, signal?: AbortSignal) => apiPost<void>(`${patientsPath}/${encodeURIComponent(patientId)}/consents/${encodeURIComponent(consentId)}/revoke`, {}, signal, headers),
    listFamilies: (search?: string, signal?: AbortSignal) => {
      const query = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      return apiGet<PatientFamilyListItem[]>(`${familiesPath}/${query}`, signal, headers);
    },
    createFamily: (input: CreatePatientFamilyInput, signal?: AbortSignal) => apiPost<PatientFamily>(`${familiesPath}/`, input, signal, headers),
    getFamily: (familyId: string, signal?: AbortSignal) => apiGet<PatientFamily>(`${familiesPath}/${encodeURIComponent(familyId)}`, signal, headers),
    addFamilyMember: (familyId: string, input: AddPatientFamilyMemberInput, signal?: AbortSignal) => apiPost<PatientFamilyMember>(`${familiesPath}/${encodeURIComponent(familyId)}/members`, input, signal, headers),
    listRepresentatives: (patientId: string, signal?: AbortSignal) => apiGet<RepresentativeAuthorization[]>(`${patientsPath}/${encodeURIComponent(patientId)}/representatives`, signal, headers),
    grantRepresentative: (patientId: string, input: GrantRepresentativeInput, signal?: AbortSignal) => apiPost<RepresentativeAuthorization>(`${patientsPath}/${encodeURIComponent(patientId)}/representatives`, input, signal, headers),
    revokeRepresentative: (patientId: string, authorizationId: string, signal?: AbortSignal) => apiPost<void>(`${patientsPath}/${encodeURIComponent(patientId)}/representatives/${encodeURIComponent(authorizationId)}/revoke`, {}, signal, headers),
    listInsuranceCoverage: (signal?: AbortSignal) => apiGet<InsuranceCoverage[]>(`${patientsPath}/insurance-coverages`, signal, headers),
    createInsuranceCoverage: (input: CreateInsuranceCoverageInput, signal?: AbortSignal) => apiPost<InsuranceCoverage>(`${patientsPath}/insurance-coverages`, input, signal, headers),
  };
}

export const patientPortalIntegrationStatus = {
  patientSelfServiceIdentity: "not-available",
  patientConsentAdministration: "organization-api",
  familyAdministration: "organization-api",
  representativeAuthorizationAdministration: "organization-api",
  insuranceCoverageMetadata: "organization-api",
  appointmentAvailabilityAndBooking: "not-available",
  securePatientMessaging: "not-available",
  clinicalDocumentDelivery: "not-available",
  patientSelfServiceAuthentication: "not-available",
} as const;
/** Patient portal self-service endpoints are not exposed by the current backend. */