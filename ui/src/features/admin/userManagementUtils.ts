import { Role } from "./api";

export function roleColor(role: Role): string {
  return role === Role.ADMIN ? "umf" : "gray";
}

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function createFirstLoginLink(signInToken: string): string {
  return `${window.location.origin}/first-login/${encodeURIComponent(signInToken)}`;
}
