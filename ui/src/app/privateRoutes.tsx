import { Navigate, Route } from "react-router";
import { MainLayout } from "./MainLayout";
import type { ReactNode } from "react";
import { useAuth } from "../features/auth/useAuth";
import { ActiveEventAdminPage } from "../features/admin/ActiveEventAdminPage";
import { UserManagementPage } from "../features/admin/UserManagement";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { EventManagementPage } from "../features/events/EventManagementPage";
import { RatingsPage } from "../features/ratings/RatingsPage";
import { AdminMovieRatingsPage } from "../features/ratings/AdminMovieRatingsPage";
import { RafflePage } from "../features/raffle/RafflePage";
import { FoodMenuPage } from "../features/food-menu/FoodMenuPage";
import { AdminFoodMenuPage } from "../features/food-menu/AdminFoodMenuPage";
import { ProfilePage } from "../features/profile/ProfilePage";

export const privateRoutes = [
  buildPrivateRoute("/", <Navigate to="/dashboard" replace />),
  buildPrivateRoute("/dashboard", <DashboardPage />),
  buildPrivateRoute("/ratings", <RatingsPage />),
  buildPrivateRoute("/raffle", <RafflePage />),
  buildPrivateRoute("/food-menu", <FoodMenuPage />),
  buildPrivateRoute("/profile", <ProfilePage />),
  buildPrivateRoute("/admin/events", <EventManagementPage />),
  buildPrivateRoute("/admin/food-menu", <AdminFoodMenuPage />),
  buildPrivateRoute("/admin/active-event", <ActiveEventAdminPage />),
  buildPrivateRoute("/admin/movie-ratings", <AdminMovieRatingsPage />),
  buildPrivateRoute("/admin/users", <UserManagementPage />),
  buildPrivateRoute("/events", <Navigate to="/admin/events" replace />),
  buildPrivateRoute("/active-event", <Navigate to="/admin/active-event" replace />),
  buildPrivateRoute("/users", <Navigate to="/admin/users" replace />),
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
