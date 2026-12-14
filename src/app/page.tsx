"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  Check,
  Clock3,
  Database,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { NextStepCard } from "@/components/next-step-card";
import { StatCard } from "@/components/stat-card";
import { TaskCard } from "@/components/task-card";
import { DailyCapacityBar } from "@/components/daily-capacity-bar";
import { QuickTaskDialog } from "@/components/quick-task-dialog";
import { FixedScheduleDialog } from "@/components/fixed-schedule-dialog";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import {
  daysUntil,
  effectiveDeadline,
  sortAndFilterTasks,
  weekDays,
  weekdayLabel,
} from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import { QUADRANT_BY_VALUE } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Trang chủ — Bento Grid Dashboard (Chức năng 1 — Task 4).
 * - Mặc định ẩn dữ liệu mẫu cho người dùng mới (Empty State rõ ràng + nút nạp dữ liệu mẫu).
 * - Hiển thị 3 việc ưu tiên hôm nay, cảnh báo đỏ trùng hạn, dải 7 ngày kèm Daily Capacity Bar.
 */
export default function HomePage() {
  const { t, formatDate, locale } = useI18n();
  const { toast } = useToast();
  const {
    hydrated,
    visibleTasks,
    overall,
    conflicts,
    dailyCapacities,
    weekStart,
    shiftWeek,
    profile,
    workspaceMode,
    fixedSchedule,
    setTaskStatus,
    loadSampleData,
  } = useTrackerApi();

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [fixedOpen, setFixedOpen] = useState(false);

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <div className="h-9 w-64 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  const days = weekDays(weekStart);
  const todayIso = new Date().toISOString().slice(0, 10);
  const conflictTaskIds = new Set(conflicts.flatMap((c) => c.taskIds));
  const top3 = sortAndFilterTasks(
    visibleTasks.filter((task) => task.status !== "done"),
    { sortBy: "priority" },
  ).slice(0, 3);

  const dueSoon = visibleTasks
    .filter((task) => task.status !== "done")
    .map((task) => ({ task, d: daysUntil(effectiveDeadline(task)) }))
    .filter(({ d }) => d <= 7)
    .sort((a, b) => a.d - b.d)
    .slice(0, 5);

  const pct = Math.round(overall.progress * 100);
  const ringRadius = 16;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (pct / 100) * ringCirc;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          workspaceMode === "personal" ? t("p2.modePersonal") : t("p2.modeGroup")
        }
        title={t("dashboard.title")}
        description={
          profile.fullName
            ? `${t("dash.greeting", { name: profile.fullName })} — ${t("dash.subtitle")}`
            : `${t("dash.greetingDefault")} — ${t("dash.subtitle")}`
        }
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setFixedOpen(true)}>
              <CalendarClock className="h-3.5 w-3.5" />
              {t("fixed.manageBtn")} ({fixedSchedule.length})
            </Button>
            <Button variant="outline" size="sm" onClick={() => shiftWeek(-1)}>
              {t("common.weekPrev")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => shiftWeek(1)}>
              {t("common.weekNext")}
            </Button>
            <Button size="sm" onClick={() => setQuickAddOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              {t("dash.addTask")}
            </Button>
          </>
        }
      />

      {/* Empty State cho tài khoản mới (ẩn dữ liệu mẫu mặc định theo Phase 2 Task 1) */}
      {visibleTasks.length === 0 ? (
        <div className="bento-card flex flex-col items-center px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
            <Sparkles className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-foreground">{t("p2.emptyDashboardTitle")}</h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("p2.emptyDashboardSubtitle")}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button onClick={() => setQuickAddOpen(true)} className="gap-1.5 rounded-xl">
              <Plus className="h-4 w-4" />
              {t("p2.createFirstTask")}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                loadSampleData(locale);
                toast({ title: t("p2.sampleLoadedToast"), tone: "success" });
              }}
              className="gap-1.5 rounded-xl"
            >
              <Database className="h-4 w-4" />
              {t("p2.loadSampleBtn")}
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Next Step / Red Conflict Callout */}
          <NextStepCard />

          {/* 4-Column Bento KPI Grid */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {/* KPI 1: Tiến độ với SVG Progress Ring */}
            <div className="bento-card flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("dash.progress")}
                </p>
                <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-foreground sm:text-3xl">
                  {pct}%
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("dash.progressHint", { done: overall.done, total: overall.totalTasks })}
                </p>
              </div>
              <svg
                width="44"
                height="44"
                viewBox="0 0 44 44"
                className="shrink-0 -rotate-90"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t("dash.progress")}
              >
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-muted"
                />
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="text-primary transition-all duration-300"
                />
              </svg>
            </div>

            <StatCard
              label={t("dash.estimate")}
              value={`${overall.estimateTotal}${t("common.hoursShort")}`}
              hint={t("p2.capacityWeekHint", {
                cap: overall.capacityTotal,
                fixed: overall.weeklyFixedHours,
              })}
              tone={overall.utilization > 1 ? "bad" : overall.utilization >= 0.85 ? "warn" : "default"}
              icon={<Clock3 className="h-4 w-4" />}
            />

            <StatCard
              label={t("dash.conflicts")}
              value={conflicts.length}
              hint={conflicts.length > 0 ? t("p2.conflictsNeedAction") : t("alerts.empty")}
              tone={conflicts.length > 0 ? "bad" : "good"}
              icon={<AlertTriangle className="h-4 w-4" />}
            />

            <StatCard
              label={t("nav.personalDeadline")}
              value={overall.personalDueSoon}
              hint={t("p2.personalSoonHint")}
              tone={overall.personalDueSoon > 0 ? "warn" : "good"}
              icon={<CalendarClock className="h-4 w-4" />}
            />
          </div>

          {/* 7-Day Week Overview Strip with Mini Daily Capacity Bars */}
          <div className="bento-card p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">{t("p2.weekStripTitle")}</h2>
              </div>
              <Link
                href="/week"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                {t("nav.week")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {days.map((d) => {
                const summary = dailyCapacities[d];
                const isToday = d === todayIso;
                const isDanger = summary && (summary.isOverloaded || summary.overlaps.length > 0);
                return (
                  <Link
                    key={d}
                    href={`/week?day=${d}`}
                    className={cn(
                      "flex flex-col justify-between rounded-xl border p-2.5 transition-all hover:border-primary/50",
                      isDanger
                        ? "border-red-300 bg-red-50/50 dark:border-red-900/70 dark:bg-red-950/30"
                        : isToday
                          ? "border-primary bg-primary/[0.06]"
                          : "border-border/80 bg-background/60",
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={cn(
                          "text-xs font-bold",
                          isToday ? "text-primary" : "text-foreground",
                        )}
                      >
                        {weekdayLabel(d, locale)}
                      </span>
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {formatDate(d).slice(0, 5)}
                      </span>
                    </div>
                    {summary && <DailyCapacityBar summary={summary} compact />}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Asymmetric Bento: Top 3 Focus Today (2 cols) + Due Soon (1 col) */}
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="bento-card p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="h-4.5 w-4.5 text-primary" />
                  <h2 className="text-base font-bold text-foreground">{t("p2.top3TodayTitle")}</h2>
                </div>
                <Link
                  href="/board"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  {t("dash.viewBoard")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {top3.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  {t("dash.top3Empty")}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {top3.map((task, idx) => {
                    const q = QUADRANT_BY_VALUE[task.quadrant];
                    const hasConflict = conflictTaskIds.has(task.id);
                    return (
                      <div
                        key={task.id}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border p-3 transition-colors",
                          hasConflict
                            ? "border-red-200 bg-red-50/40 dark:border-red-900/60 dark:bg-red-950/25"
                            : "border-border/80 bg-background/50 hover:bg-muted/40",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setTaskStatus(task.id, "done");
                            toast({
                              title: t("status.done"),
                              description: task.title,
                              tone: "success",
                            });
                          }}
                          aria-label={t("status.done")}
                          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-card text-xs font-bold text-muted-foreground transition-colors hover:border-emerald-500 hover:bg-emerald-500 hover:text-white"
                        >
                          <span className="group-hover:hidden">{idx + 1}</span>
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/tasks/detail?id=${task.id}`}
                              className="truncate text-sm font-semibold text-foreground hover:text-primary"
                            >
                              {task.title}
                            </Link>
                            <Badge variant="outline" className={cn("text-[10px]", q.badgeClass)}>
                              {t(q.labelKey)}
                            </Badge>
                            {hasConflict && (
                              <Badge variant="destructive" className="text-[10px]">
                                {t("alerts.sameDay")}
                              </Badge>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
                            {task.personalDeadline && (
                              <span className="font-medium text-amber-700 dark:text-amber-400">
                                {t("pd.personal")}: {formatDate(task.personalDeadline)}
                              </span>
                            )}
                            <span>
                              {t("pd.official")}: {formatDate(task.deadline)}
                            </span>
                            <span>{task.estimateHours}h</span>
                          </div>
                        </div>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          onClick={() => {
                            setTaskStatus(task.id, "done");
                            toast({
                              title: t("status.done"),
                              description: task.title,
                              tone: "success",
                            });
                          }}
                          title={t("status.done")}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Due Soon Column */}
            <div className="bento-card p-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock3 className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
                  <h2 className="text-base font-bold text-foreground">{t("dash.dueSoon")}</h2>
                </div>
                <Link
                  href="/personal-deadline"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  {t("nav.personalDeadline")}
                </Link>
              </div>
              <div className="space-y-2.5">
                {dueSoon.length === 0 && (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    {t("dash.dueSoonEmpty")}
                  </p>
                )}
                {dueSoon.map(({ task, d }) => (
                  <Link
                    key={task.id}
                    href={`/tasks/detail?id=${task.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/50 px-3 py-2.5 transition-colors hover:border-primary/40"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{task.title}</p>
                      <p className="text-[11px] tabular-nums text-muted-foreground">
                        {task.personalDeadline
                          ? `${t("pd.personal")}: ${formatDate(task.personalDeadline)}`
                          : formatDate(task.deadline)}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "shrink-0 tabular-nums",
                        d < 0
                          ? "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300"
                          : d <= 2
                            ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            : "border-border bg-muted text-muted-foreground",
                      )}
                    >
                      {d < 0
                        ? `${t("common.overdue")} ${Math.abs(d)}${t("common.days")}`
                        : d === 0
                          ? t("pd.today")
                          : `${d}${t("common.days")}`}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* All Scoped Tasks Grid */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">{t("dash.allTasks")}</h2>
              <Link
                href="/board"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                {t("dash.viewBoard")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleTasks.slice(0, 6).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  href={`/tasks/detail?id=${task.id}`}
                  showQuadrant
                  hasConflict={conflictTaskIds.has(task.id)}
                />
              ))}
            </div>
          </div>
        </>
      )}

      <QuickTaskDialog open={quickAddOpen} onOpenChange={setQuickAddOpen} />
      <FixedScheduleDialog open={fixedOpen} onOpenChange={setFixedOpen} />
    </div>
  );
}
