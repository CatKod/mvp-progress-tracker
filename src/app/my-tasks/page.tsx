"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock3 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ContextLinks } from "@/components/context-links";
import { StatCard } from "@/components/stat-card";
import { useTrackerApi } from "@/components/tracker-provider";
import { TaskCard } from "@/components/task-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { weekDays, weekdayLabel } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";

export default function MyTasksPage() {
  const { t, formatDate, locale } = useI18n();
  const { hydrated, visibleTasks, members, weekStart, timeBudget, setTimeBudget } = useTrackerApi();
  const [selected, setSelected] = useState<string>("");

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const current = selected || members[0]?.name || "";
  const mine = visibleTasks.filter((task) => task.assignee === current);
  const done = mine.filter((task) => task.status === "done").length;
  const hours = mine.reduce((s, task) => s + task.estimateHours, 0);

  return (
    <div className="space-y-6">
      <PageHeader screenNo={21} title={t("nav.myTasks")} description={t("myTasks.subtitle")} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("myTasks.count")} value={mine.length} />
        <StatCard label={t("myTasks.done")} value={done} tone="good" />
        <StatCard
          label={t("myTasks.hours")}
          value={`${hours}${t("common.hoursShort")}`}
          hint={t("myTasks.weekBudget", { hours: timeBudget.maxHoursPerWeek })}
          tone={hours > timeBudget.maxHoursPerWeek ? "bad" : "default"}
        />
      </div>

      <Tabs defaultValue="mine">
        <TabsList>
          <TabsTrigger value="mine">{t("myTasks.mine")}</TabsTrigger>
          <TabsTrigger value="meeting">{t("myTasks.meeting")}</TabsTrigger>
        </TabsList>

        <TabsContent value="mine" className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {members.map((m) => (
              <Button
                key={m.id}
                size="sm"
                variant={current === m.name ? "default" : "outline"}
                onClick={() => setSelected(m.name)}
              >
                {m.name}
              </Button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mine.length === 0 && (
              <p className="text-sm text-muted-foreground">{t("myTasks.empty")}</p>
            )}
            {mine.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                href={`/tasks/detail?id=${task.id}`}
                showQuadrant
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="meeting" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("myTasks.weekSchedule")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {weekDays(weekStart).map((d) => (
                  <div
                    key={d}
                    className="flex items-center gap-3 rounded-lg border border-border px-3 py-2"
                  >
                    <span className="w-16 text-xs font-medium text-muted-foreground">
                      {weekdayLabel(d, locale)}
                    </span>
                    <span className="text-sm text-foreground">{formatDate(d)}</span>
                    <span className="flex-1" />
                    <Badge variant="secondary" className="font-normal">
                      <Clock3 className="mr-1 h-3 w-3" />
                      19:00 ・ 2h
                    </Badge>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link href="/group" className="text-sm text-primary hover:underline">
                  {t("myTasks.goGroup")} →
                </Link>
                <Link href="/meeting-vote" className="text-sm text-primary hover:underline">
                  {t("myTasks.voteLink")} →
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("myTasks.myBudget")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
              <span>{t("myTasks.perDay")}</span>
              <span className="tabular-nums">{timeBudget.maxHoursPerDay}h</span>
            </div>
            <Progress
              value={Math.min(
                100,
                Math.round((hours / 7 / Math.max(1, timeBudget.maxHoursPerDay)) * 100),
              )}
              className="h-2"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              aria-label={t("myTasks.perDay")}
              type="number"
              className="w-24"
              value={timeBudget.maxHoursPerDay}
              onChange={(e) => setTimeBudget({ maxHoursPerDay: Number(e.target.value) || 0 })}
            />
            <span className="text-xs text-muted-foreground">{t("capacity.perDay")}</span>
            <Input
              aria-label={t("myTasks.perWeek")}
              type="number"
              className="w-24"
              value={timeBudget.maxHoursPerWeek}
              onChange={(e) => setTimeBudget({ maxHoursPerWeek: Number(e.target.value) || 0 })}
            />
            <span className="text-xs text-muted-foreground">{t("capacity.perWeek")}</span>
          </div>
        </CardContent>
      </Card>

      <ContextLinks route="/my-tasks" />
    </div>
  );
}
