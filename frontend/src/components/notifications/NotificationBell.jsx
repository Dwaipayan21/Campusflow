import { useEffect, useRef, useState } from "react";
import { Bell, Check } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { formatDateTime } from "@/utils/format";

export function NotificationBell() {
  const { notifications, unreadCount, isLoading, error, markAsRead, refresh } =
    useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => {
          const next = !isOpen;
          setIsOpen(next);
          if (next) refresh();
        }}
        aria-label={`Notifications (${unreadCount} unread)`}
        title={`Notifications (${unreadCount} unread)`}
        aria-expanded={isOpen}
        className="relative inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-[var(--gray-700)] transition-colors duration-150 hover:bg-[var(--gray-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-600)]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="rounded-[var(--radius-badge)] bg-[var(--accent-600)] px-1.5 py-0.5 text-xs font-semibold leading-none tabular-nums text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="region"
          aria-label="Notifications panel"
          className="absolute right-0 z-40 mt-2 w-80 rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-overlay)] sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-default)] px-4 py-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Notifications
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              {unreadCount} unread
            </span>
          </div>

          <div className="max-h-80 divide-y divide-[var(--border-default)] overflow-y-auto">
            {isLoading && notifications.length === 0 ? (
              <p className="p-4 text-xs text-[var(--text-muted)]">
                Loading notifications...
              </p>
            ) : error ? (
              <p className="p-4 text-xs text-[var(--danger-700)]">{error}</p>
            ) : notifications.length === 0 ? (
              <p className="p-4 text-sm text-[var(--text-muted)]">
                No notifications yet.
              </p>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`px-4 py-3 text-sm ${
                    item.isRead
                      ? "bg-[var(--bg-surface)]"
                      : "bg-[var(--accent-50)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    {!item.isRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(item.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-badge)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs text-[var(--gray-700)] transition-colors duration-150 hover:bg-[var(--gray-50)]"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Mark read
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {item.message}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {formatDateTime(item.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
