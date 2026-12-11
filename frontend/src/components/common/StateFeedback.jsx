import { AlertCircle, Inbox } from "lucide-react";
import { Button } from "@/components/common/Button";

export function LoadingSkeleton({ variant = "list", rows = 3 }) {
  if (variant === "cards") {
    return (
      <div
        className="grid gap-4 sm:grid-cols-3"
        aria-busy="true"
        aria-label="Loading summary"
      >
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--gray-100)]"
          />
        ))}
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <div
        className="grid gap-6 lg:grid-cols-3"
        aria-busy="true"
        aria-label="Loading details"
      >
        <div className="h-64 animate-pulse rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--gray-100)] lg:col-span-2" />
        <div className="h-64 animate-pulse rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--gray-100)]" />
      </div>
    );
  }

  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading records">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-14 animate-pulse rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--gray-100)]"
        />
      ))}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-10 text-center">
      <Inbox className="h-6 w-6 text-[var(--gray-400)]" aria-hidden="true" />
      <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
        {title}
      </h2>
      <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--danger-200)] bg-[var(--danger-50)] p-4 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger-600)]"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-sm font-semibold text-[var(--danger-800)]">
            Unable to load data
          </h2>
          <p className="mt-0.5 text-sm text-[var(--danger-700)]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
