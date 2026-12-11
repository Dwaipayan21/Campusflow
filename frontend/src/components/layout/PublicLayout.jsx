import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Sparkles } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { DemoCredentialsModal } from "@/components/common/DemoCredentialsModal";
import { Footer } from "@/components/layout/Footer";

export function PublicLayout({ children }) {
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <header className="border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <Link
            to={ROUTES.HOME}
            className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
          >
            <ShieldCheck
              className="h-5 w-5 shrink-0 text-[var(--accent-600)]"
              aria-hidden="true"
            />
            <span>CampusFlow</span>
          </Link>
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1.5 sm:gap-2"
          >
            <button
              type="button"
              onClick={() => setIsDemoOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] border border-[var(--accent-200)] bg-[var(--accent-50)] px-2.5 text-xs font-medium text-[var(--accent-700)] transition-colors duration-150 hover:bg-[var(--accent-100)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-600)] sm:px-3 sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Try Demo</span>
            </button>
            <Link
              to={ROUTES.LOGIN}
              className="inline-flex h-9 items-center whitespace-nowrap rounded-[var(--radius-control)] px-2.5 text-xs font-medium text-[var(--gray-700)] transition-colors duration-150 hover:bg-[var(--gray-100)] hover:text-[var(--text-primary)] sm:px-3 sm:text-sm"
            >
              Sign in
            </Link>
            <Link
              to={ROUTES.REGISTER}
              className="inline-flex h-9 items-center whitespace-nowrap rounded-[var(--radius-control)] bg-[var(--accent-600)] px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-700)] sm:px-3.5 sm:text-sm"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <Footer />
      <DemoCredentialsModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
      />
    </div>
  );
}
