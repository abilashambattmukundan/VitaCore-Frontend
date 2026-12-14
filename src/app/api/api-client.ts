export type ApiRequestOptions = Omit<RequestInit, "body"> & { body?: unknown };
export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string, readonly details?: unknown) {
    super(message); this.name = "ApiError";
  }
}
export interface ApiRequestContext {
  getAccessToken?: () => Promise<string>;
  organizationId?: string;
  branchId?: string;
}
let requestContext: ApiRequestContext = {};
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");
export function configureApiRequestContext(context: ApiRequestContext) { requestContext = { ...context }; }
export function clearApiRequestContext() { requestContext = {}; }

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const normalizedPath = path.replace(/^\//, "");
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  try {
    const token = await requestContext.getAccessToken?.();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  } catch (reason) {
    throw new ApiError(reason instanceof Error ? reason.message : "Unable to acquire an access token", 0, "AUTH_TOKEN_ERROR");
  }
  if (requestContext.organizationId) headers.set("X-Organization-Id", requestContext.organizationId);
  if (requestContext.branchId) headers.set("X-Branch-Id", requestContext.branchId);

  let body: BodyInit | undefined;
  if (options.body !== undefined) {
    if (options.body instanceof FormData || options.body instanceof Blob || typeof options.body === "string") body = options.body as BodyInit;
    else { headers.set("Content-Type", "application/json"); body = JSON.stringify(options.body); }
  }
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/${normalizedPath}`, { ...options, headers, body, credentials: options.credentials ?? "include" });
  } catch (reason) {
    throw new ApiError(reason instanceof Error ? reason.message : "Unable to reach the service", 0, "NETWORK_ERROR");
  }
  if (response.status === 204) return undefined as T;
  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await response.json().catch(() => null) : await response.text().catch(() => "");
  if (!response.ok) {
    const message = payload && typeof payload === "object" && "detail" in payload ? String((payload as { detail: unknown }).detail)
      : payload && typeof payload === "object" && "message" in payload ? String((payload as { message: unknown }).message)
      : "Request failed (" + response.status + ")";
    const code = payload && typeof payload === "object" && "code" in payload ? String((payload as { code: unknown }).code) : undefined;
    throw new ApiError(message, response.status, code, payload);
  }
  return payload as T;
}
export const apiGet = <T>(path: string, signal?: AbortSignal, headers?: HeadersInit) => apiRequest<T>(path, { method: "GET", signal, headers });
export const apiPost = <T>(path: string, body: unknown, signal?: AbortSignal, headers?: HeadersInit) => apiRequest<T>(path, { method: "POST", body, signal, headers });
export const apiPut = <T>(path: string, body: unknown, signal?: AbortSignal, headers?: HeadersInit) => apiRequest<T>(path, { method: "PUT", body, signal, headers });
export const apiPatch = <T>(path: string, body: unknown, signal?: AbortSignal, headers?: HeadersInit) => apiRequest<T>(path, { method: "PATCH", body, signal, headers });
export const apiDelete = <T>(path: string, signal?: AbortSignal, headers?: HeadersInit) => apiRequest<T>(path, { method: "DELETE", signal, headers });
