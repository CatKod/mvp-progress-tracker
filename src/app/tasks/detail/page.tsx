"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarClock, Clock3, Pencil, Trash2, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  DIFFICULTY_BY_VALUE,
  IMPACT_BY_VALUE,
  PROGRESS_STATUSES,
  QUADRANT_BY_VALUE,
} from "@/lib/types";
import { daysUntil, effectiveDeadline, formatExtendedHour, isOverdue } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";

function Detail() {
  const router = useRouter();
  const { t, formatDate } = useI18n();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id");
  const { hydrated, tasks, setTaskStatus, setTaskQuadrant, upsertTask, removeTask } =
    useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const task =
    tasks.find((x) => x.id === queryId) ??
    tasks[0];

  if (!task) {
    return (
      <div className="bento-card py-14 text-center">
        <p className="text-sm text-muted-foreground">{t("detail.empty")}</p>
        <Link href="/" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
          {t("detail.backHome")}
        </Link>
      </div>
    );
  }

  const d = daysUntil(effectiveDeadline(task));
  const quadrant = QUADRANT_BY_VALUE[task.quadrant];

  return (
    <div className="space-y-6">
      <Link
        href="/board"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("common.back")}
      </Link>

      <PageHeader
        eyebrow={task.scope === "group" ? t("p2.modeGroup") : t("p2.modePersonal")}
        title={task.title}
        description={task.detail || task.subject}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive"
              onClick={() => {
                removeTask(task.id);
                toast({ title: t("common.delete"), description: task.title, tone: "default" });
                router.push("/board");
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("common.delete")}
            </Button>
            <Link
              href={`/tasks/new?edit=${task.id}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground"
            >
              <Pencil className="h-3.5 w-3.5" />
              {t("common.edit")}
            </Link>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="bento-card grid gap-4 p-5 sm:grid-cols-2">
            <Field label={t("detail.subject")} value={task.subject || "—"} />
            <Field label={t("detail.estimate")} value={`${task.estimateHours}h`} />
            <Field
              label={t("detail.deadline")}
              value={
                <span className={isOverdue(task) ? "font-bold text-destructive" : "font-semibold"}>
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
                task.personalDeadline ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {formatDate(task.personalDeadline)}
                  </span>
                ) : (
                  t("detail.personalDeadlineUnset")
                )
              }
            />
            <Field label={t("detail.difficulty")} value={t(DIFFICULTY_BY_VALUE[task.difficulty].labelKey)} />
            <Field label={t("detail.impact")} value={t(IMPACT_BY_VALUE[task.impact].labelKey)} />
            <Field
              label={t("detail.quadrant")}
              value={t(quadrant.labelKey)}
              hint={t(quadrant.hintKey)}
            />
            {task.scope === "group" && (
              <Field label={t("detail.assignee")} value={task.assignee || "—"} />
            )}
          </div>

          <div className="bento-card space-y-3 p-5">
            <h2 className="text-sm font-bold text-foreground">{t("edit.notesMemo")}</h2>
            <Textarea
              key={`issues-${task.id}`}
              aria-label={t("detail.notes")}
              defaultValue={task.issues}
              placeholder={t("detail.notesPlaceholder")}
              rows={3}
              onBlur={(e) => upsertTask({ ...task, issues: e.target.value })}
            />
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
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
          </div>
        </div>

        <div className="space-y-5">
          <div className="bento-card space-y-2 p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("detail.status")}
            </h3>
            {PROGRESS_STATUSES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setTaskStatus(task.id, s.value)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  task.status === s.value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background/60 text-muted-foreground hover:bg-muted"
                }`}
              >
                <span>{t(s.labelKey)}</span>
                <span aria-hidden="true">
                  <StatusBadge status={s.value} />
                </span>
              </button>
            ))}
          </div>

          <div className="bento-card space-y-2 p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("detail.quadrant")}
            </h3>
            {Object.values(QUADRANT_BY_VALUE).map((q) => (
              <button
                key={q.value}
                type="button"
                onClick={() => setTaskQuadrant(task.id, q.value)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                  task.quadrant === q.value
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background/60 text-muted-foreground hover:bg-muted"
                }`}
              >
                <span className="min-w-0 flex-1">{t(q.labelKey)}</span>
                <span className="shrink-0 text-[11px] opacity-75">{t(q.hintKey)}</span>
              </button>
            ))}
          </div>

          <div className="bento-card space-y-2 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("detail.blocks")}
            </h3>
            {task.blocks.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("detail.blocksEmpty")}</p>
            ) : (
              task.blocks.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center gap-2 rounded-lg bg-muted/70 px-2.5 py-1.5 text-xs tabular-nums text-foreground"
                >
                  <Clock3 className="h-3.5 w-3.5 text-muted-foreground" />
                  {formatDate(b.date)} · {formatExtendedHour(b.startHour)} (+{b.durationHours}h)
                </div>
              ))
            )}
            <Link href="/week" className="inline-block pt-1 text-xs font-semibold text-primary hover:underline">
              {t("detail.schedule")} →
            </Link>
          </div>

          {task.issues && (
            <div className="flex gap-2 rounded-2xl border border-red-200 bg-red-50/70 p-4 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              {task.issues}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TaskDetailPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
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
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-sm text-foreground">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
