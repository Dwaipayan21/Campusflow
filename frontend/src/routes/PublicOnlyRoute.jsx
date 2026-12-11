import { Navigate, Outlet } from "react-router-dom";
import { getRoleHomeRoute } from "@/utils/roleRoutes";
import { useAuth } from "@/hooks/useAuth";

export function PublicOnlyRoute() {
  const { user, isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return null;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomeRoute(user.role)} replace />;
  }

  return <Outlet />;
}
