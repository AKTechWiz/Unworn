import createClient, { type Middleware } from "openapi-fetch";

import type { paths } from "@/lib/api/schema";

export interface ApiErrorEnvelope {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor(status: number, envelope: ApiErrorEnvelope) {
    super(envelope.message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = envelope.code;
    this.fields = envelope.fields;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

const refreshOn401Middleware: Middleware = {
  async onResponse({ request, response }) {
    if (response.status !== 401) {
      return response;
    }
    const url = new URL(request.url, "http://localhost");
    if (
      url.pathname.endsWith("/auth/login") ||
      url.pathname.endsWith("/auth/register") ||
      url.pathname.endsWith("/auth/refresh") ||
      request.headers.get("X-Unworn-Retried") === "1"
    ) {
      return response;
    }

    const refreshed = await tryRefreshSession();
    if (!refreshed) {
      return response;
    }

    const retryHeaders = new Headers(request.headers);
    retryHeaders.set("X-Unworn-Retried", "1");
    return fetch(new Request(request, { headers: retryHeaders, credentials: "include" }));
  },
};

export const apiClient = createClient<paths>({
  baseUrl: "/api",
  credentials: "include",
});

apiClient.use(refreshOn401Middleware);

export function parseApiError(status: number, error: unknown): ApiRequestError {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    "message" in error &&
    typeof (error as ApiErrorEnvelope).code === "string" &&
    typeof (error as ApiErrorEnvelope).message === "string"
  ) {
    return new ApiRequestError(status, error as ApiErrorEnvelope);
  }
  return new ApiRequestError(status, {
    code: `HTTP_${status}`,
    message: "Could not reach the server. Check that the backend is running or try again.",
  });
}
