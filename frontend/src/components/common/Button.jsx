import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--accent-600)] text-white border border-[var(--accent-600)] hover:bg-[var(--accent-700)] focus-visible:ring-[var(--accent-600)]",
  secondary:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--gray-50)] focus-visible:ring-[var(--accent-600)]",
  outline:
    "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--gray-50)] focus-visible:ring-[var(--accent-600)]",
  danger:
    "bg-[var(--danger-600)] text-white border border-[var(--danger-600)] hover:bg-[var(--danger-700)] focus-visible:ring-[var(--danger-600)]",
  ghost:
    "bg-transparent text-[var(--gray-700)] border border-transparent hover:bg-[var(--gray-100)] focus-visible:ring-[var(--accent-600)]",
};

const SIZE_CLASSES = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-10 px-5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-medium transition-all duration-150 active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
        "disabled:cursor-not-allowed disabled:opacity-50",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {isLoading && (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
