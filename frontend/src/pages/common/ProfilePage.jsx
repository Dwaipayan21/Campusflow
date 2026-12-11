import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/common/Card";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { useAuth } from "@/hooks/useAuth";
import { formatDateTime } from "@/utils/format";

export function ProfilePage() {
  const { user, logout } = useAuth();

  return (
    <RoleLayout pageTitle="Profile" narrow>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Account Profile
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Your authenticated CampusFlow account details.
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {user?.name || "User"}
                </h2>
                <CardDescription>{user?.email}</CardDescription>
              </div>
              <Badge tone="info">
                {user?.role === "admin" ? "Admin" : "Student"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-[var(--text-muted)]">
                  User ID
                </dt>
                <dd className="mt-0.5 font-mono text-xs text-[var(--text-primary)]">
                  {user?.id}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--text-muted)]">
                  Member Since
                </dt>
                <dd className="mt-0.5 text-[var(--gray-700)]">
                  {user?.createdAt ? formatDateTime(user.createdAt) : "N/A"}
                </dd>
              </div>
            </dl>
            <div className="border-t border-[var(--border-default)] pt-4">
              <Button variant="secondary" onClick={logout}>
                Sign out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </RoleLayout>
  );
}
