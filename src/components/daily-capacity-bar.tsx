"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { DailyCapacitySummary } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Thanh đo dung lượng giờ làm tối đa trong ngày (Daily Capacity Bar — Chức năng 5, Task 10).
 * Bám sát giải phẫu `progress-indicators` của Qiaomu UI Learn (`role="progressbar"`, `aria-valuenow`).
 * Chuyển sang ĐỎ ngay khi vượt >100% công suất hoặc có task xếp đè lên lịch cố định.
 */
export function DailyCapacityBar({
  summary,
  compact = false,
  className,
}: {
  summary: DailyCapacitySummary;
  compact?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const hasOverlap = summary.overlaps.length > 0;
  const danger = summary.isOverloaded || hasOverlap;
  const warn = !danger && summary.utilizationPct >= 80;
  const usedHours = summary.blockedHours > 0 ? summary.blockedHours : summary.dueHours;
  const clamped = Math.min(100, Math.max(0, summary.utilizationPct));

  const barColor = danger
    ? "bg-red-600 dark:bg-red-500"
    : warn
      ? "bg-amber-500"
      : "bg-primary";

  if (compact) {
    return (
      <div className={cn("space-y-1", className)}>
        <div className="flex items-center justify-between gap-1 text-[10px] tabular-nums">
          <span
            className={cn(
              "font-semibold",
              danger
                ? "text-red-600 dark:text-red-400"
                : warn
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-muted-foreground",
            )}
          >
            {usedHours}h/{summary.availableHours}h
          </span>
          <span
            className={cn(
              "font-semibold",
              danger
                ? "text-red-600 dark:text-red-400"
                : warn
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-muted-foreground",
            )}
          >
            {summary.utilizationPct}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.utilizationPct}
          aria-label={t("p2.dailyCapacity")}
          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className={cn("h-full rounded-full transition-all duration-300", barColor)}
            style={{ width: `${clamped}%` }}
          />
        </div>
        {hasOverlap && (
          <p className="flex items-center gap-0.5 truncate text-[10px] font-medium text-red-600 dark:text-red-400">
            <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
            {t("p2.overlapShort")}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "min-w-0 rounded-xl border p-3.5",
        danger
          ? "border-red-200 bg-red-50/70 dark:border-red-900/70 dark:bg-red-950/35"
          : warn
            ? "border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/25"
            : "border-border bg-card",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
        <div className="flex items-center gap-2">
          {danger ? (
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-primary" />
          )}
          <span className="text-xs font-semibold uppercase tracking-wide text-foreground">
            {t("p2.dailyCapacity")}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs tabular-nums">
          {summary.fixedHours > 0 && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">
              {t("fixed.shortHours", { hours: summary.fixedHours })}
            </span>
          )}
          <span
            className={cn(
              "font-bold",
              danger
                ? "text-red-600 dark:text-red-400"
                : warn
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-foreground",
            )}
          >
            {usedHours}h / {summary.availableHours}h ({summary.utilizationPct}%)
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={summary.utilizationPct}
        aria-label={t("p2.dailyCapacity")}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn("h-full rounded-full transition-all duration-300", barColor)}
          style={{ width: `${clamped}%` }}
        />
      </div>

      {danger && (
        <p className="mt-2 text-xs font-medium text-red-700 dark:text-red-300">
          {hasOverlap
            ? t("p2.overlapBanner", {
                count: summary.overlaps.length,
                title: summary.overlaps[0].fixedTitle,
              })
            : t("p2.overloadBanner", {
                used: usedHours,
                cap: summary.availableHours,
              })}
        </p>
      )}
    </div>
  );
}
