import { cn } from "@/utils/cn";

const TONE_CLASSES = {
  neutral:
    "bg-[var(--gray-100)] text-[var(--gray-700)] border-[var(--gray-200)]",
  info: "bg-[var(--info-50)] text-[var(--info-800)] border-[var(--info-200)]",
  success:
    "bg-[var(--success-50)] text-[var(--success-800)] border-[var(--success-200)]",
  warning:
    "bg-[var(--warning-50)] text-[var(--warning-800)] border-[var(--warning-200)]",
  danger:
    "bg-[var(--danger-50)] text-[var(--danger-800)] border-[var(--danger-200)]",
};

export function Badge({ tone = "neutral", children, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-[var(--radius-badge)] border px-2 py-0.5 text-xs font-medium leading-4",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
