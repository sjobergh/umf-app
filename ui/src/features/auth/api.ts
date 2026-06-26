import type {
  FirstLoginRequest,
  LoginRequest,
  LoginResponse,
} from "@umf/shared/auth";
import { apiClient } from "../../lib/apiClient";
import type { UserAuth } from "@umf/shared/users";

export async function loginApi(request: LoginRequest): Promise<LoginResponse> {
  const res = await apiClient.post<LoginResponse>("auth/login", {
    json: request,
  });
  return res.json<LoginResponse>();
}

export async function firstLoginApi(request: FirstLoginRequest): Promise<LoginResponse> {
  const res = await apiClient.post<LoginResponse>("auth/first-login", {
    json: request,
  });
  return res.json<LoginResponse>();
}

export async function getMeApi(): Promise<UserAuth> {
  const res = await apiClient.get<UserAuth>("auth/me");
  return res.json<UserAuth>();
}
