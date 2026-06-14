import { Navigate, Route } from "react-router";
import { MainLayout } from "./MainLayout";
import type { ReactNode } from "react";
import { useAuth } from "../features/auth/useAuth";
import { UserManagementPage } from "../features/admin/UserManagement";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { ActiveEventAdminPage } from "../features/events/ActiveEventAdminPage";
import { EventManagementPage } from "../features/events/EventManagementPage";

export const privateRoutes = [
  buildPrivateRoute("/dashboard", <DashboardPage />),
  buildPrivateRoute("/events", <EventManagementPage />),
  buildPrivateRoute("/active-event", <ActiveEventAdminPage />),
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
