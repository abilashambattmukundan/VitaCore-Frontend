import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAdmissionApi } from "./admission-provider";

const fetchMock = vi.fn();
const context = { organizationId: "org-123", branchId: "branch-456" };
function response(payload: unknown, status = 200) {
  return new Response(payload === undefined ? null : JSON.stringify(payload), {
    status, headers: { "content-type": "application/json" },
  });
}

describe("admission API adapter", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValue(response([]));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("requires an authorized organization and branch", () => {
    expect(() => createAdmissionApi({ organizationId: "", branchId: "branch" }))
      .toThrow("An authorized organization and branch context are required.");
  });

  it("loads wards, beds and admissions in the selected branch", async () => {
    const api = createAdmissionApi(context);
    await api.listWards();
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/wards",
      expect.objectContaining({ method: "GET" }));
    await api.listBeds();
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/beds",
      expect.objectContaining({ method: "GET" }));
    await api.listAdmissions();
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/admissions",
      expect.objectContaining({ method: "GET" }));
    const headers = fetchMock.mock.calls[2][1].headers as Headers;
    expect(headers.get("X-Organization-Id")).toBe("org-123");
    expect(headers.get("X-Branch-Id")).toBe("branch-456");
  });

  it("sends a stable idempotency key when admitting a patient", async () => {
    const api = createAdmissionApi(context);
    const input = { patientId: "patient-1", wardId: "ward-1", bedId: "bed-1",
      admissionNumber: "ADM-100", admissionReason: "Inpatient observation." };
    await api.createAdmission(input, "request-key-001");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/admissions",
      expect.objectContaining({ method: "POST", body: JSON.stringify(input) }));
    const headers = fetchMock.mock.calls[0][1].headers as Headers;
    expect(headers.get("Idempotency-Key")).toBe("request-key-001");
  });

  it("uses dedicated transfer, discharge and housekeeping routes", async () => {
    const api = createAdmissionApi(context);
    await api.transferAdmission("admission-1", { targetWardId: "ward-2", targetBedId: "bed-2", reason: "Higher observation." });
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/admissions/admission-1/transfer",
      expect.objectContaining({ method: "POST" }));
    await api.requestDischarge("admission-1", "Clinically cleared.");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/admissions/admission-1/request-discharge",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ reason: "Clinically cleared." }) }));
    await api.completeDischarge("admission-1");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/admissions/admission-1/discharge",
      expect.objectContaining({ method: "POST" }));
    await api.markBedClean("bed-2");
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/beds/bed-2/cleaned",
      expect.objectContaining({ method: "POST" }));
  });

  it("records bed maintenance or reservation using the status action", async () => {
    const api = createAdmissionApi(context);
    const input = { statusCode: "MAINTENANCE" as const, reason: "Preventive maintenance." };
    await api.setBedStatus("bed-1", input);
    expect(fetchMock).toHaveBeenLastCalledWith("/api/v1/organizations/org-123/beds/bed-1/status",
      expect.objectContaining({ method: "POST", body: JSON.stringify(input) }));
  });
});
