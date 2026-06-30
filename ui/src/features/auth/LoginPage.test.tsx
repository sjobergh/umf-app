import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginPage } from "./LoginPage";
import { renderWithProviders } from "../../test/renderWithProviders";

const navigate = vi.fn();

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return {
    ...actual,
    useNavigate: () => navigate,
  };
});

describe("LoginPage", () => {
  it("submits credentials through the auth context", async () => {
    const login = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    renderWithProviders(<LoginPage />, {
      auth: {
        user: null,
        isAuthenticated: false,
        login,
      },
      route: "/login",
    });

    await user.type(screen.getByPlaceholderText(/enter your username/i), "user");
    await user.type(screen.getByPlaceholderText(/enter your password/i), "user-pass");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({ username: "user", password: "user-pass" });
      expect(navigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("shows validation messages without submitting empty credentials", async () => {
    const login = vi.fn();
    const user = userEvent.setup();

    renderWithProviders(<LoginPage />, {
      auth: {
        user: null,
        isAuthenticated: false,
        login,
      },
      route: "/login",
    });

    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(login).not.toHaveBeenCalled();
    expect(screen.getByPlaceholderText(/enter your username/i)).toBeInvalid();
    expect(screen.getByPlaceholderText(/enter your password/i)).toBeInvalid();
  });
});
