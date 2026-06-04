import type { LoginRequest } from "@umf/shared/auth";
import { Role, type User } from "@umf/shared/users";
import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { loginApi } from "./api";
import { setAccessToken, setRefreshToken } from "../api/client";

export type AuthContextValue = {
  user: User | null;
  isAuthenticated: boolean;

  login: (data: LoginRequest) => Promise<void>;
  logout: () => void;

  hasRole: (role: Role) => boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthPovider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (data: LoginRequest) => {
    const response = await loginApi(data);
    setAccessToken(response.accessToken);
    setRefreshToken(response.refreshToken);
    setUser({
      id: response.user.id,
      username: response.user.username,
      role: Role.ADMIN,
    });
  }, []);

  function logout() {
    return;
  }

  function hasRole(role: Role): boolean {
    return user.role == role;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
