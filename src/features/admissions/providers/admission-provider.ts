import { apiGet, apiPost } from "../../../app/api/api-client";

export type AdmissionContext = { organizationId: string; branchId: string };
export type HospitalWard = { id: string; wardCode: string; displayName: string; isActive: boolean };
export type HospitalBedStatus = "AVAILABLE" | "OCCUPIED" | "CLEANING" | "MAINTENANCE" | "RESERVED";
export type HospitalBed = {
  id: string; wardId: string; bedCode: string; roomNumber: string;
  bedTypeCode: string; statusCode: HospitalBedStatus; version: number;
};
export type PatientAdmissionStatus = "ADMITTED" | "DISCHARGE_PENDING" | "DISCHARGED";
export type PatientAdmission = {
  id: string; patientId: string; wardId: string; bedId: string;
  admissionNumber: string; admissionReason: string; statusCode: PatientAdmissionStatus;
  admittedAtUtc: string; dischargeRequestedAtUtc: string | null; dischargeReason: string | null;
  dischargedAtUtc: string | null; version: number;
};
export type PatientAdmissionEvent = {
  id: string; eventCode: string; fromStatusCode: string | null; toStatusCode: string;
  fromWardId: string | null; fromBedId: string | null; toWardId: string | null;
  toBedId: string | null; reason: string | null; actorIdentityId: string; occurredAtUtc: string;
};
export type CreateAdmissionInput = {
  patientId: string; wardId: string; bedId: string; admissionNumber: string; admissionReason: string;
};
export type TransferAdmissionInput = { targetWardId: string; targetBedId: string; reason: string };
export type BedStatusInput = { statusCode: HospitalBedStatus; reason?: string | null };

const pathFor = (organizationId: string) => `organizations/${encodeURIComponent(organizationId)}`;

export function createAdmissionApi(context: AdmissionContext) {
  if (!context.organizationId.trim() || !context.branchId.trim())
    throw new Error("An authorized organization and branch context are required.");
  const base = pathFor(context.organizationId);
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };
  const admissionsPath = `${base}/admissions`;
  const bedsPath = `${base}/beds`;
  const wardsPath = `${base}/wards`;

  return {
    listWards: (signal?: AbortSignal) => apiGet<HospitalWard[]>(wardsPath, signal, headers),
    listBeds: (signal?: AbortSignal) => apiGet<HospitalBed[]>(bedsPath, signal, headers),
    listAdmissions: (signal?: AbortSignal) => apiGet<PatientAdmission[]>(admissionsPath, signal, headers),
    createWard: (input: { wardCode: string; displayName: string }, signal?: AbortSignal) =>
      apiPost<HospitalWard>(wardsPath, input, signal, headers),
    createBed: (input: { wardId: string; bedCode: string; roomNumber: string; bedTypeCode: string }, signal?: AbortSignal) =>
      apiPost<HospitalBed>(bedsPath, input, signal, headers),
    createAdmission: (input: CreateAdmissionInput, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<PatientAdmission>(admissionsPath, input, signal, { ...headers, "Idempotency-Key": idempotencyKey }),
    transferAdmission: (admissionId: string, input: TransferAdmissionInput, signal?: AbortSignal) =>
      apiPost<PatientAdmission>(`${admissionsPath}/${encodeURIComponent(admissionId)}/transfer`, input, signal, headers),
    requestDischarge: (admissionId: string, reason: string, signal?: AbortSignal) =>
      apiPost<PatientAdmission>(`${admissionsPath}/${encodeURIComponent(admissionId)}/request-discharge`, { reason }, signal, headers),
    completeDischarge: (admissionId: string, signal?: AbortSignal) =>
      apiPost<PatientAdmission>(`${admissionsPath}/${encodeURIComponent(admissionId)}/discharge`, {}, signal, headers),
    setBedStatus: (bedId: string, input: BedStatusInput, signal?: AbortSignal) =>
      apiPost<HospitalBed>(`${bedsPath}/${encodeURIComponent(bedId)}/status`, input, signal, headers),
    markBedClean: (bedId: string, signal?: AbortSignal) =>
      apiPost<HospitalBed>(`${bedsPath}/${encodeURIComponent(bedId)}/cleaned`, {}, signal, headers),
    listAdmissionEvents: (admissionId: string, signal?: AbortSignal) =>
      apiGet<PatientAdmissionEvent[]>(`${admissionsPath}/${encodeURIComponent(admissionId)}/events`, signal, headers),
  };
}
