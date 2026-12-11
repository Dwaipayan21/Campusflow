import {
  AlertTriangle,
  Bell,
  ClipboardList,
  GitMerge,
  LayoutDashboard,
  PlusCircle,
  User,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

const NAV_BY_ROLE = {
  student: [
    {
      label: "Dashboard",
      to: ROUTES.STUDENT_DASHBOARD,
      icon: LayoutDashboard,
    },
    {
      label: "Submit Complaint",
      to: ROUTES.STUDENT_NEW_COMPLAINT,
      icon: PlusCircle,
    },
    {
      label: "Notifications",
      to: ROUTES.STUDENT_NOTIFICATIONS,
      icon: Bell,
    },
    {
      label: "Profile",
      to: ROUTES.STUDENT_PROFILE,
      icon: User,
    },
  ],
  admin: [
    {
      label: "Dashboard",
      to: ROUTES.ADMIN_DASHBOARD,
      icon: LayoutDashboard,
    },
    {
      label: "All Complaints",
      to: ROUTES.ADMIN_COMPLAINTS,
      icon: ClipboardList,
    },
    {
      label: "Incident Management",
      to: ROUTES.ADMIN_INCIDENTS,
      icon: GitMerge,
    },
    {
      label: "Escalations",
      to: ROUTES.ADMIN_ESCALATIONS,
      icon: AlertTriangle,
    },
    {
      label: "Notifications",
      to: ROUTES.ADMIN_NOTIFICATIONS,
      icon: Bell,
    },
    {
      label: "Profile",
      to: ROUTES.ADMIN_PROFILE,
      icon: User,
    },
  ],
};

export function RoleLayout({ pageTitle, narrow = false, headerSlot, children }) {
  const { user, logout } = useAuth();
  const role = user?.role === "admin" ? "admin" : "student";

  return (
    <AppLayout
      userName={user?.name || ""}
      userRole={role}
      navItems={NAV_BY_ROLE[role]}
      pageTitle={pageTitle}
      narrow={narrow}
      onLogout={logout}
      headerSlot={headerSlot || <NotificationBell />}
    >
      {children}
    </AppLayout>
  );
}
