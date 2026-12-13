import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface PageHeaderProps {
  title: string;
  description?: string;
  contextBadge?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  contextBadge,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-3 sm:flex-row sm:items-center",
        className
      )}
    >
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--foreground)]">
            {title}
          </h1>
          {contextBadge && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)]/25 bg-[var(--accent-soft)]/70 px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
              />
              {contextBadge}
            </span>
          )}
        </div>
        {description && (
          <p className="text-[13px] leading-snug text-[var(--muted-foreground)]">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
