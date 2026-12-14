"use client";

import { useState } from "react";
import {
  ArrowUpDown,
  GripVertical,
  LayoutGrid,
  List,
  Plus,
  Search,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { TaskCard } from "@/components/task-card";
import { QuickTaskDialog } from "@/components/quick-task-dialog";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { sortAndFilterTasks } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import {
  PROGRESS_STATUSES,
  QUADRANTS,
  type ProgressStatus,
  type Quadrant,
  type Task,
  type TaskSortBy,
} from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Chức năng 1 (đã gộp Chức năng 3): Ma trận Eisenhower 4 góc + Lọc & Sắp xếp nhanh.
 * - Bỏ thuật toán chấm điểm phức tạp cũ.
 * - Hỗ trợ Drag & Drop (Qiaomu UI Learn `drag-and-drop` spec: handle, highlight, ARIA live announcement)
 *   kèm nút chuyển góc 1 chạm cho mobile.
 */
export default function BoardPage() {
  const { t } = useI18n();
  const { toast } = useToast();
  const { hydrated, visibleTasks, conflicts, setTaskQuadrant } = useTrackerApi();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProgressStatus | "all">("all");
  const [sortBy, setSortBy] = useState<TaskSortBy>("deadline");
  const [view, setView] = useState<"matrix" | "list">("matrix");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropQuadrant, setDropQuadrant] = useState<Quadrant | null>(null);
  const [liveMessage, setLiveMessage] = useState("");
  const [quickAddQuadrant, setQuickAddQuadrant] = useState<Quadrant | undefined>(undefined);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const conflictTaskIds = new Set(conflicts.flatMap((c) => c.taskIds));
  const filtered = sortAndFilterTasks(visibleTasks, {
    sortBy,
    status: statusFilter,
    search,
  });

  const moveTaskTo = (task: Task, nextQuadrant: Quadrant) => {
    if (task.quadrant === nextQuadrant) return;
    setTaskQuadrant(task.id, nextQuadrant);
    const label = t(QUADRANTS.find((q) => q.value === nextQuadrant)!.labelKey);
    const msg = `${task.title} → ${label}`;
    setLiveMessage(msg);
    toast({ title: t("p2.movedQuadrantToast"), description: msg, tone: "success" });
  };

  return (
    <div className="space-y-5">
      <div aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      <PageHeader
        eyebrow="Eisenhower + Quick Sort"
        title={t("nav.board")}
        description={t("p2.boardSubtitle")}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setQuickAddQuadrant("important_urgent");
              setQuickAddOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            {t("dash.addTask")}
          </Button>
        }
      />

      {/* Toolbar: Search + Status Filter + Sort By + Matrix/List Segmented */}
      <div className="bento-card flex flex-wrap items-center gap-2.5 p-3">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("p2.searchPlaceholder")}
            className="pl-9"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter((v as ProgressStatus | "all") ?? "all")}
        >
          <SelectTrigger className="w-36">
            <SelectValue>
              {statusFilter === "all"
                ? t("opp.all")
                : t(PROGRESS_STATUSES.find((s) => s.value === statusFilter)!.labelKey)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("opp.all")}</SelectItem>
            {PROGRESS_STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {t(s.labelKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={(v) => setSortBy((v as TaskSortBy) ?? "deadline")}>
          <SelectTrigger className="w-52">
            <ArrowUpDown className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
            <SelectValue>
              {sortBy === "deadline"
                ? t("p2.sortDeadline")
                : sortBy === "personal_deadline"
                  ? t("p2.sortPersonal")
                  : sortBy === "priority"
                    ? t("p2.sortPriority")
                    : t("p2.sortHours")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="deadline">{t("p2.sortDeadline")}</SelectItem>
            <SelectItem value="personal_deadline">{t("p2.sortPersonal")}</SelectItem>
            <SelectItem value="priority">{t("p2.sortPriority")}</SelectItem>
            <SelectItem value="hours">{t("p2.sortHours")}</SelectItem>
          </SelectContent>
        </Select>

        <div
          role="radiogroup"
          aria-label="Board view"
          className="grid grid-cols-2 rounded-xl border border-border bg-muted/70 p-0.5 text-xs"
        >
          <button
            type="button"
            role="radio"
            aria-checked={view === "matrix"}
            onClick={() => setView("matrix")}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition-colors",
              view === "matrix"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            {t("p2.viewMatrix")}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={view === "list"}
            onClick={() => setView("list")}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition-colors",
              view === "list"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <List className="h-3.5 w-3.5" />
            {t("p2.viewList")}
          </button>
        </div>
      </div>

      {view === "list" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 ? (
            <div className="bento-card col-span-full py-12 text-center text-sm text-muted-foreground">
              {t("board.emptyColumn")}
            </div>
          ) : (
            filtered.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                href={`/tasks/detail?id=${task.id}`}
                showQuadrant
                hasConflict={conflictTaskIds.has(task.id)}
              />
            ))
          )}
        </div>
      ) : (
        /* Ma trận 2x2 Eisenhower với Drag & Drop */
        <div className="grid gap-4 md:grid-cols-2">
          {QUADRANTS.map((q) => {
            const items = filtered.filter((t2) => t2.quadrant === q.value);
            const isTarget = dropQuadrant === q.value;
            return (
              <div
                key={q.value}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dropQuadrant !== q.value) setDropQuadrant(q.value);
                }}
                onDragLeave={() => {
                  if (dropQuadrant === q.value) setDropQuadrant(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropQuadrant(null);
                  const task = visibleTasks.find((x) => x.id === draggingId);
                  if (task) moveTaskTo(task, q.value);
                  setDraggingId(null);
                }}
                className={cn(
                  "flex min-h-64 flex-col rounded-2xl border p-4 transition-all",
                  q.columnClass,
                  isTarget && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                )}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-3 w-3 rounded-full", q.accentClass)} />
                    <div>
                      <h2 className="text-sm font-bold text-foreground">{t(q.labelKey)}</h2>
                      <p className="text-xs text-muted-foreground">{t(q.hintKey)}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="tabular-nums">
                    {items.length}
                  </Badge>
                </div>

                <div className="flex-1 space-y-2.5">
                  {items.length === 0 && (
                    <div className="rounded-xl border border-dashed border-border/90 bg-card/40 px-3 py-8 text-center text-xs text-muted-foreground">
                      {t("board.emptyColumn")}
                    </div>
                  )}
                  {items.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => setDraggingId(task.id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDropQuadrant(null);
                      }}
                      className="group relative"
                    >
                      <TaskCard
                        task={task}
                        href={`/tasks/detail?id=${task.id}`}
                        hasConflict={conflictTaskIds.has(task.id)}
                      />
                      {/* Mobile-friendly quick move bar */}
                      <div className="mt-1 flex items-center justify-between gap-2 px-1">
                        <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                          <GripVertical className="h-3 w-3" />
                          {t("p2.dragHint")}
                        </span>
                        <select
                          aria-label={t("board.quickMove")}
                          value={task.quadrant}
                          onChange={(e) => moveTaskTo(task, e.target.value as Quadrant)}
                          className="rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] text-foreground"
                        >
                          {QUADRANTS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {t(opt.labelKey)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQuickAddQuadrant(q.value);
                    setQuickAddOpen(true);
                  }}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-card/50 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t("board.addHere")}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <QuickTaskDialog
        open={quickAddOpen}
        onOpenChange={setQuickAddOpen}
        defaultQuadrant={quickAddQuadrant}
      />
    </div>
  );
}
