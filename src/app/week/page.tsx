"use client";

import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ContextLinks } from "@/components/context-links";
import { StatCard } from "@/components/stat-card";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  blocksForDate,
  weekDays,
  weekdayLabel,
  weeklyBlockedHours,
} from "@/lib/domain";
import type { Task } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

const START_HOUR = 7;
const END_HOUR = 23;

export default function WeekPage() {
  const { t, formatDate, locale } = useI18n();
  const { hydrated, visibleTasks, calendarEvents, weekStart, shiftWeek, addTimeBlock } =
    useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const days = weekDays(weekStart);
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);
  const scheduled = visibleTasks.filter((task) => task.blocks.length > 0);
  const blockedHours = weeklyBlockedHours(
    visibleTasks.flatMap((task) => task.blocks),
    weekStart,
  );
  const unscheduled = visibleTasks.length - scheduled.length;

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={8}
        title={t("nav.week")}
        description={t("week.subtitle")}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => shiftWeek(-1)}>
              <ChevronLeft className="h-3.5 w-3.5" />
              {t("common.weekPrev")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => shiftWeek(1)}>
              {t("common.weekNext")}
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t("week.blocked")}
          value={`${blockedHours}${t("common.hoursShort")}`}
          hint={t("week.blockedHint", { n: scheduled.length })}
          icon={<CalendarDays className="h-4 w-4" />}
        />
        <StatCard
          label={t("week.events")}
          value={calendarEvents.length}
          hint={t("week.eventsHint")}
        />
        <StatCard
          label={t("week.unscheduled")}
          value={unscheduled}
          hint={t("week.unscheduledHint")}
          tone={unscheduled > 0 ? "warn" : "good"}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[900px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {/* Cột mốc giờ cố định bên trái — không mất khi cuộn ngang trên mobile. */}
              <th className="sticky left-0 z-10 w-14 border-r border-border bg-muted px-2 py-2 text-xs font-medium text-muted-foreground">
                {t("week.hour")}
              </th>
              {days.map((d) => (
                <th
                  key={d}
                  className="border-r border-border px-2 py-2 text-xs font-medium text-foreground last:border-r-0"
                >
                  <span className="block">{weekdayLabel(d, locale)}</span>
                  <span className="block text-[11px] font-normal text-muted-foreground">
                    {formatDate(d)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hours.map((h) => (
              <tr key={h} className="border-b border-border/60 last:border-b-0">
                <td className="sticky left-0 z-10 border-r border-border bg-card px-2 py-1 text-right text-[11px] tabular-nums text-muted-foreground">
                  {h}:00
                </td>
                {days.map((d) => {
                  const evs = calendarEvents.filter(
                    (e) =>
                      e.date === d && h >= e.startHour && h < e.startHour + e.durationHours,
                  );
                  const blocks = visibleTasks.flatMap((task) =>
                    blocksForDate(task.blocks, d)
                      .filter((b) => h >= b.startHour && h < b.startHour + b.durationHours)
                      .map((b) => ({ task, b })),
                  );
                  return (
                    <td
                      key={d}
                      className="h-9 border-r border-border/60 px-1 py-0.5 align-top last:border-r-0"
                    >
                      <div className="flex flex-col gap-0.5">
                        {evs.map((e) => (
                          <div
                            key={e.id}
                            className="truncate rounded bg-muted px-1.5 py-0.5 text-[10px] text-foreground"
                          >
                            {e.title}
                          </div>
                        ))}
                        {blocks.map(({ task, b }) => (
                          <Link
                            key={b.id}
                            href={`/tasks/detail?id=${task.id}`}
                            className="truncate rounded bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary hover:bg-primary/20"
                          >
                            {task.title}
                          </Link>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Gán nhanh khung giờ */}
      <Card>
        <CardContent className="pt-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {t("week.quickAssign")}
          </p>
          <div className="space-y-2">
            {visibleTasks
              .filter((task) => task.status !== "done")
              .slice(0, 6)
              .map((task: Task) => (
                <div
                  key={task.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border border-border px-3 py-2"
                >
                  <span className="min-w-40 flex-1 truncate text-sm text-foreground">
                    {task.title}
                  </span>
                  <select
                    aria-label={t("week.quickAssign")}
                    className="rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground"
                    value={days[0]}
                    onChange={(e) =>
                      addTimeBlock(task.id, {
                        date: e.target.value,
                        startHour: 9,
                        durationHours: 2,
                      })
                    }
                  >
                    {days.map((d) => (
                      <option key={d} value={d}>
                        {weekdayLabel(d, locale)} {formatDate(d)}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() =>
                      addTimeBlock(task.id, { date: days[0], startHour: 9, durationHours: 2 })
                    }
                  >
                    + 9:00 (2h)
                  </Button>
                  {task.blocks.length > 0 && (
                    <Badge variant="secondary" className="font-normal">
                      {task.blocks.length} {t("week.blocked")}
                    </Badge>
                  )}
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      <ContextLinks route="/week" />
    </div>
  );
}
