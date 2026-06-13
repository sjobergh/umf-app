import { Navigate, Route } from "react-router";
import { MainLayout } from "./MainLayout";
import type { ReactNode } from "react";
import { useAuth } from "../features/auth/useAuth";
import { UserManagementPage } from "../features/admin/UserManagement";

const dashboardPage = <p>dashboard</p>;
export const privateRoutes = [
  //<Route path="/dashboard" element={<DashboardPage />} />
  buildPrivateRoute("/dashboard", dashboardPage),
  buildPrivateRoute("/users", <UserManagementPage />),
];

function PrivateRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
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
