import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ClipboardList,
  GitMerge,
  Wrench,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/common/Card";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { getRoleHomeRoute } from "@/utils/roleRoutes";

const WORKFLOW_STEPS = [
  {
    icon: ClipboardList,
    title: "1. Submit complaint",
    description:
      "Students log campus issues such as Wi-Fi dropouts, water leaks, power faults, sanitation needs, or classroom equipment failures.",
  },
  {
    icon: GitMerge,
    title: "2. Triage and group",
    description:
      "Incoming complaints are summarized, checked for duplicates, and grouped into shared incidents with a recommended priority and department.",
  },
  {
    icon: Wrench,
    title: "3. Admin manages resolution",
    description:
      "Admins review each AI recommendation, approve or modify category, priority, and department, and coordinate resolution directly.",
  },
  {
    icon: CheckCircle2,
    title: "4. Record evidence and verify",
    description:
      "Admins log progress updates, upload resolution evidence, and verify closure. Incidents can be reopened if issues persist.",
  },
];

const COVERED_ISSUES = [
  "Wi-Fi and hostel network outages",
  "Water supply leaks and drainage blocks",
  "Electricity faults and lighting failures",
  "Sanitation and housekeeping requests",
  "Classroom projectors and lab equipment",
  "Hostel and campus access maintenance",
];

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <PublicLayout>
      <section className="border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-[720px]">
            <p className="text-sm font-medium text-[var(--accent-700)]">
              Campus Operations Portal
            </p>
            <h1 className="mt-2 text-2xl font-semibold leading-tight text-[var(--text-primary)] sm:text-[30px]">
              Report campus infrastructure issues and track every repair to
              verification.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              CampusFlow connects students and campus administrators in one
              structured workflow from initial complaint to verified resolution.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {isAuthenticated && user ? (
                <Link
                  to={getRoleHomeRoute(user.role)}
                  className="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-600)] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-700)]"
                >
                  Open workspace
                </Link>
              ) : (
                <>
                  <Link
                    to={ROUTES.REGISTER}
                    className="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-600)] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-700)]"
                  >
                    Create account
                  </Link>
                  <Link
                    to={ROUTES.LOGIN}
                    className="inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--gray-50)]"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          How incident resolution works
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.title}>
                <CardContent>
                  <Icon
                    className="h-5 w-5 text-[var(--accent-700)]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 pb-12 sm:px-6 lg:px-8">
        <Card>
          <CardContent>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Supported campus issue categories
            </h2>
            <ul className="mt-3 grid gap-2 text-sm text-[var(--gray-700)] sm:grid-cols-2 lg:grid-cols-3">
              {COVERED_ISSUES.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 rounded-[var(--radius-badge)] bg-[var(--accent-600)]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>
    </PublicLayout>
  );
}
