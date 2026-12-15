"use client";

import { Suspense, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Moon,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DailyCapacityBar } from "@/components/daily-capacity-bar";
import { FixedScheduleDialog } from "@/components/fixed-schedule-dialog";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  blocksForDate,
  computeDailyCapacity,
  dayOfWeekFromISO,
  formatExtendedHour,
  formatHourRange,
  isLateNightHour,
  LATE_NIGHT_START_HOUR,
  SCHEDULE_END_HOUR,
  SCHEDULE_START_HOUR,
  weekDays,
  weekdayLabel,
} from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import { QUADRANT_BY_VALUE, type Task } from "@/lib/types";
import { cn } from "@/lib/utils";

const HOURS = Array.from(
  { length: SCHEDULE_END_HOUR - SCHEDULE_START_HOUR + 1 },
  (_, i) => SCHEDULE_START_HOUR + i,
); // 7..26 (hiển thị 07:00 → 02:00, kéo dài tới 03:00 sáng)

type ViewMode = "week" | "day";

function WeekContent() {
  const searchParams = useSearchParams();
  const queryDay = searchParams.get("day");
  const { t, formatDate, locale } = useI18n();
  const { toast } = useToast();
  const {
    hydrated,
    visibleTasks,
    fixedSchedule,
    timeBudget,
    dailyCapacities,
    weekStart,
    shiftWeek,
    addTimeBlock,
    moveTimeBlock,
    removeTimeBlock,
  } = useTrackerApi();

  const days = weekDays(weekStart);
  const todayIso = new Date().toISOString().slice(0, 10);

  const isMobileViewport = useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia("(max-width: 767px)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => (typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false),
    () => false,
  );

  const [viewModeOverride, setViewMode] = useState<ViewMode | null>(null);
  const viewMode: ViewMode = viewModeOverride ?? (isMobileViewport ? "day" : "week");
  const [pickedDay, setSelectedDay] = useState<string | null>(null);
  const selectedDay =
    pickedDay && days.includes(pickedDay)
      ? pickedDay
      : queryDay && days.includes(queryDay)
        ? queryDay
        : days.includes(todayIso)
          ? todayIso
          : days[0];
  const [fixedModalOpen, setFixedModalOpen] = useState(false);

  // Quick assign modal state
  const [assignModal, setAssignModal] = useState<{ date: string; startHour: number } | null>(null);
  const [pickedTaskId, setPickedTaskId] = useState<string>("");
  const [pickedDuration, setPickedDuration] = useState<string>("2");

  // Drag & drop state
  const [dragPayload, setDragPayload] = useState<
    | { kind: "new"; taskId: string; duration: number }
    | { kind: "move"; taskId: string; blockId: string; duration: number }
    | null
  >(null);
  const [hoverCell, setHoverCell] = useState<string | null>(null);

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const activeTasks = visibleTasks.filter((task) => task.status !== "done");
  const unscheduledTasks = activeTasks.filter((task) => task.blocks.length === 0);
  const selectedSummary =
    dailyCapacities[selectedDay] ??
    computeDailyCapacity(selectedDay, visibleTasks, fixedSchedule, timeBudget);

  /** Kiểm tra sau khi gán/dời block xem có đè lịch cố định hay vượt 100% công suất không → bắn Toast ngay! */
  const checkAndNotifyPlacement = (date: string, startHour: number, duration: number) => {
    const dow = dayOfWeekFromISO(date);
    const fixedHit = fixedSchedule.find(
      (slot) =>
        slot.dayOfWeek === dow &&
        startHour < slot.endHour &&
        slot.startHour < startHour + duration,
    );
    const prevSummary =
      dailyCapacities[date] ??
      computeDailyCapacity(date, visibleTasks, fixedSchedule, timeBudget);

    if (fixedHit) {
      toast({
        title: t("p2.overlapToastTitle"),
        description: t("p2.overlapToastBody", {
          title: fixedHit.title,
          range: formatHourRange(fixedHit.startHour, fixedHit.endHour),
        }),
        tone: "error",
      });
      return;
    }

    if (prevSummary.blockedHours + duration > prevSummary.availableHours) {
      toast({
        title: t("p2.overloadToastTitle"),
        description: t("p2.overloadBanner", {
          used: prevSummary.blockedHours + duration,
          cap: prevSummary.availableHours,
        }),
        tone: "warning",
      });
      return;
    }

    toast({
      title: t("p2.blockAssignedToast"),
      description: `${weekdayLabel(date, locale)} ${formatHourRange(startHour, startHour + duration)}`,
      tone: "success",
    });
  };

  const openAssignAt = (date: string, startHour: number, defaultTask?: Task) => {
    const chosen = defaultTask ?? unscheduledTasks[0] ?? activeTasks[0];
    setPickedTaskId(chosen?.id ?? "");
    setPickedDuration(String(Math.min(4, Math.max(1, Math.round(chosen?.estimateHours ?? 2)))));
    setAssignModal({ date, startHour });
  };

  const confirmAssign = () => {
    if (!assignModal || !pickedTaskId) return;
    const duration = Math.max(1, Math.min(6, Number(pickedDuration) || 2));
    addTimeBlock(pickedTaskId, {
      date: assignModal.date,
      startHour: assignModal.startHour,
      durationHours: duration,
    });
    checkAndNotifyPlacement(assignModal.date, assignModal.startHour, duration);
    setAssignModal(null);
  };

  const handleDropOnCell = (date: string, hour: number) => {
    setHoverCell(null);
    if (!dragPayload) return;
    if (dragPayload.kind === "new") {
      addTimeBlock(dragPayload.taskId, {
        date,
        startHour: hour,
        durationHours: dragPayload.duration,
      });
    } else {
      moveTimeBlock(dragPayload.taskId, dragPayload.blockId, date, hour);
    }
    checkAndNotifyPlacement(date, hour, dragPayload.duration);
    setDragPayload(null);
  };

  const renderCellContent = (date: string, hour: number) => {
    const dow = dayOfWeekFromISO(date);
    const fixedSlots = fixedSchedule.filter(
      (s) => s.dayOfWeek === dow && hour >= s.startHour && hour < s.endHour,
    );
    const taskBlocks = visibleTasks.flatMap((task) =>
      blocksForDate(task.blocks, date)
        .filter((b) => hour >= b.startHour && hour < b.startHour + b.durationHours)
        .map((b) => ({
          task,
          block: b,
          isStart: b.startHour === hour,
          overlapsFixed: fixedSlots.length > 0,
        })),
    );

    const cellKey = `${date}:${hour}`;
    const isDropTarget = hoverCell === cellKey;
    const isNight = isLateNightHour(hour);

    return (
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (hoverCell !== cellKey) setHoverCell(cellKey);
        }}
        onDragLeave={() => {
          if (hoverCell === cellKey) setHoverCell(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          handleDropOnCell(date, hour);
        }}
        onClick={() => {
          if (taskBlocks.length === 0) openAssignAt(date, hour);
        }}
        className={cn(
          "group relative flex min-h-11 flex-col gap-1 p-1 transition-colors",
          isNight && "bg-indigo-950/[0.035] dark:bg-indigo-500/[0.07]",
          isDropTarget && "bg-primary/15 ring-2 ring-inset ring-primary",
          taskBlocks.length === 0 && "cursor-pointer hover:bg-primary/[0.05]",
        )}
      >
        {/* Fixed Schedule Slots */}
        {fixedSlots.map((slot) => (
          <div
            key={slot.id}
            className="fixed-slot-pattern flex items-center justify-between gap-1 rounded-md border border-slate-300/80 bg-slate-100/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
          >
            <span className="truncate">
              {slot.startHour === hour ? slot.title : "↳ " + slot.title}
            </span>
          </div>
        ))}

        {/* Task Time-Blocks */}
        {taskBlocks.map(({ task, block, isStart, overlapsFixed }) => {
          const q = QUADRANT_BY_VALUE[task.quadrant];
          return (
            <div
              key={`${block.id}-${hour}`}
              draggable={isStart}
              onClick={(e) => e.stopPropagation()}
              onDragStart={() =>
                setDragPayload({
                  kind: "move",
                  taskId: task.id,
                  blockId: block.id,
                  duration: block.durationHours,
                })
              }
              onDragEnd={() => {
                setDragPayload(null);
                setHoverCell(null);
              }}
              className={cn(
                "flex items-center justify-between gap-1 rounded-md border px-1.5 py-1 text-[11px] font-medium transition-all",
                isStart && "cursor-grab active:cursor-grabbing",
                overlapsFixed
                  ? "border-red-500 bg-red-500/15 text-red-700 dark:border-red-500 dark:bg-red-950/80 dark:text-red-200"
                  : q.badgeClass,
              )}
            >
              <span className="flex min-w-0 items-center gap-1">
                {isStart && <GripVertical className="h-3 w-3 shrink-0 opacity-60" />}
                {overlapsFixed && <AlertTriangle className="h-3 w-3 shrink-0 text-red-600 dark:text-red-400" />}
                <span className="truncate">{task.title}</span>
              </span>
              {isStart && (
                <button
                  type="button"
                  onClick={() => {
                    removeTimeBlock(task.id, block.id);
                    toast({ title: t("p2.blockRemovedToast"), tone: "default" });
                  }}
                  aria-label={t("common.delete")}
                  className="shrink-0 rounded p-0.5 opacity-60 hover:bg-black/10 hover:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}

        {/* Hover hint for empty cells */}
        {taskBlocks.length === 0 && fixedSlots.length === 0 && (
          <span className="pointer-events-none hidden items-center justify-center pt-1.5 text-[10px] text-primary/70 group-hover:flex">
            + {formatExtendedHour(hour)}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="07:00 → 03:00"
        title={t("nav.week")}
        description={t("p2.weekSubtitle")}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setFixedModalOpen(true)}>
              <CalendarClock className="h-3.5 w-3.5" />
              {t("fixed.manageBtn")} ({fixedSchedule.length})
            </Button>

            {/* Segmented Control: Xem Tuần / Xem Ngày */}
            <div
              role="radiogroup"
              aria-label="View mode"
              className="grid grid-cols-2 rounded-xl border border-border bg-muted/70 p-0.5 text-xs"
            >
              <button
                type="button"
                role="radio"
                aria-checked={viewMode === "week"}
                onClick={() => setViewMode("week")}
                className={cn(
                  "rounded-lg px-2.5 py-1 font-medium transition-colors",
                  viewMode === "week"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("p2.viewWeek")}
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={viewMode === "day"}
                onClick={() => setViewMode("day")}
                className={cn(
                  "rounded-lg px-2.5 py-1 font-medium transition-colors",
                  viewMode === "day"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("p2.viewDay")}
              </button>
            </div>

            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon-sm" onClick={() => shiftWeek(-1)} aria-label={t("common.weekPrev")}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon-sm" onClick={() => shiftWeek(1)} aria-label={t("common.weekNext")}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </>
        }
      />

      {/* Day Pills + Detailed Daily Capacity Bar */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-8">
          {/* Day selector pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {days.map((d) => {
              const s = dailyCapacities[d];
              const isDanger = s && (s.isOverloaded || s.overlaps.length > 0);
              const isSelected = d === selectedDay;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={cn(
                    "flex min-w-16 flex-1 flex-col items-center rounded-xl border px-2.5 py-2 text-xs transition-all",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : isDanger
                        ? "border-red-300 bg-red-50/70 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                        : "border-border bg-card text-foreground hover:bg-muted/60",
                  )}
                >
                  <span className="font-bold">{weekdayLabel(d, locale)}</span>
                  <span className={cn("text-[10px] tabular-nums", isSelected ? "opacity-90" : "text-muted-foreground")}>
                    {formatDate(d).slice(0, 5)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Day Daily Capacity Bar */}
          <DailyCapacityBar summary={selectedSummary} />

          {/* Free slot suggestions */}
          {selectedSummary.suggestedFreeSlots.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {t("p2.freeSlotsLabel")}:
              </span>
              {selectedSummary.suggestedFreeSlots.map((slot) => (
                <button
                  key={`${slot.startHour}-${slot.endHour}`}
                  type="button"
                  onClick={() => openAssignAt(selectedDay, slot.startHour)}
                  className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary/8 px-2.5 py-1 font-medium tabular-nums text-primary transition-colors hover:bg-primary/15"
                >
                  <Plus className="h-3 w-3" />
                  {formatHourRange(slot.startHour, slot.endHour)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Unscheduled / Draggable Tasks Tray */}
        <div className="bento-card flex min-w-0 flex-col p-4 lg:col-span-4">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("p2.dragTrayTitle")} ({activeTasks.length})
            </p>
            <Badge variant="secondary" className="text-[10px]">
              {unscheduledTasks.length} {t("week.unscheduled").toLowerCase()}
            </Badge>
          </div>
          <p className="mb-3 text-[11px] text-muted-foreground">{t("p2.dragTrayHint")}</p>
          <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {activeTasks.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">{t("dash.top3Empty")}</p>
            ) : (
              activeTasks.map((task) => {
                const dur = Math.min(4, Math.max(1, Math.round(task.estimateHours)));
                return (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() =>
                      setDragPayload({ kind: "new", taskId: task.id, duration: dur })
                    }
                    onDragEnd={() => {
                      setDragPayload(null);
                      setHoverCell(null);
                    }}
                    className="flex cursor-grab items-center justify-between gap-2 rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs transition-colors hover:border-primary/50 active:cursor-grabbing"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate font-medium text-foreground">{task.title}</span>
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="tabular-nums text-muted-foreground">{task.estimateHours}h</span>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => openAssignAt(selectedDay, 20, task)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Main Calendar View: Week Grid vs Mobile-Friendly Day View */}
      {viewMode === "day" ? (
        <div className="bento-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
            <span className="text-sm font-bold text-foreground">
              {weekdayLabel(selectedDay, locale)} · {formatDate(selectedDay)}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400">
              <Moon className="h-3 w-3" />
              {t("p2.lateNightBadge")}
            </span>
          </div>
          <div className="divide-y divide-border/70">
            {HOURS.map((h) => (
              <div key={h} className="grid grid-cols-[64px_1fr]">
                <div
                  className={cn(
                    "flex flex-col items-end justify-start border-r border-border px-2.5 py-2 text-[11px] font-medium tabular-nums",
                    h === LATE_NIGHT_START_HOUR
                      ? "bg-indigo-500/12 font-bold text-indigo-700 dark:text-indigo-300"
                      : isLateNightHour(h)
                        ? "bg-indigo-500/6 text-indigo-600 dark:text-indigo-400"
                        : "text-muted-foreground",
                  )}
                >
                  <span>{formatExtendedHour(h)}</span>
                  {h === LATE_NIGHT_START_HOUR && (
                    <Moon className="mt-0.5 h-3 w-3 text-indigo-500" />
                  )}
                </div>
                {renderCellContent(selectedDay, h)}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bento-card overflow-x-auto">
          <table className="w-full min-w-[780px] table-fixed border-collapse text-sm lg:min-w-0">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="sticky left-0 z-10 w-14 border-r border-border bg-muted/95 px-1.5 py-2.5 text-xs font-semibold text-muted-foreground backdrop-blur">
                  {t("week.hour")}
                </th>
                {days.map((d) => {
                  const s = dailyCapacities[d];
                  const isToday = d === todayIso;
                  return (
                    <th
                      key={d}
                      onClick={() => setSelectedDay(d)}
                      className={cn(
                        "cursor-pointer border-r border-border px-2 py-2 align-top last:border-r-0",
                        isToday && "bg-primary/[0.06]",
                      )}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className={cn("text-xs font-bold", isToday ? "text-primary" : "text-foreground")}>
                          {weekdayLabel(d, locale)}
                        </span>
                        <span className="text-[11px] font-normal tabular-nums text-muted-foreground">
                          {formatDate(d).slice(0, 5)}
                        </span>
                      </div>
                      {s && <DailyCapacityBar summary={s} compact />}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {HOURS.map((h) => (
                <tr
                  key={h}
                  className={cn(
                    "border-b border-border/60 last:border-b-0",
                    h === LATE_NIGHT_START_HOUR && "border-t-2 border-t-indigo-400/60",
                  )}
                >
                  <td
                    className={cn(
                      "sticky left-0 z-10 border-r border-border px-2 py-1.5 text-right align-top text-[11px] font-medium tabular-nums",
                      isLateNightHour(h)
                        ? "bg-indigo-50/90 text-indigo-700 dark:bg-indigo-950/90 dark:text-indigo-300"
                        : "bg-card text-muted-foreground",
                    )}
                  >
                    <div className="flex items-center justify-end gap-1">
                      {h === LATE_NIGHT_START_HOUR && <Moon className="h-3 w-3" />}
                      <span>{formatExtendedHour(h)}</span>
                    </div>
                  </td>
                  {days.map((d) => (
                    <td
                      key={d}
                      className="border-r border-border/60 p-0 align-top last:border-r-0"
                    >
                      {renderCellContent(d, h)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Quick Assign Time-block Dialog */}
      <Dialog open={!!assignModal} onOpenChange={(o) => !o && setAssignModal(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("week.quickAssign")}</DialogTitle>
            <DialogDescription>
              {assignModal
                ? `${weekdayLabel(assignModal.date, locale)} ${formatDate(assignModal.date)} · ${formatExtendedHour(assignModal.startHour)}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="min-w-0 space-y-4">
            <div className="min-w-0 space-y-1.5">
              <Label>{t("edit.title")}</Label>
              <Select value={pickedTaskId} onValueChange={(v) => setPickedTaskId(v ?? "")}>
                <SelectTrigger className="w-full min-w-0">
                  <SelectValue placeholder={t("p2.selectTaskPlaceholder")}>
                    <span className="block truncate">
                      {activeTasks.find((x) => x.id === pickedTaskId)?.title ??
                        t("p2.selectTaskPlaceholder")}
                    </span>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-w-[calc(100vw-2rem)] sm:max-w-md">
                  {activeTasks.map((task) => (
                    <SelectItem key={task.id} value={task.id}>
                      <span className="block truncate">
                        {task.title} ({task.estimateHours}h)
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>{t("p2.durationHours")}</Label>
              <div className="grid grid-cols-4 gap-2">
                {["1", "2", "3", "4"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setPickedDuration(d)}
                    className={cn(
                      "rounded-xl border py-2 text-xs font-semibold tabular-nums transition-colors",
                      pickedDuration === d
                        ? "border-primary bg-primary/12 text-primary"
                        : "border-border bg-card text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {d}h
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignModal(null)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={confirmAssign} disabled={!pickedTaskId}>
              {t("p2.confirmAssign")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FixedScheduleDialog open={fixedModalOpen} onOpenChange={setFixedModalOpen} />
    </div>
  );
}

export default function WeekPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
      <WeekContent />
    </Suspense>
  );
}
