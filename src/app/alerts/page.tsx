"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { FixedScheduleDialog } from "@/components/fixed-schedule-dialog";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { addDays } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import { useDomainMessages } from "@/lib/i18n/messages";
import type { ConflictAlert } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Chức năng 2 (Task 6): Hệ thống cảnh báo đỏ tự động:
 * - Trùng ngày deadline (`same_day`) + tổng giờ làm
 * - Sát hạn (`too_close`)
 * - Quá tải quỹ giờ rảnh ngày (`daily_overload`)
 * - Xếp đè lên lịch học / ca làm cố định (`fixed_overlap`)
 */
export default function AlertsPage() {
  const { t, formatDate } = useI18n();
  const { conflictMessage } = useDomainMessages();
  const { toast } = useToast();
  const { hydrated, conflicts, visibleTasks, fixedSchedule, upsertTask } = useTrackerApi();
  const [fixedOpen, setFixedOpen] = useState(false);

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const byId = (id: string) => visibleTasks.find((task) => task.id === id);

  const sameDayCount = conflicts.filter((c) => c.kind === "same_day").length;
  const overlapCount = conflicts.filter((c) => c.kind === "fixed_overlap").length;
  const overloadCount = conflicts.filter((c) => c.kind === "daily_overload").length;

  const shiftPersonalEarlier = (alert: ConflictAlert) => {
    let updated = 0;
    for (const id of alert.taskIds) {
      const task = byId(id);
      if (!task || !task.deadline) continue;
      upsertTask({ ...task, personalDeadline: addDays(task.deadline, -2) });
      updated += 1;
    }
    toast({
      title: t("p2.pdBatchDone", { n: updated }),
      tone: "success",
    });
  };

  const badgeMeta = (kind: ConflictAlert["kind"]) => {
    switch (kind) {
      case "fixed_overlap":
        return {
          label: t("p2.alertFixedOverlap"),
          border: "border-red-300 dark:border-red-900",
          bg: "bg-red-50/60 dark:bg-red-950/35",
          pill: "bg-red-600 text-white border-red-600",
        };
      case "same_day":
        return {
          label: t("alerts.sameDay"),
          border: "border-red-300 dark:border-red-900",
          bg: "bg-red-50/50 dark:bg-red-950/30",
          pill: "bg-red-600 text-white border-red-600",
        };
      case "daily_overload":
        return {
          label: t("p2.alertDailyOverload"),
          border: "border-red-200 dark:border-red-900/80",
          bg: "bg-red-50/35 dark:bg-red-950/25",
          pill: "border-red-300 bg-red-100 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300",
        };
      default:
        return {
          label: t("alerts.tooClose"),
          border: "border-amber-200 dark:border-amber-900/70",
          bg: "bg-amber-50/40 dark:bg-amber-950/20",
          pill: "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300",
        };
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Conflict & Overload Radar"
        title={t("nav.alerts")}
        description={t("p2.alertsSubtitle")}
        actions={
          <Button variant="outline" size="sm" onClick={() => setFixedOpen(true)}>
            <CalendarClock className="h-3.5 w-3.5" />
            {t("fixed.manageBtn")} ({fixedSchedule.length})
          </Button>
        }
      />

      {/* KPI Summary */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <StatCard
          label={t("alerts.sameDay")}
          value={sameDayCount}
          tone={sameDayCount > 0 ? "bad" : "good"}
          icon={<CircleAlert className="h-4 w-4" />}
        />
        <StatCard
          label={t("p2.alertFixedOverlap")}
          value={overlapCount}
          tone={overlapCount > 0 ? "bad" : "good"}
          icon={<AlertTriangle className="h-4 w-4" />}
        />
        <StatCard
          label={t("p2.alertDailyOverload")}
          value={overloadCount}
          tone={overloadCount > 0 ? "warn" : "good"}
          icon={<Clock3 className="h-4 w-4" />}
        />
      </div>

      {conflicts.length === 0 ? (
        <div className="bento-card flex flex-col items-center py-14 text-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
          <p className="mt-3 text-sm font-semibold text-foreground">{t("alerts.empty")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {conflicts.map((c) => {
            const meta = badgeMeta(c.kind);
            const isCritical = c.kind !== "too_close";
            return (
              <div
                key={c.id}
                className={cn("bento-card p-4", meta.border, meta.bg)}
              >
                <div className="flex items-start gap-3">
                  <CircleAlert
                    className={cn(
                      "mt-0.5 h-5 w-5 shrink-0",
                      isCritical ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400",
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground">{conflictMessage(c)}</p>
                      <Badge variant="outline" className={cn("text-[11px] font-semibold", meta.pill)}>
                        {meta.label}
                      </Badge>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {c.taskIds.map((id) => {
                        const task = byId(id);
                        if (!task) return null;
                        return (
                          <Link
                            key={id}
                            href={`/tasks/detail?id=${id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary"
                          >
                            <span>{task.title}</span>
                            <span className="tabular-nums text-muted-foreground">
                              · {task.estimateHours}h
                            </span>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                      <p className="text-xs tabular-nums text-muted-foreground">
                        {t("alerts.totalLoad", {
                          hours: c.totalHours,
                          date: formatDate(c.date),
                        })}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {(c.kind === "same_day" || c.kind === "too_close") && (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => shiftPersonalEarlier(c)}
                          >
                            <Sparkles className="h-3 w-3" />
                            {t("p2.alertSetPersonalBtn")}
                          </Button>
                        )}
                        <Link
                          href={`/week?day=${c.date}`}
                          className="inline-flex h-7 items-center gap-1 rounded-lg bg-card px-2.5 text-xs font-semibold text-primary ring-1 ring-border hover:bg-muted"
                        >
                          <CalendarDays className="h-3.5 w-3.5" />
                          {t("p2.alertOpenWeekBtn")}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <FixedScheduleDialog open={fixedOpen} onOpenChange={setFixedOpen} />
    </div>
  );
}
