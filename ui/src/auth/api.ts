import type { LoginRequest, LoginResponse } from "@umf/shared/auth";
import { apiClient } from "../api/client";

export async function loginApi(request: LoginRequest): Promise<LoginResponse> {
  const res = await apiClient.post<LoginResponse>("auth/login", {json: request});
  return res.json<LoginResponse>();
}

