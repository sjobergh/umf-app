import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { FirstLoginPage } from "../features/auth/FirstLoginPage";
import { LoginPage } from "../features/auth/LoginPage";
import { useAuth } from "../features/auth/useAuth";
import { privateRoutes } from "./privateRoutes";

function LoginRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" />;

  return <LoginPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/first-login" element={<FirstLoginPage />} />
        <Route path="/first-login/:token" element={<FirstLoginPage />} />
        {privateRoutes}
      </Routes>
    </BrowserRouter>
  );
}
