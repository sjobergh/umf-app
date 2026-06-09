import { Navigate, Route } from "react-router";
import { MainLayout } from "./MainLayout";
import type { ReactNode } from "react";
import { useAuth } from "../features/auth/useAuth";

const dashboardPage = <p>dashboard</p>;
export const privateRoutes = [
  //<Route path="/dashboard" element={<DashboardPage />} />
  buildPrivateRoute("/dashboard", dashboardPage),
];

function PrivateRoute({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function buildPrivateRoute(path: string, element: ReactNode) {
  //return <Route path={path} element={<MainLayout>{element}</MainLayout>} />;
  return (
    <Route
      path={path}
      element={
        <PrivateRoute>
          <MainLayout>{element}</MainLayout>
        </PrivateRoute>
      }
    />
  );
}
