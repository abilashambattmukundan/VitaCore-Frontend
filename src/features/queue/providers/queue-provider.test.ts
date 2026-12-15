import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createQueueApi } from "./queue-provider";

const fetchMock = vi.fn();
const context = { organizationId: "org-queue", branchId: "branch-queue" };
function response(payload: unknown, status = 200) {
  return new Response(payload === undefined ? null : JSON.stringify(payload), {
    status, headers: { "content-type": "application/json" },
  });
}

describe("patient-flow queue API adapter", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValue(response([]));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("requires an authorized organization and branch", () => {
    expect(() => createQueueApi({ organizationId: "", branchId: "branch" }))
      .toThrow("An authorized organization and branch context are required.");
  });

  it("loads departments and queue entries in the active branch", async () => {
    const api = createQueueApi(context);
    await api.listDepartments();
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-queue/departments",
      expect.objectContaining({ method: "GET" }));
    await api.listEntries();
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-queue/queue/entries",
      expect.objectContaining({ method: "GET" }));
    const headers = fetchMock.mock.calls[1][1].headers as Headers;
    expect(headers.get("X-Organization-Id")).toBe("org-queue");
    expect(headers.get("X-Branch-Id")).toBe("branch-queue");
  });

  it("uses idempotency keys for walk-in check-in", async () => {
    const api = createQueueApi(context);
    const input = { patientId: "patient-1", departmentId: "department-1", visitTypeCode: "CONSULTATION" as const };
    await api.checkIn(input, "queue-checkin-001");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-queue/queue/check-ins",
      expect.objectContaining({ method: "POST", body: JSON.stringify(input) }));
    const headers = fetchMock.mock.calls[0][1].headers as Headers;
    expect(headers.get("Idempotency-Key")).toBe("queue-checkin-001");
  });

  it("calls the next patient and records lifecycle or triage actions", async () => {
    const api = createQueueApi(context);
    await api.callNext("department-1");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-queue/queue/departments/department-1/call-next",
      expect.objectContaining({ method: "POST" }));
    const status = { statusCode: "IN_CONSULTATION" as const };
    await api.updateStatus("entry-1", status);
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-queue/queue/entries/entry-1/status",
      expect.objectContaining({ method: "POST", body: JSON.stringify(status) }));
    const priority = { priorityCode: "URGENT" as const, reason: "Triage assessment." };
    await api.updatePriority("entry-1", priority);
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-queue/queue/entries/entry-1/priority",
      expect.objectContaining({ method: "POST", body: JSON.stringify(priority) }));
    await api.listEvents("entry-1");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-queue/queue/entries/entry-1/events",
      expect.objectContaining({ method: "GET" }));
  });
});
