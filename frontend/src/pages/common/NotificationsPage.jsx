import { Check } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/common/Card";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/common/StateFeedback";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { useNotifications } from "@/hooks/useNotifications";
import { formatDateTime } from "@/utils/format";

export function NotificationsPage() {
  const { notifications, unreadCount, isLoading, error, markAsRead, refresh } =
    useNotifications();

  return (
    <RoleLayout pageTitle="Notifications" narrow>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              Notifications
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Updates when complaint statuses or incident resolutions change.
            </p>
          </div>
          <Badge tone={unreadCount > 0 ? "info" : "neutral"}>
            {unreadCount} unread
          </Badge>
        </div>

        {isLoading && notifications.length === 0 ? (
          <LoadingSkeleton variant="list" rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={refresh} />
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No notifications yet"
            description="Status updates for your complaints and incidents will appear here."
            action={
              <Button variant="secondary" onClick={refresh}>
                Refresh
              </Button>
            }
          />
        ) : (
          <Card>
            <CardHeader>
              <CardDescription>
                Showing {notifications.length} notification(s).
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-[var(--border-default)] p-0 sm:p-0">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-start sm:px-6 ${
                    item.isRead
                      ? "bg-[var(--bg-surface)]"
                      : "bg-[var(--accent-50)]"
                  }`}
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {item.message}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                  {!item.isRead && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => markAsRead(item.id)}
                      className="shrink-0"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Mark read
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </RoleLayout>
  );
}
