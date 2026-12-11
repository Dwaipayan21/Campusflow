import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoadingSkeleton } from "@/components/common/StateFeedback";
import { ROUTES } from "@/constants/routes";
import { getRoleHomeRoute } from "@/utils/roleRoutes";
import { useAuth } from "@/hooks/useAuth";

export function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomeRoute(user.role)} replace />;
  }

  return <Outlet />;
}
