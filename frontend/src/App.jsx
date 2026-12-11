import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { AuthProvider } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { PrivacyPage } from "@/pages/PrivacyPage";
import { TermsPage } from "@/pages/TermsPage";
import { NotificationsPage } from "@/pages/common/NotificationsPage";
import { ProfilePage } from "@/pages/common/ProfilePage";
import { StudentDashboardPage } from "@/pages/student/StudentDashboardPage";
import { NewComplaintPage } from "@/pages/student/NewComplaintPage";
import { ComplaintDetailPage } from "@/pages/student/ComplaintDetailPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminComplaintsPage } from "@/pages/admin/AdminComplaintsPage";
import { AdminIncidentsPage } from "@/pages/admin/AdminIncidentsPage";
import { IncidentIntelligencePage } from "@/pages/admin/IncidentIntelligencePage";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { PublicOnlyRoute } from "@/routes/PublicOnlyRoute";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            <Route path={ROUTES.HOME} element={<LandingPage />} />
            <Route path={ROUTES.PRIVACY} element={<PrivacyPage />} />
            <Route path={ROUTES.TERMS} element={<TermsPage />} />

            <Route element={<PublicOnlyRoute />}>
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
              <Route
                path={ROUTES.STUDENT_DASHBOARD}
                element={<StudentDashboardPage />}
              />
              <Route
                path={ROUTES.STUDENT_NEW_COMPLAINT}
                element={<NewComplaintPage />}
              />
              <Route
                path={ROUTES.STUDENT_COMPLAINT_DETAIL}
                element={<ComplaintDetailPage />}
              />
              <Route
                path={ROUTES.STUDENT_NOTIFICATIONS}
                element={<NotificationsPage />}
              />
              <Route
                path={ROUTES.STUDENT_PROFILE}
                element={<ProfilePage />}
              />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route
                path={ROUTES.ADMIN_DASHBOARD}
                element={<AdminDashboardPage />}
              />
              <Route
                path={ROUTES.ADMIN_COMPLAINTS}
                element={<AdminComplaintsPage />}
              />
              <Route
                path={ROUTES.ADMIN_INCIDENTS}
                element={<AdminIncidentsPage />}
              />
              <Route
                path={ROUTES.ADMIN_INCIDENT_DETAIL}
                element={<IncidentIntelligencePage />}
              />
              <Route
                path={ROUTES.ADMIN_ESCALATIONS}
                element={<AdminIncidentsPage onlyEscalations />}
              />
              <Route
                path={ROUTES.ADMIN_NOTIFICATIONS}
                element={<NotificationsPage />}
              />
              <Route
                path={ROUTES.ADMIN_PROFILE}
                element={<ProfilePage />}
              />
            </Route>

            <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
