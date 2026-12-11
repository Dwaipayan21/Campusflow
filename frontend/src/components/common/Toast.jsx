import { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";

export function Toast({ message, onDismiss, durationMs = 4000 }) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss, durationMs]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--text-primary)] shadow-[var(--shadow-overlay)]"
    >
      <CheckCircle2
        className="h-4 w-4 shrink-0 text-[var(--success-700)]"
        aria-hidden="true"
      />
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        title="Dismiss"
        className="ml-1 rounded-[var(--radius-badge)] p-1 text-[var(--gray-500)] hover:bg-[var(--gray-100)] hover:text-[var(--gray-800)]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
