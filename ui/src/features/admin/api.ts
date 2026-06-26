import type {
  UserCreateFullOutput,
  RaffleTicketOperationInput,
  UserCreateInput,
  UserGetOutput,
  UserRegenerateSignInTokenOutput,
  UserUpdateInput,
} from "@umf/shared/users";
import { Role } from "@umf/shared/users";
import { apiClient } from "../../lib/apiClient";

export type ManagedUser = UserGetOutput;

interface ApiSuccess<T> {
  success: true;
  data: T;
}

export type UserListResponse = ApiSuccess<ManagedUser[]>;
export type UserCreateResponse = ApiSuccess<UserCreateFullOutput>;
export type UserUpdateResponse = ApiSuccess<ManagedUser>;
export type UserRegenerateSignInTokenResponse = ApiSuccess<UserRegenerateSignInTokenOutput>;
export type UserRaffleTicketsResponse = ApiSuccess<ManagedUser>;
export type UserDeleteResponse = ApiSuccess<{ id: number; username: string }>;

export async function fetchUsers(): Promise<ManagedUser[]> {
  const result = await apiClient.get("users").json<UserListResponse>();
  return result.data;
}

export async function createUser(data: UserCreateInput): Promise<UserCreateResponse> {
  return apiClient.post("users", { json: data }).json<UserCreateResponse>();
}

export async function updateUser(
  id: number,
  data: UserUpdateInput
): Promise<UserUpdateResponse> {
  return apiClient.patch(`users/${id}`, { json: data }).json<UserUpdateResponse>();
}

export async function updateRaffleTickets(
  id: number,
  data: RaffleTicketOperationInput,
): Promise<UserRaffleTicketsResponse> {
  return apiClient
    .patch(`users/${id}/raffle-tickets`, { json: data })
    .json<UserRaffleTicketsResponse>();
}

export async function regenerateSignInToken(
  id: number
): Promise<UserRegenerateSignInTokenResponse> {
  return apiClient
    .post(`users/${id}/sign-in-token`)
    .json<UserRegenerateSignInTokenResponse>();
}

export async function deleteUser(id: number): Promise<UserDeleteResponse> {
  return apiClient.delete(`users/${id}`).json<UserDeleteResponse>();
}

export { Role };
export type { RaffleTicketOperationInput, UserCreateInput, UserUpdateInput };
