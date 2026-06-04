import ky, {
  type AfterResponseState,
  type BeforeRequestState,
} from "ky";

const ACCESS_TOKEN_KEY = "umf_app_access_token";
const REFRESH_TOKEN_KEY = "umf_app_refresh_token";

export const apiClient = ky.create({
  baseUrl: "/api/",
  hooks: {
    beforeRequest: [addAuth],
    afterResponse: [retryRefreshToken],
  },
});

//--- Token local storage

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token: string): void {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function removeTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

//--- Client  hooks
function addAuth(state: BeforeRequestState) {
  const request = state.request;
  const token = getAccessToken();
  request.headers.set("Authorization", `Bearer ${token}`);
}

function retryRefreshToken(state: AfterResponseState) {
  const request = state.request;
  const response = state.response;
  const retryCount = state.retryCount;

  if (response.status === 401 && retryCount === 0) {
    //todo: refresh token
  }

}
