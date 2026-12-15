import { apiGet, apiPost } from "../../../app/api/api-client";

export type QueueContext = { organizationId: string; branchId: string };
export type QueuePriority = "ROUTINE" | "PRIORITY" | "URGENT";
export type QueueStatus = "WAITING" | "CALLED" | "IN_CONSULTATION" | "PAUSED" | "COMPLETED" | "CANCELLED";
export type QueueVisitType = "CONSULTATION" | "FOLLOW_UP" | "REVIEW" | "PROCEDURE_REVIEW" | "LABORATORY" | "IMAGING" | "EMERGENCY";
export type QueueDepartment = {
  id: string; departmentCode: string; displayName: string; isActive: boolean;
};
export type QueueEntry = {
  id: string; patientId: string; departmentId: string; departmentCode: string; departmentName: string;
  queueNumber: number; token: string; visitTypeCode: QueueVisitType; priorityCode: QueuePriority;
  statusCode: QueueStatus; checkedInAtUtc: string; calledAtUtc: string | null;
  startedAtUtc: string | null; completedAtUtc: string | null; cancelledAtUtc: string | null;
  pausedAtUtc: string | null; waitingMinutes: number; version: number;
};
export type QueueEvent = {
  id: string; eventCode: string; fromStatusCode: QueueStatus | null; toStatusCode: QueueStatus;
  fromPriorityCode: QueuePriority | null; toPriorityCode: QueuePriority | null;
  reason: string | null; actorIdentityId: string; occurredAtUtc: string;
};
export type CheckInQueueInput = { patientId: string; departmentId: string; visitTypeCode: QueueVisitType };
export type QueueStatusInput = { statusCode: QueueStatus; reason?: string | null };
export type QueuePriorityInput = { priorityCode: QueuePriority; reason: string };

export function createQueueApi(context: QueueContext) {
  if (!context.organizationId.trim() || !context.branchId.trim())
    throw new Error("An authorized organization and branch context are required.");
  const root = `organizations/${encodeURIComponent(context.organizationId)}`;
  const queueRoot = `${root}/queue`;
  const headers = { "X-Organization-Id": context.organizationId, "X-Branch-Id": context.branchId };

  return {
    listDepartments: (signal?: AbortSignal) => apiGet<QueueDepartment[]>(`${root}/departments`, signal, headers),
    listEntries: (signal?: AbortSignal) => apiGet<QueueEntry[]>(`${queueRoot}/entries`, signal, headers),
    checkIn: (input: CheckInQueueInput, idempotencyKey: string, signal?: AbortSignal) =>
      apiPost<QueueEntry>(`${queueRoot}/check-ins`, input, signal, { ...headers, "Idempotency-Key": idempotencyKey }),
    callNext: (departmentId: string, signal?: AbortSignal) =>
      apiPost<QueueEntry | undefined>(`${queueRoot}/departments/${encodeURIComponent(departmentId)}/call-next`, {}, signal, headers),
    updateStatus: (entryId: string, input: QueueStatusInput, signal?: AbortSignal) =>
      apiPost<QueueEntry>(`${queueRoot}/entries/${encodeURIComponent(entryId)}/status`, input, signal, headers),
    updatePriority: (entryId: string, input: QueuePriorityInput, signal?: AbortSignal) =>
      apiPost<QueueEntry>(`${queueRoot}/entries/${encodeURIComponent(entryId)}/priority`, input, signal, headers),
    listEvents: (entryId: string, signal?: AbortSignal) =>
      apiGet<QueueEvent[]>(`${queueRoot}/entries/${encodeURIComponent(entryId)}/events`, signal, headers),
  };
}
