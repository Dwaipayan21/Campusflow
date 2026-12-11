import { AlertCircle } from "lucide-react";
import { cn } from "@/utils/cn";

export function FormField({
  id,
  label,
  required = false,
  error,
  helperText,
  children,
  className,
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[var(--gray-800)]"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-[var(--danger-600)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p
          className="flex items-center gap-1.5 text-xs text-[var(--danger-700)]"
          role="alert"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="text-xs text-[var(--text-muted)]">{helperText}</p>
      ) : null}
    </div>
  );
}

export const inputBaseClassName =
  "block h-10 w-full rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--gray-400)] transition-colors duration-150 focus:border-[var(--accent-600)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-200)] disabled:bg-[var(--gray-50)] disabled:text-[var(--gray-500)]";

export const textareaBaseClassName =
  "block w-full rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--gray-400)] transition-colors duration-150 focus:border-[var(--accent-600)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-200)] disabled:bg-[var(--gray-50)] disabled:text-[var(--gray-500)]";
