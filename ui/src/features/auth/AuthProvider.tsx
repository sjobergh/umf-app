import type { LoginRequest } from "@umf/shared/auth";
import { Role, type UserAuth } from "@umf/shared/users";
import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { firstLoginApi, getMeApi, loginApi } from "./api";
import {
  getAccessToken,
  setAccessToken,
  setRefreshToken,
  removeTokens,
} from "./storage";
//import { setAccessToken, setRefreshToken } from "../../lib/apiClient";

export type AuthContextValue = {
  user: UserAuth | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (data: LoginRequest) => Promise<void>;
  firstLogin: (signInToken: string) => Promise<void>;
  logout: () => void;
  updateCurrentUser: (user: UserAuth) => void;

  hasRole: (role: Role) => boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthPovider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAuth | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    getMeApi()
      .then(setUser)
      .catch(() => {
        removeTokens();
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    const response = await loginApi(data);
    setAccessToken(response.accessToken);
    setRefreshToken(response.refreshToken);
    setUser({
      userId: response.user.id,
      username: response.user.username,
      role: response.user.role,
      raffleTickets: response.user.raffleTickets,
    });
    //const me = await getMeApi();
    //setUser(me);
  }, []);

  const firstLogin = useCallback(async (signInToken: string) => {
    const response = await firstLoginApi({ signInToken });
    setAccessToken(response.accessToken);
    setRefreshToken(response.refreshToken);
    setUser({
      userId: response.user.id,
      username: response.user.username,
      role: response.user.role,
      raffleTickets: response.user.raffleTickets,
    });
  }, []);

  function logout() {
    removeTokens();
    setUser(null);
  }

  function updateCurrentUser(updatedUser: UserAuth) {
    setUser(updatedUser);
  }

  function hasRole(role: Role): boolean {
    return user?.role === role;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        firstLogin,
        logout,
        updateCurrentUser,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
