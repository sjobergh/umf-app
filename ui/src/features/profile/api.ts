import type { UserProfileOutput, UserProfileUpdateInput } from "@umf/shared/users";
import { apiClient } from "../../lib/apiClient";

interface ApiSuccess<T> {
  success: true;
  data: T;
}

export type ProfileResponse = ApiSuccess<UserProfileOutput>;

export async function fetchProfile(): Promise<UserProfileOutput> {
  const result = await apiClient.get("users/me").json<ProfileResponse>();
  return result.data;
}

export async function updateProfile(
  data: UserProfileUpdateInput,
): Promise<UserProfileOutput> {
  const result = await apiClient.patch("users/me", { json: data }).json<ProfileResponse>();
  return result.data;
}

export type { UserProfileOutput, UserProfileUpdateInput };
