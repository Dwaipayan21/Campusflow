import { formatDateTime } from "@/utils/format";

export function StatusTimeline({
  events,
  emptyMessage = "No timeline activity recorded yet.",
}) {
  if (!events || events.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">{emptyMessage}</p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-[var(--border-default)] pl-5">
      {events.map((event) => (
        <li key={event.id} className="relative">
          <span
            className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-[var(--radius-badge)] border border-[var(--accent-600)] bg-[var(--bg-surface)]"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {event.action}
            </p>
            <time
              dateTime={event.timestamp}
              className="text-xs text-[var(--text-muted)]"
            >
              {formatDateTime(event.timestamp)}
            </time>
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {event.actorName} ({event.actorRole})
          </p>
          {event.detail && (
            <p className="mt-1 text-sm text-[var(--gray-700)]">
              {event.detail}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
