import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Copy,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { ROUTES } from "@/constants/routes";

const DEMO_ACCOUNTS = [
  {
    key: "admin",
    heading: "Admin Demo",
    roleLabel: "Campus Administrator",
    icon: ShieldCheck,
    email: "admin@campusflow.edu",
    password: "Admin@123",
    accentBg: "bg-[var(--accent-50)]",
    accentText: "text-[var(--accent-700)]",
    accentBorder: "border-[var(--accent-200)]",
  },
  {
    key: "student",
    heading: "Student Demo",
    roleLabel: "Student",
    icon: GraduationCap,
    email: "student@campusflow.edu",
    password: "Student@123",
    accentBg: "bg-[var(--gray-100)]",
    accentText: "text-[var(--gray-700)]",
    accentBorder: "border-[var(--border-default)]",
  },
];

export function DemoCredentialsModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [copiedField, setCopiedField] = useState("");

  async function handleCopy(fieldKey, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(fieldKey);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === fieldKey ? "" : prev));
      }, 2000);
    } catch {
      setCopiedField("");
    }
  }

  function handleUseAccount(account) {
    onClose();
    navigate(ROUTES.LOGIN, {
      state: {
        prefillEmail: account.email,
        prefillPassword: account.password,
      },
    });
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Explore CampusFlow Demo"
      maxWidthClassName="max-w-2xl"
    >
      <div className="space-y-4">
        <p className="text-sm text-[var(--text-secondary)]">
          Use the following demo accounts to explore CampusFlow from both
          student and administrator perspectives.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = account.icon;
            const emailKey = `${account.key}-email`;
            const passwordKey = `${account.key}-password`;

            return (
              <div
                key={account.key}
                className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] transition-colors duration-150 hover:border-[var(--border-strong)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border ${account.accentBg} ${account.accentText} ${account.accentBorder}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {account.heading}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        Role: {account.roleLabel}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Email
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--gray-50)] px-2.5 py-1.5">
                        <code className="truncate font-mono text-xs text-[var(--text-primary)]">
                          {account.email}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(emailKey, account.email)}
                          aria-label={`Copy ${account.heading} email`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-badge)] px-1.5 py-0.5 text-xs font-medium text-[var(--accent-700)] transition-colors duration-150 hover:bg-[var(--accent-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-600)]"
                        >
                          {copiedField === emailKey ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[var(--success-700)]" aria-hidden="true" />
                              <span className="text-[var(--success-700)]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Password
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--gray-50)] px-2.5 py-1.5">
                        <code className="truncate font-mono text-xs text-[var(--text-primary)]">
                          {account.password}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopy(passwordKey, account.password)}
                          aria-label={`Copy ${account.heading} password`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-badge)] px-1.5 py-0.5 text-xs font-medium text-[var(--accent-700)] transition-colors duration-150 hover:bg-[var(--accent-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-600)]"
                        >
                          {copiedField === passwordKey ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[var(--success-700)]" aria-hidden="true" />
                              <span className="text-[var(--success-700)]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleUseAccount(account)}
                  className="mt-4 w-full"
                >
                  Use This Account
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            );
          })}
        </div>

        <p
          aria-live="polite"
          className="border-t border-[var(--border-default)] pt-3 text-center text-xs text-[var(--text-muted)]"
        >
          These are shared demonstration accounts provided for hackathon
          evaluation.
        </p>
      </div>
    </Modal>
  );
}
