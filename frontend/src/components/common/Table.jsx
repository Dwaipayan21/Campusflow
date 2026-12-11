import { ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";

export function Table({
  columns,
  data,
  keyExtractor,
  onRowClick,
  emptyMessage = "No records found.",
}) {
  if (data.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      {/* Desktop & tablet table */}
      <div className="hidden overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)] sm:block">
        <table className="min-w-full divide-y divide-[var(--border-default)] text-left text-sm">
          <thead className="sticky top-0 z-10 bg-[var(--gray-50)]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "px-4 py-3 text-xs font-semibold text-[var(--gray-600)]",
                    col.align === "right" ? "text-right" : "text-left",
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
              {onRowClick && (
                <th scope="col" className="w-8 px-2 py-3">
                  <span className="sr-only">Open</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-default)] bg-[var(--bg-surface)]">
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                className={cn(
                  "transition-colors duration-150",
                  onRowClick &&
                    "cursor-pointer hover:bg-[var(--accent-50)]/40 focus-visible:bg-[var(--accent-50)] focus-visible:outline-none"
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-4 py-3 align-top text-[var(--gray-800)]",
                      col.align === "right"
                        ? "text-right tabular-nums"
                        : "text-left",
                      col.className
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
                {onRowClick && (
                  <td className="px-2 py-3 align-middle text-[var(--gray-400)]">
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards below 640px */}
      <div className="space-y-3 sm:hidden">
        {data.map((row) => (
          <div
            key={keyExtractor(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cn(
              "rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]",
              onRowClick &&
                "cursor-pointer transition-colors duration-150 hover:border-[var(--border-strong)]"
            )}
          >
            <div className="space-y-2.5">
              {columns.map((col) => (
                <div
                  key={col.key}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {col.header}
                  </span>
                  <div className="text-right text-[var(--gray-800)]">
                    {col.render(row)}
                  </div>
                </div>
              ))}
            </div>
            {onRowClick && (
              <div className="mt-3 flex items-center justify-end border-t border-[var(--border-default)] pt-2 text-xs font-medium text-[var(--accent-700)]">
                <span>View details</span>
                <ChevronRight className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
