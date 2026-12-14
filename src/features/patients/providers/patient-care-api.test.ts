import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPatientCareApi, patientPortalIntegrationStatus } from "./patient-care-api";

const fetchMock = vi.fn();
const context = { organizationId: "org-123", branchId: "branch-456" };
function response(payload: unknown, status = 200) { return new Response(payload === undefined ? null : JSON.stringify(payload), { status, headers: { "content-type": "application/json" } }); }

describe("patient care API adapter", () => {
  beforeEach(() => { fetchMock.mockReset(); vi.stubGlobal("fetch", fetchMock); fetchMock.mockResolvedValue(response([])); });
  afterEach(() => vi.unstubAllGlobals());
  it("requires explicit organization and branch context", () => { expect(() => createPatientCareApi({ organizationId: "", branchId: "branch" })).toThrow("An authorized organization and branch context are required."); });
  it("lists patients with organization and branch selectors", async () => {
    await createPatientCareApi(context).listPatients();
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/organizations/org-123/patients/", expect.objectContaining({ method: "GET", credentials: "include" }));
    const headers = fetchMock.mock.calls[0][1].headers as Headers;
    expect(headers.get("X-Organization-Id")).toBe("org-123"); expect(headers.get("X-Branch-Id")).toBe("branch-456");
  });
  it("registers patients using the documented endpoint and payload", async () => {
    const input = { medicalRecordNumber: "MRN-100", givenName: "Jordan", familyName: "Lee", dateOfBirth: "1990-02-03", preferredName: null, phone: null, email: null };
    await createPatientCareApi(context).registerPatient(input);
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/organizations/org-123/patients/", expect.objectContaining({ method: "POST", body: JSON.stringify(input) }));
  });
  it("loads and grants consent using patient-scoped routes", async () => {
    const api = createPatientCareApi(context); await api.listConsents("patient-1");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patients/patient-1/consents", expect.objectContaining({ method: "GET" }));
    const input = { scopeCode: "RECORD_SUMMARY", purposeCode: "CARE", expiresAtUtc: null }; await api.grantConsent("patient-1", input);
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patients/patient-1/consents", expect.objectContaining({ method: "POST", body: JSON.stringify(input) }));
  });
  it("revokes consent with the backend POST action route", async () => {
    fetchMock.mockResolvedValue(response(undefined, 204)); await createPatientCareApi(context).revokeConsent("patient-1", "consent-1");
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/organizations/org-123/patients/patient-1/consents/consent-1/revoke", expect.objectContaining({ method: "POST", body: JSON.stringify({}) }));
  });
  it("creates, reads and links family members", async () => {
    const api = createPatientCareApi(context); await api.createFamily({ familyNumber: "FAM-01", displayName: "Lee family" });
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patient-families/", expect.objectContaining({ method: "POST" }));
    await api.addFamilyMember("family-1", { patientId: "patient-1", relationshipCode: "CHILD", isPrimaryContact: false });
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patient-families/family-1/members", expect.objectContaining({ method: "POST" }));
    await api.getFamily("family-1"); expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patient-families/family-1", expect.objectContaining({ method: "GET" }));
  });
  it("supports representative authorization grant, list and revoke", async () => {
    const api = createPatientCareApi(context); await api.listRepresentatives("patient-1");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patients/patient-1/representatives", expect.objectContaining({ method: "GET" }));
    const input = { representativePatientId: "patient-2", authorityCode: "GUARDIAN", scopeCode: "CARE_COORDINATION", evidenceReference: "vault-ref" };
    await api.grantRepresentative("patient-1", input); expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patients/patient-1/representatives", expect.objectContaining({ method: "POST", body: JSON.stringify(input) }));
    await api.revokeRepresentative("patient-1", "auth-1"); expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patients/patient-1/representatives/auth-1/revoke", expect.objectContaining({ method: "POST" }));
  });
  it("handles insurance metadata through vault references, never raw policy numbers", async () => {
    const api = createPatientCareApi(context); await api.listInsuranceCoverage();
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patients/insurance-coverages", expect.objectContaining({ method: "GET" }));
    const input = { patientId: "patient-1", coverageOrder: "PRIMARY", payerCode: "PAYER-A", coverageVaultReference: "vault-token-ref", effectiveFrom: "2026-01-01" };
    await api.createInsuranceCoverage(input); expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/patients/insurance-coverages", expect.objectContaining({ method: "POST", body: JSON.stringify(input) }));
  });
  it("does not claim unavailable patient portal integrations exist", () => {
    expect(patientPortalIntegrationStatus.patientSelfServiceIdentity).toBe("not-available");
    expect(patientPortalIntegrationStatus.patientConsentAdministration).toBe("organization-api");
    expect(patientPortalIntegrationStatus.appointmentAvailabilityAndBooking).toBe("not-available");
    expect(patientPortalIntegrationStatus.securePatientMessaging).toBe("not-available");
    expect(patientPortalIntegrationStatus.clinicalDocumentDelivery).toBe("not-available");
    expect(patientPortalIntegrationStatus.patientSelfServiceAuthentication).toBe("not-available");
  });
});