import { cn } from "@/utils/cn";

export function Card({ children, className }) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return (
    <div
      className={cn(
        "border-b border-[var(--border-default)] px-4 py-4 sm:px-6",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className }) {
  return (
    <h2
      className={cn(
        "text-lg font-semibold leading-snug text-[var(--text-primary)]",
        className
      )}
    >
      {children}
    </h2>
  );
}

export function CardDescription({ children, className }) {
  return (
    <p className={cn("mt-1 text-sm text-[var(--text-secondary)]", className)}>
      {children}
    </p>
  );
}

export function CardContent({ children, className }) {
  return <div className={cn("p-4 sm:p-6", className)}>{children}</div>;
}
