import type {
  ConflictAlert,
  DailyBlockOverlap,
  DailyCapacitySummary,
  FixedScheduleSlot,
  Member,
  Opportunity,
  PriorityScore,
  ProgressStatus,
  Task,
  TaskSortBy,
  TimeBlock,
  TimeBudget,
  TrackerState,
  WorkloadRow,
  WorkspaceMode,
} from "./types";
import { QUADRANT_BY_VALUE } from "./types";
import type { Locale } from "./i18n/types";

// -------------------------------------------------------------- time ------

/** Trục giờ mở rộng cho sinh viên IT: 07:00 → 03:00 sáng hôm sau (startHour 7..26). */
export const SCHEDULE_START_HOUR = 7;
export const SCHEDULE_END_HOUR = 26; // kết thúc lúc 27:00 = 03:00 sáng hôm sau
export const LATE_NIGHT_START_HOUR = 23;

/** Định dạng giờ mở rộng: 24 → "00:00", 25 → "01:00", 26 → "02:00", 27 → "03:00". */
export function formatExtendedHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  return `${String(normalized).padStart(2, "0")}:00`;
}

export function formatHourRange(startHour: number, endHour: number): string {
  return `${formatExtendedHour(startHour)}–${formatExtendedHour(endHour)}`;
}

export function isLateNightHour(hour: number): boolean {
  return hour >= LATE_NIGHT_START_HOUR;
}

export function startOfWeek(date: Date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay(); // 0 = CN
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return toISODate(d);
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(iso: string, days: number): string {
  const d = fromISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function addWeeks(iso: string, weeks: number): string {
  return addDays(iso, weeks * 7);
}

export function weekDays(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

/** 0 = Thứ 2 ... 6 = Chủ nhật. */
export function dayOfWeekFromISO(iso: string): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  return ((fromISODate(iso).getDay() + 6) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export function formatDateVi(iso: string): string {
  if (!iso) return "—";
  const d = fromISODate(iso);
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateShort(iso: string): string {
  if (!iso) return "—";
  const d = fromISODate(iso);
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
}

const WEEKDAY_LABELS: Record<Locale, string[]> = {
  vi: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
  ja: ["月", "火", "水", "木", "金", "土", "日"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

const WEEKDAY_FULL_LABELS: Record<Locale, string[]> = {
  vi: ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"],
  ja: ["月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日", "日曜日"],
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

export const WEEKDAY_LABELS_VI = WEEKDAY_LABELS.vi;

export function weekdayLabel(iso: string, locale: Locale = "vi"): string {
  return WEEKDAY_LABELS[locale][dayOfWeekFromISO(iso)];
}

export function weekdayFullLabel(dayOfWeek: number, locale: Locale = "vi"): string {
  return WEEKDAY_FULL_LABELS[locale][((dayOfWeek % 7) + 7) % 7];
}

export function daysUntil(iso: string, from: Date = new Date()): number {
  if (!iso) return Number.POSITIVE_INFINITY;
  const target = fromISODate(iso).getTime();
  const base = new Date(from);
  base.setHours(0, 0, 0, 0);
  return Math.round((target - base.getTime()) / 86400000);
}

export function isOverdue(task: Task): boolean {
  if (!task.deadline || task.status === "done") return false;
  return daysUntil(task.deadline) < 0;
}

/** Hạn nộp riêng (nếu có) thay vì deadline chính thức khi tính nhắc nhở. */
export function effectiveDeadline(task: Task): string {
  return task.personalDeadline || task.deadline;
}

// ------------------------------------------------------ validators --------

/**
 * Task 5 (Nhóm A) — Kiểm tra trùng lặp ca học/làm thêm/thực tập cố định trong cùng thứ.
 * Trả về slot bị trùng nếu có overlap, hoặc `null` nếu hợp lệ.
 */
export function validateCheckOverlap(
  existingSlots: FixedScheduleSlot[],
  candidate: Pick<FixedScheduleSlot, "dayOfWeek" | "startHour" | "endHour">,
  ignoreId?: string,
): FixedScheduleSlot | null {
  if (candidate.endHour <= candidate.startHour) {
    return {
      id: "__invalid_range__",
      title: "",
      kind: "class",
      dayOfWeek: candidate.dayOfWeek,
      startHour: candidate.startHour,
      endHour: candidate.endHour,
    };
  }
  for (const slot of existingSlots) {
    if (ignoreId && slot.id === ignoreId) continue;
    if (slot.dayOfWeek !== candidate.dayOfWeek) continue;
    // Hai đoạn [a, b) và [c, d) giao nhau khi a < d && c < b
    if (candidate.startHour < slot.endHour && slot.startHour < candidate.endHour) {
      return slot;
    }
  }
  return null;
}

/**
 * Task 7 (Nhóm B) — Ràng buộc Personal Deadline phải trước Official Deadline ít nhất 1 ngày.
 */
export function validatePersonalDeadline(
  officialDeadline: string,
  personalDeadline: string,
): { valid: boolean; reason?: "must_be_before_official" } {
  if (!personalDeadline) return { valid: true };
  if (!officialDeadline) return { valid: true };
  const diff = daysUntil(officialDeadline, fromISODate(personalDeadline));
  if (diff < 1) {
    return { valid: false, reason: "must_be_before_official" };
  }
  return { valid: true };
}

// ------------------------------------------------------ workspace filter --

export function filterByWorkspace(tasks: Task[], mode: WorkspaceMode): Task[] {
  return tasks.filter((t) => (t.scope ?? "personal") === mode);
}

/** Chức năng 1 (gộp Chức năng 3) — Lọc & sắp xếp nhanh không dùng chấm điểm phức tạp. */
export function sortAndFilterTasks(
  tasks: Task[],
  options: {
    sortBy: TaskSortBy;
    status?: ProgressStatus | "all";
    search?: string;
  },
): Task[] {
  const query = (options.search ?? "").trim().toLowerCase();
  const filtered = tasks.filter((t) => {
    if (options.status && options.status !== "all" && t.status !== options.status) return false;
    if (query) {
      const hay = `${t.title} ${t.subject} ${t.feature} ${t.assignee}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    // Task done luôn đẩy xuống cuối
    if (a.status === "done" && b.status !== "done") return 1;
    if (a.status !== "done" && b.status === "done") return -1;

    switch (options.sortBy) {
      case "deadline":
        return (a.deadline || "9999-12-31").localeCompare(b.deadline || "9999-12-31");
      case "personal_deadline":
        return (effectiveDeadline(a) || "9999-12-31").localeCompare(
          effectiveDeadline(b) || "9999-12-31",
        );
      case "hours":
        return b.estimateHours - a.estimateHours;
      case "priority": {
        const qa = QUADRANT_BY_VALUE[a.quadrant]?.order ?? 3;
        const qb = QUADRANT_BY_VALUE[b.quadrant]?.order ?? 3;
        if (qa !== qb) return qa - qb;
        return (effectiveDeadline(a) || "9999-12-31").localeCompare(
          effectiveDeadline(b) || "9999-12-31",
        );
      }
    }
  });
}

// --------------------------------------------------------- workload -------

export function buildWorkload(tasks: Task[], members: Member[]): WorkloadRow[] {
  return members.map((member) => {
    const memberTasks = tasks.filter((t) => t.assignee === member.name);
    const estimateTotal = memberTasks.reduce((sum, t) => sum + t.estimateHours, 0);
    const progress = memberTasks.length
      ? memberTasks.reduce((sum, t) => sum + statusWeight(t), 0) / memberTasks.length
      : 0;
    return {
      member,
      tasks: memberTasks,
      estimateTotal,
      capacityHours: member.capacityHours,
      utilization: member.capacityHours > 0 ? estimateTotal / member.capacityHours : 0,
      progress,
    };
  });
}

export function statusWeight(task: Task): number {
  switch (task.status) {
    case "done":
      return 1;
    case "in_progress":
    case "blocked":
      return 0.5;
    default:
      return 0;
  }
}

// ------------------------------------------------------ eisenhower --------

export function deriveQuadrant(
  task: Pick<Task, "difficulty" | "impact" | "deadline">,
): Task["quadrant"] {
  const important =
    task.impact === "high" ||
    task.impact === "medium" ||
    task.difficulty === "hard";
  const urgent = task.difficulty === "hard" || daysUntil(task.deadline) <= 3;
  if (important && urgent) return "important_urgent";
  if (important && !urgent) return "important_not_urgent";
  if (!important && urgent) return "not_important_urgent";
  return "not_important_not_urgent";
}

// ------------------------------------------------------ daily capacity ----

/**
 * Tính toán công suất ngày (Daily Capacity Bar) & phát hiện đè lịch cố định — Chức năng 2 & 5.
 * Quỹ giờ rảnh ngày phản ánh maxHoursPerDay; nếu tổng lịch cố định ngày đó > 8h sẽ tự co quỹ rảnh hợp lý.
 */
export function computeDailyCapacity(
  date: string,
  tasks: Task[],
  fixedSchedule: FixedScheduleSlot[],
  timeBudget: TimeBudget,
): DailyCapacitySummary {
  const dow = dayOfWeekFromISO(date);
  const fixedForDay = fixedSchedule.filter((s) => s.dayOfWeek === dow);
  const fixedHours = fixedForDay.reduce((sum, s) => sum + Math.max(0, s.endHour - s.startHour), 0);

  // Giờ thức hữu ích ~16h/ngày (07:00–23:00), phần dư sau lịch cố định giới hạn bởi maxHoursPerDay
  const maxFreeFromWaking = Math.max(1, 16 - fixedHours);
  const availableHours = Math.max(1, Math.min(timeBudget.maxHoursPerDay || 6, maxFreeFromWaking));

  const overlaps: DailyBlockOverlap[] = [];
  let blockedHours = 0;

  // Đánh dấu các giờ đã bận (07..26) để gợi ý khung giờ trống
  const busyHours = new Set<number>();
  for (const slot of fixedForDay) {
    for (let h = slot.startHour; h < slot.endHour; h++) busyHours.add(h);
  }

  for (const task of tasks) {
    if (task.status === "done") continue;
    for (const block of task.blocks) {
      if (block.date !== date) continue;
      const bStart = block.startHour;
      const bEnd = block.startHour + block.durationHours;
      blockedHours += block.durationHours;
      for (let h = bStart; h < bEnd; h++) busyHours.add(h);

      for (const slot of fixedForDay) {
        if (bStart < slot.endHour && slot.startHour < bEnd) {
          overlaps.push({
            taskId: task.id,
            taskTitle: task.title,
            blockId: block.id,
            fixedSlotId: slot.id,
            fixedTitle: slot.title,
            startHour: Math.max(bStart, slot.startHour),
            endHour: Math.min(bEnd, slot.endHour),
          });
        }
      }
    }
  }

  // Chỉ cộng thêm các task hạn ngày đó nhưng CHƯA được xếp lịch ở bất kỳ ngày nào
  const dueHours = tasks
    .filter((t) => t.status !== "done" && t.deadline === date && t.blocks.length === 0)
    .reduce((sum, t) => sum + t.estimateHours, 0);

  // Tải thực tế = giờ đã xếp lịch trong ngày + giờ task hạn ngày đó chưa xếp lịch
  const effectiveLoad = blockedHours + dueHours;
  const utilizationPct = Math.round((effectiveLoad / availableHours) * 100);

  // Tìm tối đa 3 khung giờ trống >= 2h trong khoảng 08:00..02:00
  const suggestedFreeSlots: { startHour: number; endHour: number }[] = [];
  let runStart: number | null = null;
  for (let h = 8; h <= SCHEDULE_END_HOUR + 1; h++) {
    const isFree = h <= SCHEDULE_END_HOUR && !busyHours.has(h);
    if (isFree && runStart === null) {
      runStart = h;
    } else if (!isFree && runStart !== null) {
      if (h - runStart >= 2) {
        suggestedFreeSlots.push({ startHour: runStart, endHour: Math.min(h, runStart + 3) });
      }
      runStart = null;
    }
  }

  return {
    date,
    dayOfWeek: dow,
    fixedHours,
    availableHours,
    blockedHours,
    dueHours,
    utilizationPct,
    isOverloaded: effectiveLoad > availableHours,
    overlaps,
    suggestedFreeSlots: suggestedFreeSlots.slice(0, 3),
  };
}

// --------------------------------------------------------- conflicts ------

/**
 * Chức năng 2 — Cảnh báo đỏ tự động:
 *   1. `same_day`: Nhiều task trùng ngày nộp chính thức
 *   2. `too_close`: Các task sát hạn nộp (cách nhau <= 1–2 ngày)
 *   3. `daily_overload`: Tổng giờ trong ngày vượt quỹ giờ rảnh thực tế
 *   4. `fixed_overlap`: Time-block của task đè lên lịch học / ca làm thêm cố định
 */
export function detectConflicts(
  tasks: Task[],
  fixedSchedule: FixedScheduleSlot[] = [],
  timeBudget: TimeBudget = { maxHoursPerDay: 6, maxHoursPerWeek: 30 },
  weekStart?: string,
  closeDays = 2,
): ConflictAlert[] {
  const active = tasks.filter((t) => t.status !== "done" && t.deadline);
  const byDate = new Map<string, Task[]>();
  for (const task of active) {
    byDate.set(task.deadline, [...(byDate.get(task.deadline) ?? []), task]);
  }

  const alerts: ConflictAlert[] = [];

  // 1. Trùng ngày deadline
  for (const [date, group] of byDate) {
    if (group.length > 1) {
      alerts.push({
        id: `same-${date}`,
        taskIds: group.map((t) => t.id),
        date,
        totalHours: group.reduce((s, t) => s + t.estimateHours, 0),
        kind: "same_day",
      });
    }
  }

  // 2. Deadline sát nhau
  const sorted = [...active].sort((a, b) => a.deadline.localeCompare(b.deadline));
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (a.deadline === b.deadline) continue;
    const gap = daysUntil(b.deadline, fromISODate(a.deadline));
    if (gap > 0 && gap <= closeDays) {
      alerts.push({
        id: `close-${a.id}-${b.id}`,
        taskIds: [a.id, b.id],
        date: b.deadline,
        totalHours: a.estimateHours + b.estimateHours,
        kind: "too_close",
        gapDays: gap,
      });
    }
  }

  // 3 & 4. Quá tải công suất ngày & đè lịch cố định trên các ngày trong tuần hoặc ngày có block
  const candidateDates = new Set<string>(weekStart ? weekDays(weekStart) : []);
  for (const task of active) {
    if (task.deadline) candidateDates.add(task.deadline);
    for (const b of task.blocks) candidateDates.add(b.date);
  }

  for (const date of candidateDates) {
    const summary = computeDailyCapacity(date, active, fixedSchedule, timeBudget);
    for (const ov of summary.overlaps) {
      alerts.push({
        id: `overlap-${ov.blockId}-${ov.fixedSlotId}`,
        taskIds: [ov.taskId],
        date,
        totalHours: ov.endHour - ov.startHour,
        kind: "fixed_overlap",
        fixedTitle: ov.fixedTitle,
        overlapRange: formatHourRange(ov.startHour, ov.endHour),
      });
    }

    if (summary.isOverloaded) {
      const dayTaskIds = Array.from(
        new Set([
          ...active.filter((t) => t.blocks.some((b) => b.date === date)).map((t) => t.id),
          ...active.filter((t) => t.deadline === date).map((t) => t.id),
        ]),
      );
      if (dayTaskIds.length > 0) {
        alerts.push({
          id: `overload-${date}`,
          taskIds: dayTaskIds,
          date,
          totalHours: summary.blockedHours + summary.dueHours,
          capacityHours: summary.availableHours,
          kind: "daily_overload",
        });
      }
    }
  }

  const severityOrder: Record<ConflictAlert["kind"], number> = {
    fixed_overlap: 0,
    same_day: 1,
    daily_overload: 2,
    too_close: 3,
  };

  return alerts.sort(
    (a, b) => severityOrder[a.kind] - severityOrder[b.kind] || a.date.localeCompare(b.date),
  );
}

// ---------------------------------------------------------- priority ------

/** Giữ hàm tương thích gọn (sắp xếp theo Eisenhower + hạn nộp). */
export function computePriority(tasks: Task[]): PriorityScore[] {
  const ordered = sortAndFilterTasks(
    tasks.filter((t) => t.status !== "done"),
    { sortBy: "priority" },
  );
  return ordered.map((task, idx) => {
    const d = daysUntil(effectiveDeadline(task));
    return {
      task,
      score: Math.max(10, 100 - idx * 8),
      reason: priorityReason(d, task),
    };
  });
}

function priorityReason(days: number, task: Task): string {
  if (days < 0) return "overdue";
  if (days === 0) return "dueToday";
  const impact = task.impact === "high" ? "high" : task.impact === "medium" ? "medium" : "low";
  const difficulty =
    task.difficulty === "hard" ? "hard" : task.difficulty === "medium" ? "medium" : "easy";
  return `soon:${days}:${impact}:${difficulty}`;
}

// ------------------------------------------------------ peak / quiet legacy

export function applyPeakMode(state: TrackerState): Task[] {
  // Phase 2 đã gỡ Chế độ Cao điểm — trả về danh sách lọc theo workspaceMode hiện tại.
  return filterByWorkspace(state.tasks, state.workspaceMode ?? "personal");
}

export function hiddenByPeakMode(): Task[] {
  return [];
}

export function isWithinQuietHours(): boolean {
  return false;
}

// ------------------------------------------------------ time blocks -------

export function blocksForDate(blocks: TimeBlock[], date: string): TimeBlock[] {
  return blocks.filter((b) => b.date === date).sort((a, b) => a.startHour - b.startHour);
}

export function weeklyBlockedHours(blocks: TimeBlock[], weekStart: string): number {
  const days = new Set(weekDays(weekStart));
  return blocks.filter((b) => days.has(b.date)).reduce((s, b) => s + b.durationHours, 0);
}

export function budgetStatus(
  state: TrackerState,
): { dayHours: number; weekHours: number; overDay: boolean; overWeek: boolean } {
  const scoped = filterByWorkspace(state.tasks, state.workspaceMode ?? "personal");
  const week = new Set(weekDays(state.weekStart));
  const dayHours = scoped
    .filter((t) => t.status !== "done" && t.deadline && week.has(t.deadline))
    .reduce((s, t) => s + t.estimateHours, 0);
  const weekHours = scoped
    .filter((t) => t.status !== "done")
    .reduce((s, t) => s + t.estimateHours, 0);
  return {
    dayHours,
    weekHours,
    overDay: dayHours > state.timeBudget.maxHoursPerDay,
    overWeek: weekHours > state.timeBudget.maxHoursPerWeek,
  };
}

// ----------------------------------------------------- notifications ------

export function generateReminders(
  tasks: Task[],
  withinDays = 3,
): { taskId: string; title: string; body: string }[] {
  return tasks
    .filter((t) => t.status !== "done")
    .map((t) => ({ task: t, d: daysUntil(effectiveDeadline(t)) }))
    .filter(({ d }) => d <= withinDays)
    .sort((a, b) => a.d - b.d)
    .map(({ task, d }) => ({
      taskId: task.id,
      title: d < 0 ? "overdue" : d === 0 ? "dueToday" : `inDays:${d}`,
      body:
        d < 0
          ? `bodyOverdue:${task.title}:${Math.abs(d)}`
          : `bodyDue:${task.title}:${effectiveDeadline(task)}`,
    }));
}

// ------------------------------------------------------ opportunities -----

export function filterOpportunities(
  opportunities: Opportunity[],
  kind: OpportunityKindFilter,
  savedOnly: boolean,
): Opportunity[] {
  return opportunities.filter((o) => {
    if (savedOnly && !o.saved) return false;
    if (kind === "all") return true;
    return o.kind === kind;
  });
}

export type OpportunityKindFilter = "all" | Opportunity["kind"];
