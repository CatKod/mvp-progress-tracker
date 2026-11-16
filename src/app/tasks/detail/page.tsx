"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Clock3, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ContextLinks } from "@/components/context-links";
import { StatusBadge } from "@/components/status-badge";
import { useTrackerApi } from "@/components/tracker-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  DIFFICULTIES,
  DIFFICULTY_BY_VALUE,
  IMPACTS,
  IMPACT_BY_VALUE,
  PROGRESS_STATUSES,
  QUADRANT_BY_VALUE,
} from "@/lib/types";
import { daysUntil, effectiveDeadline, isOverdue } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";

function Detail() {
  const { t, formatDate } = useI18n();
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id");
  const { hydrated, tasks, setTaskStatus, setTaskQuadrant, upsertTask, removeTask } =
    useTrackerApi();
  const [selectedId, setSelectedId] = useState<string>("");

  // Đồng bộ `?id=` với task đang chọn.
  useEffect(() => {
    if (queryId) setSelectedId(queryId);
  }, [queryId]);

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const task = tasks.find((x) => x.id === selectedId) ?? tasks.find((x) => x.id === queryId) ?? tasks[0];

  if (!task) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-sm text-muted-foreground">{t("detail.empty")}</p>
          <Link href="/" className="mt-2 inline-block text-sm text-primary hover:underline">
            {t("detail.backHome")}
          </Link>
        </CardContent>
      </Card>
    );
  }

  const d = daysUntil(effectiveDeadline(task));
  const quadrant = QUADRANT_BY_VALUE[task.quadrant];

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("common.back")}
      </Link>

      <PageHeader
        screenNo={13}
        title={task.title}
        description={task.detail}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => removeTask(task.id)}>
              {t("common.delete")}
            </Button>
            <Link
              href={`/tasks/new?edit=${task.id}`}
              className="inline-flex h-7 items-center rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground"
            >
              {t("common.edit")}
            </Link>
          </>
        }
      />

      {/* Chọn task */}
      <div className="flex flex-wrap gap-2">
        {tasks.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setSelectedId(x.id)}
            className={`max-w-56 truncate rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
              x.id === task.id
                ? "border-primary bg-primary/10 font-medium text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            {x.title}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("detail.info")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label={t("detail.feature")} value={task.feature} />
              <Field label={t("detail.subject")} value={task.subject || "—"} />
              <Field
                label={t("detail.deadline")}
                value={
                  <span className={isOverdue(task) ? "font-medium text-destructive" : ""}>
                    {formatDate(task.deadline)}
                  </span>
                }
                hint={
                  d >= 0
                    ? t("detail.daysLeft", { n: d })
                    : t("detail.daysOverdue", { n: Math.abs(d) })
                }
              />
              <Field
                label={t("detail.personalDeadline")}
                value={
                  task.personalDeadline ? formatDate(task.personalDeadline) : t("detail.personalDeadlineUnset")
                }
              />
              <Field label={t("detail.assignee")} value={task.assignee || "—"} />
              <Field label={t("detail.estimate")} value={`${task.estimateHours}h`} />
              <Field label={t("detail.difficulty")} value={t(DIFFICULTY_BY_VALUE[task.difficulty].labelKey)} />
              <Field label={t("detail.impact")} value={t(IMPACT_BY_VALUE[task.impact].labelKey)} />
              <Field
                label={t("detail.quadrant")}
                value={t(quadrant.labelKey)}
                hint={t(quadrant.hintKey)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("edit.notesMemo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                key={`issues-${task.id}`}
                aria-label={t("detail.notes")}
                defaultValue={task.issues}
                placeholder={t("detail.notesPlaceholder")}
                rows={3}
                onBlur={(e) => upsertTask({ ...task, issues: e.target.value })}
              />
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t("detail.memo")}
              </p>
              <Textarea
                key={`memo-${task.id}`}
                aria-label={t("detail.memo")}
                defaultValue={task.memo}
                placeholder={t("detail.memoPlaceholder")}
                rows={2}
                onBlur={(e) => upsertTask({ ...task, memo: e.target.value })}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("detail.status")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {PROGRESS_STATUSES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setTaskStatus(task.id, s.value)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors ${
                    task.status === s.value
                      ? "border-primary bg-primary/10 font-medium text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <span>{t(s.labelKey)}</span>
                  <StatusBadge status={s.value} />
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("detail.quadrant")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.values(QUADRANT_BY_VALUE).map((q) => (
                <button
                  key={q.value}
                  type="button"
                  onClick={() => setTaskQuadrant(task.id, q.value)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                    task.quadrant === q.value
                      ? "border-primary bg-primary/10 font-medium text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <span>{t(q.labelKey)}</span>
                  <span className="text-xs text-muted-foreground">{t(q.hintKey)}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("detail.blocks")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {task.blocks.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("detail.blocksEmpty")}</p>
              )}
              {task.blocks.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center gap-2 rounded-lg bg-muted px-2.5 py-1.5 text-xs text-foreground"
                >
                  <Clock3 className="h-3 w-3 text-muted-foreground" />
                  {formatDate(b.date)} ・ {b.startHour}:00 +{b.durationHours}h
                </div>
              ))}
              <Link href="/week" className="inline-block text-xs text-primary hover:underline">
                {t("detail.schedule")} →
              </Link>
            </CardContent>
          </Card>

          {task.issues && (
            <Card className="border-red-200 bg-red-50/50">
              <CardContent className="flex gap-2 pt-4 text-sm text-red-800">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                {task.issues}
              </CardContent>
            </Card>
          )}
        </div>

        <ContextLinks route="/tasks/detail" />
      </div>
    </div>
  );
}

export default function TaskDetailPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <Detail />
    </Suspense>
  );
}

function Field({
  label,
  value,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm text-foreground">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
