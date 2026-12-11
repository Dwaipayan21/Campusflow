import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/common/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/common/Card";
import { FormField, inputBaseClassName } from "@/components/common/FormField";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { USE_MOCKS } from "@/services/apiClient";

export function LoginPage() {
  const location = useLocation();
  const { login, sessionExpiredMessage, clearSessionExpiredMessage } =
    useAuth();
  const [email, setEmail] = useState(location.state?.prefillEmail || "");
  const [password, setPassword] = useState(
    location.state?.prefillPassword || ""
  );
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (location.state?.prefillEmail) {
      setEmail(location.state.prefillEmail);
    }
    if (location.state?.prefillPassword) {
      setPassword(location.state.prefillPassword);
    }
  }, [location.state]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    clearSessionExpiredMessage();

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-[460px] px-4 py-12 sm:px-6">
        <Card>
          <CardHeader>
            <h1 className="text-xl font-semibold text-[var(--text-primary)]">
              Sign in to CampusFlow
            </h1>
            <CardDescription>
              Use your campus account to view or manage complaints and incidents.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sessionExpiredMessage && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-[var(--radius-control)] border border-[var(--warning-200)] bg-[var(--warning-50)] p-3 text-sm text-[var(--warning-800)]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning-700)]"
                  aria-hidden="true"
                />
                <span>{sessionExpiredMessage}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-[var(--radius-control)] border border-[var(--danger-200)] bg-[var(--danger-50)] p-3 text-sm text-[var(--danger-800)]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger-600)]"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <FormField id="login-email" label="Campus email" required>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@campus.edu"
                  className={inputBaseClassName}
                  required
                />
              </FormField>

              <FormField id="login-password" label="Password" required>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputBaseClassName}
                  required
                />
              </FormField>

              <Button
                type="submit"
                isLoading={isSubmitting}
                className="w-full"
              >
                Sign in
              </Button>
            </form>

            {USE_MOCKS && (
              <div className="mt-5 border-t border-[var(--border-default)] pt-4">
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  Dev mock accounts:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    { label: "Student", email: "student@campusflow.edu" },
                    { label: "Admin", email: "admin@campusflow.edu" },
                  ].map((item) => (
                    <Button
                      key={item.label}
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEmail(item.email);
                        setPassword("dev-password");
                      }}
                    >
                      {item.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-5 text-center text-sm text-[var(--text-secondary)]">
              Need an account?{" "}
              <Link
                to={ROUTES.REGISTER}
                className="font-medium text-[var(--accent-700)] hover:underline"
              >
                Register
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
