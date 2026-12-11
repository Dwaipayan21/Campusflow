import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Footer } from "@/components/layout/Footer";

export function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <header className="border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to={ROUTES.HOME}
            className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <ShieldCheck
              className="h-5 w-5 text-[var(--accent-600)]"
              aria-hidden="true"
            />
            <span>CampusFlow</span>
          </Link>
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-2"
          >
            <Link
              to={ROUTES.LOGIN}
              className="inline-flex h-9 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-[var(--gray-700)] transition-colors duration-150 hover:bg-[var(--gray-100)] hover:text-[var(--text-primary)]"
            >
              Sign in
            </Link>
            <Link
              to={ROUTES.REGISTER}
              className="inline-flex h-9 items-center rounded-[var(--radius-control)] bg-[var(--accent-600)] px-3.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-700)]"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
