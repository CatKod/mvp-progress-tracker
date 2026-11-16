"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ListTodo,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/page-header";
import { ContextLinks } from "@/components/context-links";
import { NextStepCard } from "@/components/next-step-card";
import { StatCard } from "@/components/stat-card";
import { TaskCard } from "@/components/task-card";
import { StatusBadge } from "@/components/status-badge";
import { useTrackerApi } from "@/components/tracker-provider";
import { daysUntil, effectiveDeadline, weekDays, weekdayLabel } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import { useDomainMessages } from "@/lib/i18n/messages";

export default function HomePage() {
  const { t, formatDate, locale } = useI18n();
  const { priorityReason } = useDomainMessages();
  const {
    hydrated,
    visibleTasks,
    overall,
    priority,
    conflicts,
    weekStart,
    shiftWeek,
    members,
    profile,
  } = useTrackerApi();

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  const days = weekDays(weekStart);
  const todayIso = new Date().toISOString().slice(0, 10);
  const topPriority = priority.slice(0, 3);
  const dueSoon = visibleTasks
    .filter((t) => t.status !== "done")
    .map((t) => ({ t, d: daysUntil(effectiveDeadline(t)) }))
    .filter(({ d }) => d <= 7)
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={6}
        title={t("dashboard.title")}
        description={
          profile.fullName
            ? `${t("dash.greeting", { name: profile.fullName })} — ${t("dash.subtitle")}`
            : `${t("dash.greetingDefault")} — ${t("dash.subtitle")}`
        }
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => shiftWeek(-1)}>
              {t("common.weekPrev")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => shiftWeek(1)}>
              {t("common.weekNext")}
            </Button>
            <Link
              href="/tasks/new"
              className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground"
            >
              <ListTodo className="h-3.5 w-3.5" />
              {t("dash.addTask")}
            </Link>
          </>
        }
      />

      {/* Bước tiếp theo — gợi ý duy nhất, đúng việc cần làm tiếp theo */}
      <NextStepCard />

      {/* Tuần đang xem */}
      <div className="flex flex-wrap gap-1.5">
        {days.map((d) => (
          <div
            key={d}
            className={`flex min-w-16 flex-col items-center rounded-lg border px-2.5 py-1.5 ${
              d === todayIso
                ? "border-primary bg-primary/10"
                : "border-border bg-card"
            }`}
          >
            <span className="text-[11px] font-medium text-muted-foreground">
              {weekdayLabel(d, locale)}
            </span>
            <span className="text-sm font-semibold tabular-nums text-foreground">
              {formatDate(d)}
            </span>
          </div>
        ))}
      </div>

      {/* Số liệu tổng quan */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("dash.progress")}
          value={`${Math.round(overall.progress * 100)}%`}
          hint={t("dash.progressHint", {
            done: overall.done,
            total: overall.totalTasks,
          })}
          tone={overall.progress >= 0.7 ? "good" : "default"}
          icon={<Target className="h-4 w-4" />}
        />
        <StatCard
          label={t("dash.estimate")}
          value={`${overall.estimateTotal}${t("common.hoursShort")}`}
          hint={t("dash.estimateHint", {
            pct: Math.round(overall.utilization * 100),
            members: members.length,
          })}
          tone={overall.utilization > 1 ? "bad" : "default"}
          icon={<Clock3 className="h-4 w-4" />}
        />
        <StatCard
          label={t("dash.overdue")}
          value={overall.overdue}
          hint={overall.overdue ? t("dash.overdueSome") : t("dash.overdueNone")}
          tone={overall.overdue > 0 ? "bad" : "good"}
          icon={<AlertTriangle className="h-4 w-4" />}
        />
        <StatCard
          label={t("dash.conflicts")}
          value={conflicts.length}
          hint={t("dash.conflictsHint", { blocked: overall.blocked })}
          tone={conflicts.length > 0 ? "warn" : "good"}
          icon={<CalendarDays className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top 3 ưu tiên */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-primary" />
              {t("dash.top3")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topPriority.length === 0 && (
              <p className="text-sm text-muted-foreground">{t("dash.top3Empty")}</p>
            )}
            {topPriority.map((p, idx) => (
              <div key={p.task.id} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/tasks/detail?id=${p.task.id}`}
                      className="truncate text-sm font-medium text-foreground hover:text-primary"
                    >
                      {p.task.title}
                    </Link>
                    <StatusBadge status={p.task.status} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {priorityReason(p.reason)} ・ {t("dash.priorityScore", { score: p.score })}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Deadline sắp tới */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock3 className="h-4 w-4 text-primary" />
              {t("dash.dueSoon")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {dueSoon.length === 0 && (
              <p className="text-sm text-muted-foreground">{t("dash.dueSoonEmpty")}</p>
            )}
            {dueSoon.map(({ t: task, d }) => (
              <div key={task.id} className="flex items-center justify-between gap-2">
                <Link
                  href={`/tasks/detail?id=${task.id}`}
                  className="min-w-0 flex-1 truncate text-sm text-foreground hover:text-primary"
                >
                  {task.title}
                </Link>
                <Badge
                  variant="outline"
                  className={
                    d < 0
                      ? "border-red-200 bg-red-50 text-red-700"
                      : d <= 2
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-border bg-muted text-muted-foreground"
                  }
                >
                  {d < 0
                    ? `${t("common.overdue")} ${Math.abs(d)}${t("common.days")}`
                    : `${d} ${t("common.days")}`}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Ngân sách thời gian tuần */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            {t("dash.budget")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
              <span>{t("dash.budgetWeek")}</span>
              <span className="tabular-nums">
                {overall.estimateTotal}h / {overall.capacityTotal}h
              </span>
            </div>
            <Progress
              value={Math.min(100, Math.round(overall.utilization * 100))}
              className="h-2"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
              <span>{t("dash.budgetProgress")}</span>
              <span className="tabular-nums">{Math.round(overall.progress * 100)}%</span>
            </div>
            <Progress value={Math.round(overall.progress * 100)} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Task khác */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">{t("dash.allTasks")}</h2>
          <Link
            href="/board"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            {t("dash.viewBoard")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTasks.slice(0, 6).map((task) => (
            <TaskCard key={task.id} task={task} href={`/tasks/detail?id=${task.id}`} showQuadrant />
          ))}
        </div>
      </div>

      <ContextLinks route="/" />
    </div>
  );
}
