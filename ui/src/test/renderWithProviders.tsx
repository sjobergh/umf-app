import { ChakraProvider } from "@chakra-ui/react";
import { render, type RenderOptions } from "@testing-library/react";
import { type ReactElement } from "react";
import { MemoryRouter } from "react-router";
import { system } from "../app/theme";
import { AuthContext, type AuthContextValue } from "../features/auth/AuthProvider";
import { ColorModeProvider } from "../features/theme/ColorModeProvider";
import { Role } from "@umf/shared/users";

export const defaultAuthContext: AuthContextValue = {
  user: {
    userId: 2,
    username: "user",
    role: Role.USER,
    raffleTickets: 5,
  },
  isLoading: false,
  isAuthenticated: true,
  login: async () => undefined,
  firstLogin: async () => undefined,
  logout: () => undefined,
  hasRole: (role) => role === Role.USER,
};

export function renderWithProviders(
  ui: ReactElement,
  options: RenderOptions & {
    route?: string;
    auth?: Partial<AuthContextValue>;
  } = {},
) {
  const { route = "/", auth, ...renderOptions } = options;
  const authValue = { ...defaultAuthContext, ...auth };

  return render(
    <ChakraProvider value={system}>
      <ColorModeProvider>
        <AuthContext.Provider value={authValue}>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </AuthContext.Provider>
      </ColorModeProvider>
    </ChakraProvider>,
    renderOptions,
  );
}
