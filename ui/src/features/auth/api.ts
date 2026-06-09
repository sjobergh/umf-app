import type {
  LoginRequest,
  LoginResponse,
  UserDetails,
} from "@umf/shared/auth";
import { apiClient } from "../../api/client";

export async function loginApi(request: LoginRequest): Promise<LoginResponse> {
  const res = await apiClient.post<LoginResponse>("auth/login", {
    json: request,
  });
  return res.json<LoginResponse>();
}

export async function getMeApi(): Promise<UserDetails> {
  const res = await apiClient.get<UserDetails>("auth/me");
  return res.json<UserDetails>();
}
