"use client";

import Link from "next/link";
import { CalendarClock, Clock3, Hourglass, TriangleAlert, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { QUADRANT_BY_VALUE } from "@/lib/types";
import type { Task } from "@/lib/types";
import { daysUntil, effectiveDeadline } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Thẻ Task thiết kế lại — hiển thị rõ cả Personal Deadline lẫn Official Deadline. */
export function TaskCard({
  task,
  href,
  onOpen,
  showQuadrant = false,
  hasConflict = false,
}: {
  task: Task;
  href?: string;
  onOpen?: (task: Task) => void;
  showQuadrant?: boolean;
  hasConflict?: boolean;
}) {
  const { t, formatDate } = useI18n();
  const effDays = daysUntil(effectiveDeadline(task));
  const overdue = effDays < 0 && task.status !== "done";
  const pdUrgent =
    Boolean(task.personalDeadline) &&
    task.status !== "done" &&
    daysUntil(task.personalDeadline) <= 1;
  const quadrant = QUADRANT_BY_VALUE[task.quadrant];

  const body = (
    <div className="p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className={cn("h-2 w-2 shrink-0 rounded-full", quadrant.accentClass)} />
            <p className="truncate text-sm font-semibold leading-snug text-foreground">
              {task.title}
            </p>
          </div>
          {task.subject && (
            <p className="mt-0.5 truncate pl-3.5 text-xs text-muted-foreground">{task.subject}</p>
          )}
        </div>
        <StatusBadge status={task.status} className="shrink-0" />
      </div>

      {/* Badges: Quadrant + Personal Deadline + Conflict */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {showQuadrant && (
          <Badge variant="outline" className={cn("text-[11px] font-medium", quadrant.badgeClass)}>
            {t(quadrant.labelKey)}
          </Badge>
        )}
        {hasConflict && (
          <Badge
            variant="destructive"
            className="gap-1 text-[11px] font-semibold"
          >
            <TriangleAlert className="h-3 w-3" />
            {t("alerts.sameDay")}
          </Badge>
        )}
        {task.personalDeadline && (
          <Badge
            variant="outline"
            className={cn(
              "gap-1 text-[11px] tabular-nums",
              pdUrgent
                ? "border-amber-300 bg-amber-50 font-semibold text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                : "border-border bg-muted/60 font-normal text-muted-foreground",
            )}
          >
            <CalendarClock className="h-3 w-3" />
            {t("pd.personal")}: {formatDate(task.personalDeadline)}
          </Badge>
        )}
      </div>

      {/* Footer metadata */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/60 pt-2 text-xs text-muted-foreground">
        <span
          className={cn(
            "inline-flex items-center gap-1 tabular-nums",
            overdue && "font-semibold text-red-600 dark:text-red-400",
          )}
        >
          <Clock3 className="h-3 w-3" />
          {overdue ? `${t("common.overdue")} ` : ""}
          {formatDate(task.deadline)}
        </span>
        <span className="inline-flex items-center gap-1 font-medium tabular-nums text-foreground/80">
          <Hourglass className="h-3 w-3 text-muted-foreground" />
          {task.estimateHours}
          {t("common.hoursShort")}
        </span>
        {task.scope === "group" && task.assignee && (
          <span className="inline-flex items-center gap-1 truncate">
            <User className="h-3 w-3" />
            {task.assignee}
          </span>
        )}
      </div>

      {task.issues && (
        <p className="mt-2 line-clamp-2 rounded-lg bg-red-500/10 px-2.5 py-1.5 text-xs text-red-700 dark:text-red-300">
          {task.issues}
        </p>
      )}
    </div>
  );

  const cardClass = cn(
    "bento-card block transition-all hover:border-primary/45 hover:shadow-sm",
    hasConflict && "border-red-300/80 dark:border-red-900/70",
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          cardClass,
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        )}
      >
        {body}
      </Link>
    );
  }

  return (
    <div
      className={cn(cardClass, onOpen && "cursor-pointer")}
      onClick={() => onOpen?.(task)}
    >
      {body}
    </div>
  );
}
