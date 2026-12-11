import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-default)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p>CampusFlow. Campus issue reporting and incident operations.</p>
        <nav aria-label="Legal links" className="flex items-center gap-4">
          <Link
            to={ROUTES.PRIVACY}
            className="transition-colors duration-150 hover:text-[var(--text-primary)] hover:underline"
          >
            Privacy Policy
          </Link>
          <Link
            to={ROUTES.TERMS}
            className="transition-colors duration-150 hover:text-[var(--text-primary)] hover:underline"
          >
            Terms and Conditions
          </Link>
        </nav>
      </div>
    </footer>
  );
}
