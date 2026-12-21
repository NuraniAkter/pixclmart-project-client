export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:5000/api/v1";

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let tokenCache: { token: string; expiresAt: number } | null = null;

export function clearTokenCache() {
  tokenCache = null;
}

function decodeExp(token: string): number {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : Date.now() + 10 * 60 * 1000;
  } catch {
    return Date.now() + 60 * 1000;
  }
}

async function getToken(force = false): Promise<string | null> {
  if (!force && tokenCache && tokenCache.expiresAt - 20_000 > Date.now()) {
    return tokenCache.token;
  }
  try {
    const res = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { token?: string };
    if (!json.token) return null;
    tokenCache = { token: json.token, expiresAt: decodeExp(json.token) };
    return json.token;
  } catch {
    return null;
  }
}

type FetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export async function apiFetch<T = unknown>(
  path: string,
  options: FetchOptions = {},
  retried = false
): Promise<ApiEnvelope<T>> {
  const { body, headers, signal: externalSignal, ...rest } = options;
  const token = await getToken();
  const finalHeaders = new Headers(headers || {});
  if (token) finalHeaders.set("Authorization", `Bearer ${token}`);
  let finalBody: BodyInit | undefined;
  if (body instanceof FormData) {
    finalBody = body;
  } else if (body !== undefined) {
    finalHeaders.set("Content-Type", "application/json");
    finalBody = JSON.stringify(body);
  }
  const url = path.startsWith("http") ? path : `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const signal = externalSignal
    ? AbortSignal.any([externalSignal, AbortSignal.timeout(25_000)])
    : AbortSignal.timeout(25_000);
  let res: Response;
  try {
    res = await fetch(url, {
      ...rest,
      signal,
      body: finalBody,
      headers: finalHeaders,
      credentials: "include",
      cache: "no-store",
    });
  } catch (error) {
    const timedOut =
      error instanceof DOMException &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    throw new ApiError(
      timedOut
        ? "The PixelMart server is taking too long to respond. Please try again."
        : "Unable to reach the PixelMart server. Please check your connection and try again.",
      0
    );
  }
  if (res.status === 401 && !retried) {
    clearTokenCache();
    const fresh = await getToken(true);
    if (fresh) {
      return apiFetch<T>(path, options, true);
    }
  }
  let json: ApiEnvelope<T> | null = null;
  try {
    json = (await res.json()) as ApiEnvelope<T>;
  } catch {
    json = null;
  }
  if (!res.ok) {
    throw new ApiError(
      json?.message || `Request failed with status ${res.status}`,
      res.status
    );
  }
  if (!json) {
    throw new ApiError("Unexpected empty response from server", res.status);
  }
  return json;
}

export async function apiData<T = unknown>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const res = await apiFetch<T>(path, options);
  return res.data;
}

export async function apiDownload(productId: string, fallbackName = "product") {
  const token = await getToken();
  const res = await fetch(`${API_BASE}/orders/download/${productId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
  });
  if (!res.ok) {
    let message = "Download failed";
    try {
      const json = (await res.json()) as { message?: string };
      if (json.message) message = json.message;
    } catch {
      // ignore
    }
    throw new ApiError(message, res.status);
  }
  const disposition = res.headers.get("content-disposition") || "";
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";]+)/i);
  const filename = match ? decodeURIComponent(match[1].replace(/"/g, "")) : fallbackName;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
