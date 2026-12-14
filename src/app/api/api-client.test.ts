import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiGet, apiPost } from "./api-client";

const fetchMock = vi.fn();

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("central API client", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the shared service root, same-origin credentials and JSON serialization", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: "patient-1" }));
    const result = await apiPost<{ id: string }>("/patients", { displayName: "Sample" });

    expect(result).toEqual({ id: "patient-1" });
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/patients", expect.objectContaining({
      method: "POST",
      credentials: "include",
      body: JSON.stringify({ displayName: "Sample" }),
      headers: expect.any(Headers),
    }));
    const requestHeaders = fetchMock.mock.calls[0][1].headers as Headers;
    expect(requestHeaders.get("content-type")).toBe("application/json");
  });

  it("returns undefined for successful no-content responses", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(apiGet<void>("health")).resolves.toBeUndefined();
  });

  it("normalizes structured API errors without losing status or code", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Access denied", code: "FORBIDDEN" }, 403));
    await expect(apiGet("patients")).rejects.toMatchObject({
      name: "ApiError", message: "Access denied", status: 403, code: "FORBIDDEN",
    });
  });

  it("normalizes network failures as transport errors", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network unavailable"));
    await expect(apiGet("patients")).rejects.toBeInstanceOf(ApiError);
    await expect(apiGet("patients")).rejects.toMatchObject({ status: 0, code: "NETWORK_ERROR" });
  });
});
