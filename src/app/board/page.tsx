"use client";

import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { QUADRANTS } from "@/lib/types";
import type { Quadrant, Task } from "@/lib/types";
import { TaskCard } from "@/components/task-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";

export default function BoardPage() {
  const { t } = useI18n();
  const { hydrated, visibleTasks, setTaskQuadrant } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={7}
        title={t("nav.board")}
        description={t("board.subtitle")}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {QUADRANTS.map((q) => {
          const items = visibleTasks.filter((t2) => t2.quadrant === q.value);
          return (
            <div
              key={q.value}
              className={`flex min-h-64 flex-col rounded-xl border-2 p-3 ${q.columnClass}`}
            >
              <div className="mb-3">
                <p className="text-sm font-semibold text-foreground">{t(q.labelKey)}</p>
                <p className="text-xs text-muted-foreground">{t(q.hintKey)}</p>
              </div>
              <div className="flex-1 space-y-2">
                {items.length === 0 && (
                  <p className="rounded-lg border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
                    {t("board.emptyColumn")}
                  </p>
                )}
                {items.map((task: Task) => (
                  <TaskCard key={task.id} task={task} href={`/tasks/detail?id=${task.id}`} />
                ))}
              </div>
              <Link
                href="/tasks/new"
                className="mt-2 inline-flex items-center justify-center gap-1 rounded-lg border border-dashed border-border py-1.5 text-xs text-muted-foreground hover:border-primary hover:text-primary"
              >
                <LayoutGrid className="h-3 w-3" />
                {t("board.addHere")}
              </Link>
            </div>
          );
        })}
      </div>

      {/* Chuyển góc nhanh */}
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("board.quickMove")}
        </p>
        <div className="flex flex-wrap gap-2">
          {visibleTasks.slice(0, 8).map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-1 rounded-lg border border-border px-2 py-1"
            >
              <span className="max-w-40 truncate text-xs text-foreground">{task.title}</span>
              <select
                aria-label={t("board.quickMove")}
                className="rounded border border-border bg-card px-1 py-0.5 text-[11px] text-foreground"
                value={task.quadrant}
                onChange={(e) => setTaskQuadrant(task.id, e.target.value as Quadrant)}
              >
                {QUADRANTS.map((q) => (
                  <option key={q.value} value={q.value}>
                    {t(q.labelKey)}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
