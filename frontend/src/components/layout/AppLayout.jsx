import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/common/Button";

export function AppLayout({
  userName,
  userRole,
  navItems,
  pageTitle,
  narrow = false,
  onLogout,
  headerSlot,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)]">
      {/* Desktop left sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-[var(--border-default)] lg:bg-[var(--bg-surface)]">
        <div className="flex h-14 items-center border-b border-[var(--border-default)] px-5">
          <Link
            to={ROUTES.HOME}
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-[var(--text-primary)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-600)] text-white shadow-xs">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>CampusFlow</span>
          </Link>
        </div>

        <nav
          aria-label="Sidebar navigation"
          className="flex-1 space-y-1 px-3 py-4"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-[var(--accent-50)] text-[var(--accent-700)] ring-1 ring-inset ring-[var(--accent-200)]"
                      : "text-[var(--gray-700)] hover:bg-[var(--gray-100)] hover:text-[var(--text-primary)]"
                  )
                }
              >
                {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-default)] bg-[var(--gray-50)]/60 p-4">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-100)] text-xs font-semibold uppercase text-[var(--accent-700)]"
              aria-hidden="true"
            >
              {(userName || "U").charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                {userName}
              </p>
              <p className="text-xs capitalize text-[var(--text-muted)]">
                {userRole}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onLogout}
            className="mt-3 w-full"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-20 border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                title={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="rounded-[var(--radius-control)] p-1.5 text-[var(--gray-600)] transition-colors duration-150 hover:bg-[var(--gray-100)] lg:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
              <Link
                to={ROUTES.HOME}
                className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)] lg:hidden"
              >
                <ShieldCheck
                  className="h-5 w-5 text-[var(--accent-600)]"
                  aria-hidden="true"
                />
                <span>CampusFlow</span>
              </Link>
              {pageTitle && (
                <span className="hidden text-sm font-semibold text-[var(--text-primary)] lg:inline">
                  {pageTitle}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {headerSlot}
              <div className="hidden items-center gap-3 border-l border-[var(--border-default)] pl-3 sm:flex lg:hidden">
                <div className="text-right">
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {userName}
                  </p>
                  <p className="text-xs capitalize text-[var(--text-muted)]">
                    {userRole}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={onLogout}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden">
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm font-medium",
                          isActive
                            ? "bg-[var(--accent-50)] text-[var(--accent-700)]"
                            : "text-[var(--gray-700)] hover:bg-[var(--gray-100)]"
                        )
                      }
                    >
                      {Icon && (
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--border-default)] pt-3">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {userName}
                  </p>
                  <p className="text-xs capitalize text-[var(--text-muted)]">
                    {userRole}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={onLogout}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            </div>
          )}
        </header>

        <main
          className={cn(
            "mx-auto w-full flex-1 p-4 sm:p-6 lg:p-8",
            narrow ? "max-w-[720px]" : "max-w-[1200px]"
          )}
        >
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}
