"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CalendarClock, Check, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { addDays, daysUntil } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import type { Task } from "@/lib/types";

/**
 * Màn 15 — Personal Deadline.
 * Hạn nộp riêng luôn sớm hơn deadline chính thức 1–2 ngày.
 * Đây là màn "nhắc việc" nền tảng cho Trung tâm Thông báo (màn 20).
 */
export default function PersonalDeadlinePage() {
  const { t, formatDate } = useI18n();
  const { hydrated, visibleTasks, upsertTask } = useTrackerApi();

  const withPersonal = useMemo(
    () =>
      visibleTasks
        .filter((task) => !!task.personalDeadline)
        .sort((a, b) => a.personalDeadline!.localeCompare(b.personalDeadline!)),
    [visibleTasks],
  );

  const withoutPersonal = useMemo(
    () => visibleTasks.filter((task) => !task.personalDeadline && !!task.deadline),
    [visibleTasks],
  );

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  /** Đặt hạn nộp riêng = deadline − 2 ngày cho mọi task chưa có. */
  const setAll = () => {
    withoutPersonal.forEach((task) => {
      upsertTask({ ...toDraft(task), personalDeadline: addDays(task.deadline, -2) });
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={15}
        title={t("nav.personalDeadline")}
        description={t("pd.subtitle")}
        actions={
          withoutPersonal.length > 0 ? (
            <Button size="sm" onClick={setAll}>
              <Sparkles className="h-4 w-4" />
              {t("pd.setAll")} ({withoutPersonal.length})
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardContent className="pt-4">
          <div className="mb-3 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium text-foreground">
              {t("pd.list", { n: withPersonal.length })}
            </p>
          </div>

          {withPersonal.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground">{t("pd.empty")}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t("pd.emptyHint")}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {withPersonal.map((task) => (
                <PersonalRow key={task.id} task={task} formatDate={formatDate} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {withoutPersonal.length > 0 && (
        <p className="text-xs text-muted-foreground">{t("pd.remindBasis")}</p>
      )}
    </div>
  );
}

function PersonalRow({
  task,
  formatDate,
}: {
  task: Task;
  formatDate: (iso: string) => string;
}) {
  const { t } = useI18n();
  const gap = daysUntil(task.personalDeadline!) - daysUntil(task.deadline);
  const left = daysUntil(task.personalDeadline!);

  return (
    <Link
      href={`/tasks/detail?id=${task.id}`}
      className="flex flex-wrap items-center gap-3 rounded-lg border border-border px-3 py-2.5 transition-colors hover:bg-muted/60"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">{task.title}</span>
          <StatusBadge status={task.status} />
          {left < 0 ? (
            <Badge variant="destructive" className="font-normal">
              {t("pd.overdue", { n: Math.abs(left) })}
            </Badge>
          ) : left === 0 ? (
            <Badge variant="destructive" className="font-normal">
              {t("pd.today")}
            </Badge>
          ) : (
            <Badge variant="secondary" className="font-normal">
              {t("pd.daysLeft", { n: left })}
            </Badge>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>
            {t("pd.personal")}:{" "}
            <span className="font-medium text-foreground">
              {formatDate(task.personalDeadline!)}
            </span>
          </span>
          <span>
            {t("pd.official")}: {formatDate(task.deadline)}
          </span>
          {gap > 0 && (
            <span className="inline-flex items-center gap-1 text-primary">
              <Check className="h-3 w-3" />
              {t("pd.gap", { n: gap })}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/** Chuyển Task → TaskDraft để upsertTask không làm mất field nào. */
function toDraft(task: Task) {
  return {
    id: task.id,
    feature: task.feature,
    title: task.title,
    subject: task.subject,
    detail: task.detail,
    deadline: task.deadline,
    assignee: task.assignee,
    difficulty: task.difficulty,
    impact: task.impact,
    quadrant: task.quadrant,
    estimateHours: task.estimateHours,
    status: task.status,
    issues: task.issues,
    memo: task.memo,
    category: task.category,
    blocks: task.blocks,
  };
}
