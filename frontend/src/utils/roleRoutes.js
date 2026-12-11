import { ROUTES } from "@/constants/routes";

export function getRoleHomeRoute(role) {
  switch (role) {
    case "admin":
      return ROUTES.ADMIN_DASHBOARD;
    case "student":
    default:
      return ROUTES.STUDENT_DASHBOARD;
  }
}
