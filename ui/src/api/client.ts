import ky, { type AfterResponseState, type BeforeRequestState } from "ky";
import {
  getAccessToken,
  getRefreshToken,
  removeTokens,
  setAccessToken,
  setRefreshToken,
} from "../features/auth/storage";
import type { LoginResponse, RefreshRequest } from "@umf/shared/auth";

export const apiClient = ky.create({
  baseUrl: "/api/",
  hooks: {
    beforeRequest: [addAuth],
    afterResponse: [retryRefreshToken],
  },
});

//--- Client  hooks
function addAuth(state: BeforeRequestState) {
  if (state.request.url.includes("auth/refresh")) {
    console.log("Do not add auth header to refresh");
    return;
  }
  const token = getAccessToken();
  state.request.headers.set("Authorization", `Bearer ${token}`);
}

async function retryRefreshToken(state: AfterResponseState) {
  const request = state.request;
  const response = state.response;
  const retryCount = state.retryCount;

  if (request.url.includes("auth/refresh")) {
    removeTokens();
    return response;
  }

  if (response.status === 401 && retryCount === 0) {
    console.log("401-> trying refresh");
    try {
      const refreshRequest: RefreshRequest = {
        token: getRefreshToken(),
      };
      const response = await apiClient.post<LoginResponse>("auth/refresh", {
        json: refreshRequest,
      });

      const data = await response.json<LoginResponse>();
      console.log("trying to set tokens");
      console.log("data:" + data.accessToken);

      setAccessToken(data.accessToken);
      setRefreshToken(data.refreshToken);

      request.headers.set("Authorization", `Bearer ${data.accessToken}`);

      return apiClient(request);
    } catch {
      console.log("error with refresh");
      removeTokens();
    }
  }
}
