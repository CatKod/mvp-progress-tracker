import type {
  ConflictAlert,
  Member,
  Opportunity,
  PriorityScore,
  Task,
  TimeBlock,
  TrackerState,
  WorkloadRow,
} from "./types";
import { PEAK_MODE_HIDDEN_CATEGORIES } from "./types";
import type { Locale } from "./i18n/types";

// -------------------------------------------------------------- time ------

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

/** Nhãn ngày trong tuần theo ngôn ngữ. */
const WEEKDAY_LABELS: Record<Locale, string[]> = {
  vi: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
  ja: ["月", "火", "水", "木", "金", "土", "日"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

export const WEEKDAY_LABELS_VI = WEEKDAY_LABELS.vi;

export function weekdayLabel(iso: string, locale: Locale = "vi"): string {
  const idx = (fromISODate(iso).getDay() + 6) % 7;
  return WEEKDAY_LABELS[locale][idx];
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

/** Hạn nộp riêng (nếu có) thay vì deadline chính thức khi tính cảnh báo. */
export function effectiveDeadline(task: Task): string {
  return task.personalDeadline || task.deadline;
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

/** Xác định góc Eisenhower từ độ khó + mức ảnh hưởng + deadline gần. */
export function deriveQuadrant(
  task: Pick<Task, "difficulty" | "impact" | "deadline">,
): Task["quadrant"] {
  const important =
    task.impact === "high" ||
    task.impact === "medium" ||
    task.difficulty === "hard";
  const urgent = task.difficulty === "hard" || daysUntil(task.deadline) <= 2;
  if (important && urgent) return "important_urgent";
  if (important && !urgent) return "important_not_urgent";
  if (!important && urgent) return "not_important_urgent";
  return "not_important_not_urgent";
}

// ---------------------------------------------------------- priority ------

/**
 * Thuật toán gợi ý thứ tự ưu tiên (màn 9):
 *  - Deadline càng gần → điểm càng cao
 *  - Độ khó cao → nhiều giờ cần → nên làm sớm
 *  - Mức ảnh hưởng cao → ưu tiên
 */
export function computePriority(tasks: Task[]): PriorityScore[] {
  const scored = tasks
    .filter((t) => t.status !== "done")
    .map((task) => {
      const d = daysUntil(effectiveDeadline(task));
      const deadlineScore = d <= 0 ? 60 : d <= 2 ? 45 : d <= 7 ? 30 : d <= 14 ? 18 : 8;
      const difficultyScore = task.difficulty === "hard" ? 25 : task.difficulty === "medium" ? 15 : 8;
      const impactScore = task.impact === "high" ? 25 : task.impact === "medium" ? 15 : 8;
      const blockedPenalty = task.status === "blocked" ? -10 : 0;
      const score = deadlineScore + difficultyScore + impactScore + blockedPenalty;
      return { task, score, deadlineDays: d };
    });
  return scored
    .sort((a, b) => b.score - a.score)
    .map(({ task, score, deadlineDays }) => ({
      task,
      score,
      reason: priorityReason(deadlineDays, task),
    }));
}

/** Lý do ưu tiên — dùng chuỗi đã dịch, không phụ thuộc locale runtime. */
function priorityReason(days: number, task: Task): string {
  if (days < 0) return "overdue";
  if (days === 0) return "dueToday";
  const impact = task.impact === "high" ? "high" : task.impact === "medium" ? "medium" : "low";
  const difficulty = task.difficulty === "hard" ? "hard" : task.difficulty === "medium" ? "medium" : "easy";
  return `soon:${days}:${impact}:${difficulty}`;
}

// --------------------------------------------------------- conflicts ------

/**
 * Màn 19 — cảnh báo task trùng ngày nộp hoặc sát giờ.
 * Trả về dữ liệu thô; thông điệp được dịch ở tầng UI.
 */
export function detectConflicts(tasks: Task[], closeDays = 2): ConflictAlert[] {
  const active = tasks.filter((t) => t.status !== "done" && t.deadline);
  const byDate = new Map<string, Task[]>();
  for (const task of active) {
    const date = task.deadline;
    byDate.set(date, [...(byDate.get(date) ?? []), task]);
  }

  const alerts: ConflictAlert[] = [];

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

  return alerts.sort((a, b) => a.date.localeCompare(b.date));
}

// ------------------------------------------------------- peak mode --------

/** Màn 22 — Chế độ Cao điểm ẩn/đẩy lùi task Câu lạc bộ & Sở thích. */
export function applyPeakMode(state: TrackerState): Task[] {
  if (!state.peakMode.enabled) return state.tasks;
  return state.tasks.filter((t) => !PEAK_MODE_HIDDEN_CATEGORIES.includes(t.category));
}

/** Các task bị ẩn bởi Chế độ Cao điểm (hiển thị ở chế độ tắt để khôi phục). */
export function hiddenByPeakMode(state: TrackerState): Task[] {
  if (!state.peakMode.enabled) return [];
  return state.tasks.filter((t) => PEAK_MODE_HIDDEN_CATEGORIES.includes(t.category));
}

// ------------------------------------------------------ time blocks -------

export function blocksForDate(blocks: TimeBlock[], date: string): TimeBlock[] {
  return blocks.filter((b) => b.date === date).sort((a, b) => a.startHour - b.startHour);
}

/** Tổng giờ đã time-block trong tuần. */
export function weeklyBlockedHours(blocks: TimeBlock[], weekStart: string): number {
  const days = new Set(weekDays(weekStart));
  return blocks.filter((b) => days.has(b.date)).reduce((s, b) => s + b.durationHours, 0);
}

/** Kiểm tra vượt ngân sách thời gian — màn 14. */
export function budgetStatus(
  state: TrackerState,
): { dayHours: number; weekHours: number; overDay: boolean; overWeek: boolean } {
  const week = new Set(weekDays(state.weekStart));
  const dayHours = state.tasks
    .filter((t) => t.deadline && week.has(t.deadline))
    .reduce((s, t) => s + t.estimateHours, 0);
  const weekHours = state.tasks.reduce((s, t) => s + t.estimateHours, 0);
  return {
    dayHours,
    weekHours,
    overDay: dayHours > state.timeBudget.maxHoursPerDay,
    overWeek: weekHours > state.timeBudget.maxHoursPerWeek,
  };
}

// ----------------------------------------------------- notifications ------

/** Màn 20 — sinh thông báo nhắc theo Personal Deadline. */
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

// ------------------------------------------------------ quiet hours -------

/** Màn 17 — kiểm tra một giờ có nằm trong khung giờ im lặng không. */
export function isWithinQuietHours(quiet: TrackerState["quietHours"], hour: number): boolean {
  if (!quiet.enabled) return false;
  const { startHour, endHour } = quiet;
  // Khung giờ có thể vượt qua nửa đêm (ví dụ 22 → 7).
  if (startHour === endHour) return false;
  if (startHour < endHour) return hour >= startHour && hour < endHour;
  return hour >= startHour || hour < endHour;
}

// ------------------------------------------------------ opportunities -----

/** Màn 11 — lọc cơ hội theo loại. */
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
