import { apiGet, apiPost } from "../../../app/api/api-client";

export type ClinicalOrderCategory =
  | "MEDICATION" | "LABORATORY" | "IMAGING" | "PROCEDURE" | "NURSING" | "REFERRAL";
export type ClinicalOrderStatus =
  | "DRAFT" | "SUBMITTED" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "REJECTED" | "CANCELLED";

export type ClinicalOrder = {
  id: string;
  patientId: string;
  encounterId: string;
  orderNumber: string;
  categoryCode: ClinicalOrderCategory;
  display: string;
  priorityCode: string;
  codeSystem: string | null;
  orderCode: string | null;
  indication: string | null;
  instructions: string | null;
  departmentCode: string | null;
  statusCode: ClinicalOrderStatus;
  safetyAssessmentStatusCode: string;
  safetyAssessmentReference: string | null;
  resultReference: string | null;
  supersedesOrderId: string | null;
  replacementReason: string | null;
  requestedByIdentityId: string;
  assignedToIdentityId: string | null;
  acceptedByIdentityId: string | null;
  completedByIdentityId: string | null;
  authorizedByIdentityId: string | null;
  createdAtUtc: string;
  submittedAtUtc: string | null;
  acceptedAtUtc: string | null;
  startedAtUtc: string | null;
  completedAtUtc: string | null;
  cancelledAtUtc: string | null;
  rejectedAtUtc: string | null;
  authorizedAtUtc: string | null;
  version: number;
};

export type ClinicalOrderReplacementChain = {
  selectedOrderId: string;
  orders: ClinicalOrder[];
  history: {
    id: string; fromStatusCode: string; toStatusCode: string; actionCode: string;
    reason: string | null; orderVersion: number; actorIdentityId: string; occurredAtUtc: string;
  }[];
};

export type ClinicalOrderResult = {
  id: string; orderId: string; patientId: string; encounterId: string;
  resultTypeCode: "VALUE" | "REPORT" | "IMAGE_REFERENCE" | "NOTE";
  statusCode: "PRELIMINARY" | "FINAL" | "AMENDED" | "ENTERED_IN_ERROR";
  display: string; resultCode: string | null; value: string | null; unit: string | null;
  interpretationCode: string | null; summary: string | null; sourceCode: string;
  sourceReference: string | null; observedAtUtc: string | null; recordedAtUtc: string;
  recordedByIdentityId: string; supersedesResultId: string | null;
  amendmentReason: string | null; version: number;
};
export type ClinicalOrderResultAcknowledgement = {
  id: string; orderId: string; resultId: string; acknowledgedByIdentityId: string;
  note: string | null; acknowledgedAtUtc: string;
};
export type CreateClinicalOrderResultInput = {
  resultTypeCode: ClinicalOrderResult["resultTypeCode"];
  statusCode: "PRELIMINARY" | "FINAL";
  display: string; resultCode: string | null; value: string | null; unit: string | null;
  interpretationCode: string | null; summary: string | null; sourceCode: string;
  sourceReference: string | null; observedAtUtc: string | null;
};
export type AmendClinicalOrderResultInput = Omit<CreateClinicalOrderResultInput, "statusCode"> & {
  amendmentReason: string;
};
export type ClinicalOrderContext = { organizationId: string; branchId: string };
export type CreateClinicalOrderInput = {
  patientId: string;
  encounterId: string;
  orderNumber: string;
  categoryCode: ClinicalOrderCategory;
  display: string;
  priorityCode: string;
  codeSystem: string | null;
  orderCode: string | null;
  indication: string;
  instructions: string | null;
  departmentCode: string | null;
  medicationDoseValue: string | null;
  medicationDoseUnit: string | null;
  medicationRouteCode: string | null;
  medicationFrequencyCode: string | null;
  medicationDuration: string | null;
  medicationQuantity: number | null;
  medicationQuantityUnit: string | null;
};

const base = (organizationId: string) =>
  `organizations/${encodeURIComponent(organizationId)}/orders`;

export function createClinicalOrdersApi(context: ClinicalOrderContext) {
  if (!context.organizationId.trim() || !context.branchId.trim()) {
    throw new Error("An authorized organization and branch context are required.");
  }
  const headers = {
    "X-Organization-Id": context.organizationId,
    "X-Branch-Id": context.branchId,
  };
  const get = <T,>(url: string) => apiGet<T>(url, undefined, headers);
  const post = <T,>(url: string, body: unknown, extraHeaders: Record<string, string> = {}) =>
    apiPost<T>(url, body, undefined, { ...headers, ...extraHeaders });

  return {
    list: (encounterId?: string) => get<ClinicalOrder[]>(
      `${base(context.organizationId)}${encounterId ? `?encounterId=${encodeURIComponent(encounterId)}` : ""}`,
    ),
    create: (input: CreateClinicalOrderInput) => post<ClinicalOrder>(
      base(context.organizationId), input, { "Idempotency-Key": crypto.randomUUID() },
    ),
    getReplacementChain: (id: string) => get<ClinicalOrderReplacementChain>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/replacement-chain`,
    ),
    replace: (id: string, orderNumber: string, reason: string) =>
      apiPost<ClinicalOrder>(
        `${base(context.organizationId)}/${encodeURIComponent(id)}/replace`,
        { orderNumber, reason },
        undefined,
        { ...headers, "Idempotency-Key": crypto.randomUUID() },
      ),
    submit: (id: string) => post<ClinicalOrder>(`${base(context.organizationId)}/${encodeURIComponent(id)}/submit`, {}),
    assign: (id: string, departmentCode: string) => post<ClinicalOrder>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/assign`,
      { departmentCode, assignedToIdentityId: null },
    ),
    accept: (id: string) => post<ClinicalOrder>(`${base(context.organizationId)}/${encodeURIComponent(id)}/accept`, {}),
    start: (id: string) => post<ClinicalOrder>(`${base(context.organizationId)}/${encodeURIComponent(id)}/start`, {}),
    complete: (id: string, resultReference: string | null) => post<ClinicalOrder>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/complete`,
      { reason: null, resultReference },
    ),
    cancel: (id: string, reason: string) => post<ClinicalOrder>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/cancel`, { reason, resultReference: null },
    ),
    reject: (id: string, reason: string) => post<ClinicalOrder>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/reject`, { reason, resultReference: null },
    ),
    listResults: (id: string) => get<ClinicalOrderResult[]>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/results`,
    ),
    listResultAcknowledgements: (id: string, resultId: string) =>
      get<ClinicalOrderResultAcknowledgement[]>(
        `${base(context.organizationId)}/${encodeURIComponent(id)}/results/${encodeURIComponent(resultId)}/acknowledgements`,
      ),
    acknowledgeResult: (id: string, resultId: string, note: string | null) =>
      post<ClinicalOrderResultAcknowledgement>(
        `${base(context.organizationId)}/${encodeURIComponent(id)}/results/${encodeURIComponent(resultId)}/acknowledgements`,
        { note },
      ),
    createResult: (id: string, input: CreateClinicalOrderResultInput) => post<ClinicalOrderResult>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/results`, input,
    ),
    markResultEnteredInError: (id: string, resultId: string, reason: string) =>
      post<ClinicalOrderResult>(
        `${base(context.organizationId)}/${encodeURIComponent(id)}/results/${encodeURIComponent(resultId)}/enter-in-error`,
        { reason },
      ),
    amendResult: (id: string, resultId: string, input: AmendClinicalOrderResultInput) =>
      post<ClinicalOrderResult>(
        `${base(context.organizationId)}/${encodeURIComponent(id)}/results/${encodeURIComponent(resultId)}/amend`,
        input,
      ),
    requestMedicationSafetyAssessment: (id: string) => post<never>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/medication-safety-assessments`, {},
    ),
    authorizeMedication: (id: string) => post<never>(
      `${base(context.organizationId)}/${encodeURIComponent(id)}/authorize-medication`, {},
    ),
  };
}
