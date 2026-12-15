"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarClock, Check, HelpCircle, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { addDays, daysUntil, validatePersonalDeadline } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Chức năng 4 (Task 7): Personal Deadline sớm hơn Official Deadline 1–2 ngày.
 * - Ràng buộc maxDate: Personal Deadline phải < Official Deadline ít nhất 1 ngày + Tooltip nhắc nhở.
 * - Hỏi xác nhận trước khi gán hàng loạt (khắc phục phản hồi Q6 lần 1).
 */
export default function PersonalDeadlinePage() {
  const { t, formatDate } = useI18n();
  const { toast } = useToast();
  const { hydrated, visibleTasks, upsertTask } = useTrackerApi();
  const [confirmBatchOpen, setConfirmBatchOpen] = useState(false);
  const [showRuleBanner, setShowRuleBanner] = useState(false);

  const activeTasks = useMemo(
    () =>
      visibleTasks
        .filter((task) => task.status !== "done" && Boolean(task.deadline))
        .sort((a, b) =>
          (a.personalDeadline || a.deadline).localeCompare(b.personalDeadline || b.deadline),
        ),
    [visibleTasks],
  );

  const withoutPersonal = useMemo(
    () => activeTasks.filter((task) => !task.personalDeadline),
    [activeTasks],
  );

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const handleSetSingle = (task: Task, nextDate: string) => {
    const check = validatePersonalDeadline(task.deadline, nextDate);
    if (!check.valid) {
      toast({
        title: t("p2.pdBeforeOfficialError"),
        description: `${t("pd.official")}: ${formatDate(task.deadline)}`,
        tone: "error",
      });
      return;
    }
    upsertTask({ ...task, personalDeadline: nextDate });
    toast({
      title: t("edit.saved"),
      description: `${task.title} → ${nextDate ? formatDate(nextDate) : "—"}`,
      tone: "success",
    });
  };

  const applyBatch = () => {
    withoutPersonal.forEach((task) => {
      upsertTask({ ...task, personalDeadline: addDays(task.deadline, -2) });
    });
    setConfirmBatchOpen(false);
    toast({
      title: t("p2.pdBatchDone", { n: withoutPersonal.length }),
      tone: "success",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personal Deadline · -1~2d"
        title={t("nav.personalDeadline")}
        description={t("pd.subtitle")}
        actions={
          withoutPersonal.length > 0 ? (
            <Button size="sm" onClick={() => setConfirmBatchOpen(true)}>
              <Sparkles className="h-4 w-4" />
              {t("pd.setAll")} ({withoutPersonal.length})
            </Button>
          ) : undefined
        }
      />

      <div className="bento-card p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
            <h2 className="text-sm font-bold text-foreground">
              {t("pd.list", { n: activeTasks.length })}
            </h2>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                type="button"
                onClick={() => setShowRuleBanner((prev) => !prev)}
                aria-expanded={showRuleBanner}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {t("p2.pdRuleShort")}
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs">{t("p2.pdTooltip")}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {showRuleBanner && (
          <div
            role="note"
            className="mb-4 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-amber-100"
          >
            {t("p2.pdTooltip")}
          </div>
        )}

        {activeTasks.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-muted-foreground">{t("pd.empty")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t("pd.emptyHint")}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeTasks.map((task) => {
              const hasPd = Boolean(task.personalDeadline);
              const left = hasPd ? daysUntil(task.personalDeadline) : null;
              const gap = hasPd ? daysUntil(task.deadline) - daysUntil(task.personalDeadline) : 0;
              const maxAllowed = addDays(task.deadline, -1);

              return (
                <div
                  key={task.id}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors",
                    left !== null && left <= 0
                      ? "border-red-200 bg-red-50/50 dark:border-red-900/70 dark:bg-red-950/30"
                      : left !== null && left <= 2
                        ? "border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/25"
                        : "border-border bg-background/50",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/tasks/detail?id=${task.id}`}
                        className="truncate text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {task.title}
                      </Link>
                      <StatusBadge status={task.status} />
                      {left !== null && (
                        <Badge
                          variant={left <= 0 ? "destructive" : "secondary"}
                          className="tabular-nums font-medium"
                        >
                          {left < 0
                            ? t("pd.overdue", { n: Math.abs(left) })
                            : left === 0
                              ? t("pd.today")
                              : t("pd.daysLeft", { n: left })}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums text-muted-foreground">
                      <span>
                        {t("pd.official")}:{" "}
                        <strong className="font-medium text-foreground">
                          {formatDate(task.deadline)}
                        </strong>
                      </span>
                      {gap > 0 && (
                        <span className="inline-flex items-center gap-1 font-medium text-primary">
                          <Check className="h-3 w-3" />
                          {t("pd.gap", { n: gap })}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Inline date picker with strict maxDate + quick -1d/-2d pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Input
                      type="date"
                      aria-label={t("pd.personal")}
                      value={task.personalDeadline}
                      max={maxAllowed}
                      onChange={(e) => handleSetSingle(task, e.target.value)}
                      className="h-8 w-36 text-xs"
                    />
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => handleSetSingle(task, addDays(task.deadline, -1))}
                    >
                      -1d
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => handleSetSingle(task, addDays(task.deadline, -2))}
                    >
                      -2d
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Hộp thoại xác nhận gán hàng loạt */}
      <Dialog open={confirmBatchOpen} onOpenChange={setConfirmBatchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("pd.setAll")}</DialogTitle>
            <DialogDescription>
              {t("p2.pdBatchConfirm", { n: withoutPersonal.length })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmBatchOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={applyBatch}>{t("p2.confirmAssign")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
