/**
 * Domain model — MVP Phase 2: Quản lý Thời gian & Deadline cho Sinh viên Việt Nhật.
 *
 * Bám sát bản SPEC Phase 2:
 *   - Tách bạch chế độ Cá nhân / Nhóm (workspaceMode + Task.scope)
 *   - Chức năng 1: Tạo/Sửa/Xóa Task tinh gọn kèm 3 Template, Ma trận Eisenhower 4 góc + lọc nhanh, Bảng tổng quan tuần Responsive
 *   - Chức năng 2: Lịch học / ca làm thêm / thực tập cố định + Cảnh báo đỏ trùng hạn & quá tải
 *   - Chức năng 4: Personal Deadline (sớm 1–2 ngày, validate maxDate) + Nhắc việc tự động (Email / PWA / Bot)
 *   - Chức năng 5: Time-blocking đơn giản hóa (trục giờ đêm 07:00–03:00) + Daily Capacity Bar
 */

import type { Locale } from "./i18n/types";

// ---------------------------------------------------------------- enums ----

export type WorkspaceMode = "personal" | "group";

export type ThemeMode = "light" | "dark" | "system";

export type TaskTemplateId = "homework" | "lab_report" | "group_project";

export type FixedScheduleKind = "class" | "parttime" | "internship";

export type ReminderChannel = "email" | "telegram_bot" | "pwa_in_app";

export type ProgressStatus = "not_started" | "in_progress" | "blocked" | "done";

/** Danh sách trạng thái — nhãn lấy từ i18n key `status.<value>`. */
export const PROGRESS_STATUSES: {
  value: ProgressStatus;
  labelKey: `status.${ProgressStatus}`;
  badgeClass: string;
  weight: number;
}[] = [
  {
    value: "not_started",
    labelKey: "status.not_started",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/80 dark:text-slate-200 dark:border-slate-700",
    weight: 0,
  },
  {
    value: "in_progress",
    labelKey: "status.in_progress",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
    weight: 0.5,
  },
  {
    value: "blocked",
    labelKey: "status.blocked",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
    weight: 0.5,
  },
  {
    value: "done",
    labelKey: "status.done",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    weight: 1,
  },
];

export const STATUS_BY_VALUE = Object.fromEntries(
  PROGRESS_STATUSES.map((s) => [s.value, s]),
) as Record<ProgressStatus, (typeof PROGRESS_STATUSES)[number]>;

export type Difficulty = "easy" | "medium" | "hard";

export const DIFFICULTIES: { value: Difficulty; labelKey: `difficulty.${Difficulty}` }[] = [
  { value: "easy", labelKey: "difficulty.easy" },
  { value: "medium", labelKey: "difficulty.medium" },
  { value: "hard", labelKey: "difficulty.hard" },
];

export const DIFFICULTY_BY_VALUE = Object.fromEntries(
  DIFFICULTIES.map((d) => [d.value, d]),
) as Record<Difficulty, (typeof DIFFICULTIES)[number]>;

export type Impact = "high" | "medium" | "low";

export const IMPACTS: { value: Impact; labelKey: `impact.${Impact}` }[] = [
  { value: "high", labelKey: "impact.high" },
  { value: "medium", labelKey: "impact.medium" },
  { value: "low", labelKey: "impact.low" },
];

export const IMPACT_BY_VALUE = Object.fromEntries(
  IMPACTS.map((i) => [i.value, i]),
) as Record<Impact, (typeof IMPACTS)[number]>;

/** Góc ma trận Eisenhower — Chức năng 1. */
export type Quadrant =
  | "important_urgent"
  | "important_not_urgent"
  | "not_important_urgent"
  | "not_important_not_urgent";

export const QUADRANTS: {
  value: Quadrant;
  labelKey: `quadrant.${Quadrant}`;
  hintKey: `quadrant.hint.${Quadrant}`;
  columnClass: string;
  accentClass: string;
  badgeClass: string;
  order: number;
}[] = [
  {
    value: "important_urgent",
    labelKey: "quadrant.important_urgent",
    hintKey: "quadrant.hint.important_urgent",
    columnClass:
      "border-red-200/80 bg-red-50/40 dark:border-red-500/25 dark:bg-red-950/20",
    accentClass: "bg-red-600 dark:bg-red-500",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/80",
    order: 0,
  },
  {
    value: "important_not_urgent",
    labelKey: "quadrant.important_not_urgent",
    hintKey: "quadrant.hint.important_not_urgent",
    columnClass:
      "border-teal-200/80 bg-teal-50/40 dark:border-teal-500/25 dark:bg-teal-950/20",
    accentClass: "bg-teal-600 dark:bg-teal-500",
    badgeClass:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/80",
    order: 1,
  },
  {
    value: "not_important_urgent",
    labelKey: "quadrant.not_important_urgent",
    hintKey: "quadrant.hint.not_important_urgent",
    columnClass:
      "border-amber-200/80 bg-amber-50/40 dark:border-amber-500/25 dark:bg-amber-950/20",
    accentClass: "bg-amber-500",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80",
    order: 2,
  },
  {
    value: "not_important_not_urgent",
    labelKey: "quadrant.not_important_not_urgent",
    hintKey: "quadrant.hint.not_important_not_urgent",
    columnClass:
      "border-slate-200/80 bg-slate-50/50 dark:border-slate-700/60 dark:bg-slate-900/30",
    accentClass: "bg-slate-400 dark:bg-slate-500",
    badgeClass:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    order: 3,
  },
];

export const QUADRANT_BY_VALUE = Object.fromEntries(
  QUADRANTS.map((q) => [q.value, q]),
) as Record<Quadrant, (typeof QUADRANTS)[number]>;

export type TaskCategory = "study" | "internship" | "work" | "club" | "personal";

export const TASK_CATEGORIES: { value: TaskCategory; labelKey: `category.${TaskCategory}` }[] = [
  { value: "study", labelKey: "category.study" },
  { value: "internship", labelKey: "category.internship" },
  { value: "work", labelKey: "category.work" },
  { value: "club", labelKey: "category.club" },
  { value: "personal", labelKey: "category.personal" },
];

export const CATEGORY_BY_VALUE = Object.fromEntries(
  TASK_CATEGORIES.map((c) => [c.value, c]),
) as Record<TaskCategory, (typeof TASK_CATEGORIES)[number]>;

export const PEAK_MODE_HIDDEN_CATEGORIES: TaskCategory[] = ["club", "personal"];

/** 3 mẫu tạo task nhanh — Chức năng 1 (Task 2). */
export interface TaskTemplatePreset {
  id: TaskTemplateId;
  estimateHours: number;
  personalOffsetDays: number;
  difficulty: Difficulty;
  impact: Impact;
  quadrant: Quadrant;
  scope: WorkspaceMode;
  category: TaskCategory;
}

export const TASK_TEMPLATES: TaskTemplatePreset[] = [
  {
    id: "homework",
    estimateHours: 2,
    personalOffsetDays: 1,
    difficulty: "easy",
    impact: "medium",
    quadrant: "important_not_urgent",
    scope: "personal",
    category: "study",
  },
  {
    id: "lab_report",
    estimateHours: 4,
    personalOffsetDays: 2,
    difficulty: "medium",
    impact: "high",
    quadrant: "important_urgent",
    scope: "personal",
    category: "study",
  },
  {
    id: "group_project",
    estimateHours: 6,
    personalOffsetDays: 2,
    difficulty: "hard",
    impact: "high",
    quadrant: "important_urgent",
    scope: "group",
    category: "study",
  },
];

// ---------------------------------------------------------------- models ----

export interface Task {
  id: string;
  /** Phạm vi Cá nhân hoặc Nhóm — tách bạch rõ ở Phase 2. */
  scope: WorkspaceMode;
  /** Mẫu đã dùng (nếu tạo từ Template). */
  templateId?: TaskTemplateId;
  /** Nhóm tính năng / học phần. */
  feature: string;
  /** Tên nhiệm vụ (bắt buộc). */
  title: string;
  /** Môn học / Dự án. */
  subject: string;
  /** Mô tả chi tiết. */
  detail: string;
  /** Hạn chính thức (ISO yyyy-mm-dd, bắt buộc). */
  deadline: string;
  /** Hạn nộp riêng (ISO yyyy-mm-dd, bắt buộc < deadline ít nhất 1 ngày nếu có). */
  personalDeadline: string;
  /** Người phụ trách chính. */
  assignee: string;
  difficulty: Difficulty;
  impact: Impact;
  quadrant: Quadrant;
  /** Thời gian ước tính hoàn thành (giờ, > 0). */
  estimateHours: number;
  status: ProgressStatus;
  issues: string;
  memo: string;
  category: TaskCategory;
  /** Khung giờ đã time-block trên Lịch tuần (hỗ trợ startHour 7..26 cho giờ đêm). */
  blocks: TimeBlock[];
  createdAt: string;
  updatedAt: string;
}

/** Khung giờ trong lịch tuần — hỗ trợ 07:00 → 03:00 sáng hôm sau (startHour: 7..26). */
export interface TimeBlock {
  id: string;
  /** ISO date của ngày (yyyy-mm-dd). */
  date: string;
  /** Giờ bắt đầu: 7..23 (trong ngày), 24 = 00:00, 25 = 01:00, 26 = 02:00. */
  startHour: number;
  /** Số giờ kéo dài (1..8). */
  durationHours: number;
}

/** Lịch học, ca làm thêm & thực tập cố định lặp lại hàng tuần — Chức năng 2 (Task 5). */
export interface FixedScheduleSlot {
  id: string;
  title: string;
  kind: FixedScheduleKind;
  /** 0 = Thứ 2, 1 = Thứ 3, ..., 6 = Chủ nhật. */
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Giờ bắt đầu (6..26). */
  startHour: number;
  /** Giờ kết thúc (7..27, luôn > startHour). */
  endHour: number;
  location?: string;
}

/** Thành viên nhóm (chế độ Nhóm) + 工数上限 (giờ rảnh). */
export interface Member {
  id: string;
  name: string;
  capacityHours: number;
  freeSlots: TimeBlock[];
}

/** Ngân sách thời gian — cơ sở cho Daily Capacity Bar & cảnh báo quá tải. */
export interface TimeBudget {
  /** Giờ tối đa có thể học/làm bài tập trong một ngày. */
  maxHoursPerDay: number;
  /** Giờ tối đa trong một tuần. */
  maxHoursPerWeek: number;
}

/** Cấu hình nhắc việc tự động theo Personal Deadline — Chức năng 4 (Task 8). */
export interface ReminderDeliveryLog {
  id: string;
  channel: ReminderChannel;
  recipient: string;
  subject: string;
  preview: string;
  sentAt: string;
  isTest?: boolean;
}

export interface ReminderSettings {
  enabled: boolean;
  channel: ReminderChannel;
  emailAddress: string;
  telegramHandle: string;
  remindDaysBefore: 1 | 2;
  dailyReminderHour: number;
  deliveryLog: ReminderDeliveryLog[];
}

/** Legacy types kept for data compatibility on migration. */
export interface QuietHours {
  enabled: boolean;
  startHour: number;
  endHour: number;
}

export interface PeakMode {
  enabled: boolean;
  pushedToWeekOf: string;
}

export interface StudentProfile {
  fullName: string;
  faculty: string;
  year: number;
  gender: "male" | "female" | "other" | "unspecified";
  studentId: string;
  onboarded: boolean;
  profileCompleted: boolean;
}

export interface AuthSession {
  provider: "email" | "google" | "test";
  email: string;
  createdAt: string;
}

export interface CalendarConnection {
  connected: boolean;
  accountEmail: string;
  connectedAt: string;
  calendars: CalendarKind[];
}

export type CalendarKind = "class" | "work" | "club" | "other";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  startHour: number;
  durationHours: number;
  kind: CalendarKind;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  taskId?: string;
  channel?: ReminderChannel;
  muted?: boolean;
}

export interface MeetingSlot {
  id: string;
  date: string;
  startHour: number;
  durationHours: number;
  availableMemberIds: string[];
  votes: string[];
}

export interface ExtensionRequest {
  id: string;
  taskId: string;
  requestedDays: number;
  newDeadline: string;
  message: string;
  template: "vi" | "en" | "ja";
  createdAt: string;
}

export type OpportunityKind = "scholarship" | "subsidy" | "parttime";

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  kind: OpportunityKind;
  deadline: string;
  amount: string;
  description: string;
  sourceUrl: string;
  saved: boolean;
}

export interface TrackerState {
  profile: StudentProfile;
  session: AuthSession | null;
  calendarConnection: CalendarConnection;
  onboardingSeen: boolean;
  startCompleted: boolean;
  contentLocale: Locale;
  /** Chế độ làm việc: tách bạch Cá nhân và Nhóm ngay từ đầu (Phase 2). */
  workspaceMode: WorkspaceMode;
  /** Giao diện sáng / tối / theo hệ thống. */
  theme: ThemeMode;
  /** Đánh dấu có phải tài khoản test demo sẵn dữ liệu không. */
  isTestAccount: boolean;
  tasks: Task[];
  /** Lịch học, thực tập & làm thêm cố định hàng tuần. */
  fixedSchedule: FixedScheduleSlot[];
  members: Member[];
  timeBudget: TimeBudget;
  /** Cấu hình thông báo tự động (Email / Bot / PWA tránh giới hạn iOS). */
  reminderSettings: ReminderSettings;
  quietHours: QuietHours;
  peakMode: PeakMode;
  calendarEvents: CalendarEvent[];
  notifications: AppNotification[];
  meetingSlots: MeetingSlot[];
  extensionRequests: ExtensionRequest[];
  opportunities: Opportunity[];
  weekStart: string;
}

// ----------------------------------------------------------- derived ------

export interface WorkloadRow {
  member: Member;
  tasks: Task[];
  estimateTotal: number;
  capacityHours: number;
  utilization: number;
  progress: number;
}

export type ConflictKind = "same_day" | "too_close" | "daily_overload" | "fixed_overlap";

export interface ConflictAlert {
  id: string;
  taskIds: string[];
  date: string;
  totalHours: number;
  kind: ConflictKind;
  gapDays?: number;
  /** Với `daily_overload`: quỹ giờ rảnh ngày hiện tại. */
  capacityHours?: number;
  /** Với `fixed_overlap`: tên ca cố định bị đè lên. */
  fixedTitle?: string;
  /** Với `fixed_overlap`: khung giờ bị trùng. */
  overlapRange?: string;
}

export interface PriorityScore {
  task: Task;
  score: number;
  reason: string;
}

export interface DailyBlockOverlap {
  taskId: string;
  taskTitle: string;
  blockId: string;
  fixedSlotId: string;
  fixedTitle: string;
  startHour: number;
  endHour: number;
}

export interface DailyCapacitySummary {
  date: string;
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Tổng giờ của các ca học / làm thêm cố định trong ngày. */
  fixedHours: number;
  /** Quỹ giờ học/làm task thực tế còn lại trong ngày (trừ bớt tác động lịch cố định). */
  availableHours: number;
  /** Tổng giờ đã xếp Time-blocking trong ngày. */
  blockedHours: number;
  /** Tổng giờ của các task có deadline chính thức rơi vào ngày này. */
  dueHours: number;
  /** % công suất đã sử dụng so với availableHours (có thể > 100). */
  utilizationPct: number;
  /** True nếu vượt 100% công suất ngày. */
  isOverloaded: boolean;
  /** Danh sách các block bị xếp đè lên lịch cố định. */
  overlaps: DailyBlockOverlap[];
  /** Các khung giờ trống gợi ý (bắt đầu từ startHour, độ dài duration). */
  suggestedFreeSlots: { startHour: number; endHour: number }[];
}

export type TaskSortBy = "deadline" | "personal_deadline" | "priority" | "hours";
