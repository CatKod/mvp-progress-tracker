"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Bento KPI Tile dùng chung — tương phản rõ, số liệu tabular-nums. */
export function StatCard({
  label,
  value,
  hint,
  tone = "default",
  icon,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "good" | "warn" | "bad";
  icon?: ReactNode;
  className?: string;
}) {
  const toneClass = {
    default: "text-foreground",
    good: "text-emerald-600 dark:text-emerald-400",
    warn: "text-amber-600 dark:text-amber-400",
    bad: "text-red-600 dark:text-red-400",
  }[tone];

  const iconClass = {
    default: "bg-primary/10 text-primary",
    good: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    warn: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    bad: "bg-red-500/12 text-red-600 dark:text-red-400",
  }[tone];

  const borderTone = {
    default: "border-border/90",
    good: "border-emerald-200/70 dark:border-emerald-900/50",
    warn: "border-amber-200/80 dark:border-amber-900/50",
    bad: "border-red-200/90 dark:border-red-900/60",
  }[tone];

  return (
    <div className={cn("bento-card p-4", borderTone, className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase leading-snug tracking-wider text-muted-foreground">
          {label}
        </p>
        {icon && (
          <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl", iconClass)}>
            {icon}
          </div>
        )}
      </div>
      <p className={cn("mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl", toneClass)}>
        {value}
      </p>
      {hint && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
