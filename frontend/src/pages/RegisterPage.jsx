import { useState } from "react";
import { Link } from "react-router-dom";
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

export function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || password.length < 6) {
      setError(
        "Enter your name, valid email, and a password of at least 6 characters."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
    } catch (err) {
      setError(err.message || "Unable to create account.");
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
              Create CampusFlow account
            </h1>
            <CardDescription>
              Register to report campus issues or manage incident resolution.
            </CardDescription>
          </CardHeader>
          <CardContent>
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
              <FormField id="reg-name" label="Full name" required>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className={inputBaseClassName}
                  required
                />
              </FormField>

              <FormField id="reg-email" label="Campus email" required>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@campus.edu"
                  className={inputBaseClassName}
                  required
                />
              </FormField>

              <FormField
                id="reg-password"
                label="Password"
                helperText="Minimum 6 characters."
                required
              >
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputBaseClassName}
                  required
                />
              </FormField>

              <FormField id="reg-role" label="Role" required>
                <select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={inputBaseClassName}
                >
                  <option value="student">Student</option>
                  <option value="admin">Campus Admin</option>
                </select>
              </FormField>

              <Button
                type="submit"
                isLoading={isSubmitting}
                className="w-full"
              >
                Create account
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-[var(--text-secondary)]">
              Already registered?{" "}
              <Link
                to={ROUTES.LOGIN}
                className="font-medium text-[var(--accent-700)] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
