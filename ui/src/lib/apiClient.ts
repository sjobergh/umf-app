import ky, { type AfterResponseState, type BeforeRequestState } from "ky";
import {
  getAccessToken,
  getRefreshToken,
  removeTokens,
  setAccessToken,
  setRefreshToken,
} from "../features/auth/storage";
import type { LoginResponse, RefreshRequest } from "@umf/shared/auth";

const apiBaseUrl = import.meta.env.VITE_API_URL || (import.meta.env.MODE === "test" ? "http://localhost/api/" : "/api/");

export const apiClient = ky.create({
  baseUrl: apiBaseUrl,
  hooks: {
    beforeRequest: [addAuth],
    afterResponse: [retryRefreshToken],
  },
});

//--- Client hooks
let refreshPromise: Promise<LoginResponse> | null = null;

function isAuthTokenEndpoint(url: string): boolean {
  return (
    url.includes("auth/login") ||
    url.includes("auth/first-login") ||
    url.includes("auth/refresh")
  );
}

function addAuth(state: BeforeRequestState) {
  if (isAuthTokenEndpoint(state.request.url)) {
    return;
  }
  const token = getAccessToken();
  if (token) {
    state.request.headers.set("Authorization", `Bearer ${token}`);
  }
}

async function ensureFreshToken(): Promise<LoginResponse> {
  if (refreshPromise) {
    return refreshPromise;
  }
  refreshPromise = performRefresh();
  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

async function performRefresh(): Promise<LoginResponse> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    removeTokens();
    throw new Error("No refresh token available");
  }

  try {
    const response = await apiClient.post<LoginResponse>("auth/refresh", {
      json: { token: refreshToken } satisfies RefreshRequest,
    });
    const data = await response.json<LoginResponse>();
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    return data;
  } catch (e) {
    removeTokens();
    throw e;
  }
}

async function retryRefreshToken(state: AfterResponseState) {
  const request = state.request;
  const response = state.response;

  if (isAuthTokenEndpoint(request.url)) {
    return response;
  }

  if (response.status === 401 && state.retryCount === 0) {
    const data = await ensureFreshToken();
    request.headers.set("Authorization", `Bearer ${data.accessToken}`);
    request.headers.set("__retried", "true");
    return apiClient(request);
  }

  if (response.status === 401 && request.headers.has("__retried")) {
    removeTokens();
    return response;
  }
}
