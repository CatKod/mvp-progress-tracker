/**
 * Domain model — Quản lý Thời gian & Task cho Sinh viên.
 *
 * Bám theo sơ đồ chuyển màn hình `screen-flow.drawio`:
 *   - Màn 1  Splash
 *   - Màn 2  Onboarding
 *   - Màn 3  Đăng nhập / Đăng ký
 *   - Màn 4  Kết nối Google Calendar
 *   - Màn 5  Hồ sơ sinh viên
 *   - Màn 6  Trang chủ (Dashboard tuần)
 *   - Màn 7  Task Board (Ma trận Eisenhower)
 *   - Màn 8  Lịch tuần — Time-blocking
 *   - Màn 9  Đánh giá & Ưu tiên
 *   - Màn 10 Nhóm học tập
 *   - Màn 11 Cơ hội & Hỗ trợ
 *   - Màn 12 Cài đặt
 *   - Màn 13 Chi tiết Task
 *   - Màn 14 Ngân sách thời gian
 *   - Màn 15 Personal Deadline
 *   - Màn 16 Bảng khối lượng nhóm
 *   - Màn 17 Khung giờ im lặng
 *   - Màn 18 Thêm / Sửa / Xóa Task
 *   - Màn 19 Cảnh báo trùng deadline
 *   - Màn 20 Trung tâm Thông báo
 *   - Màn 21 Task của tôi / Lịch nhóm
 *   - Màn 22 Chế độ Cao điểm
 *   - Màn 23 Gia hạn deadline
 *   - Màn 24 Bình chọn lịch họp nhóm
 *
 * Lưu ý: nhãn hiển thị KHÔNG nằm ở đây. Tất cả chuỗi giao diện nằm trong
 * `src/lib/i18n/` để đổi ngôn ngữ (vi / ja / en) được nhất quán.
 */

// ---------------------------------------------------------------- enums ----

export type ProgressStatus = "not_started" | "in_progress" | "blocked" | "done";

/** Danh sách trạng thái — nhãn lấy từ i18n key `status.<value>`. */
export const PROGRESS_STATUSES: {
  value: ProgressStatus;
  /** Key trong dictionary i18n. */
  labelKey: `status.${ProgressStatus}`;
  badgeClass: string;
  /** Hệ số tiến độ khi tính % hoàn thành. */
  weight: number;
}[] = [
  {
    value: "not_started",
    labelKey: "status.not_started",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    weight: 0,
  },
  {
    value: "in_progress",
    labelKey: "status.in_progress",
    badgeClass: "bg-blue-100 text-blue-700 border-blue-200",
    weight: 0.5,
  },
  {
    value: "blocked",
    labelKey: "status.blocked",
    badgeClass: "bg-red-100 text-red-700 border-red-200",
    weight: 0.5,
  },
  {
    value: "done",
    labelKey: "status.done",
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-200",
    weight: 1,
  },
];

export const STATUS_BY_VALUE = Object.fromEntries(
  PROGRESS_STATUSES.map((s) => [s.value, s]),
) as Record<ProgressStatus, (typeof PROGRESS_STATUSES)[number]>;

/** Độ khó — màn 9. */
export type Difficulty = "easy" | "medium" | "hard";

export const DIFFICULTIES: { value: Difficulty; labelKey: `difficulty.${Difficulty}` }[] = [
  { value: "easy", labelKey: "difficulty.easy" },
  { value: "medium", labelKey: "difficulty.medium" },
  { value: "hard", labelKey: "difficulty.hard" },
];

export const DIFFICULTY_BY_VALUE = Object.fromEntries(
  DIFFICULTIES.map((d) => [d.value, d]),
) as Record<Difficulty, (typeof DIFFICULTIES)[number]>;

/** Mức độ ảnh hưởng — màn 9. */
export type Impact = "high" | "medium" | "low";

export const IMPACTS: { value: Impact; labelKey: `impact.${Impact}` }[] = [
  { value: "high", labelKey: "impact.high" },
  { value: "medium", labelKey: "impact.medium" },
  { value: "low", labelKey: "impact.low" },
];

export const IMPACT_BY_VALUE = Object.fromEntries(
  IMPACTS.map((i) => [i.value, i]),
) as Record<Impact, (typeof IMPACTS)[number]>;

/** Góc ma trận Eisenhower — màn 7. */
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
}[] = [
  {
    value: "important_urgent",
    labelKey: "quadrant.important_urgent",
    hintKey: "quadrant.hint.important_urgent",
    columnClass: "border-red-200 bg-red-50/50 dark:border-red-500/30 dark:bg-red-950/30",
    accentClass: "bg-red-500",
  },
  {
    value: "important_not_urgent",
    labelKey: "quadrant.important_not_urgent",
    hintKey: "quadrant.hint.important_not_urgent",
    columnClass: "border-blue-200 bg-blue-50/50 dark:border-blue-500/30 dark:bg-blue-950/30",
    accentClass: "bg-blue-500",
  },
  {
    value: "not_important_urgent",
    labelKey: "quadrant.not_important_urgent",
    hintKey: "quadrant.hint.not_important_urgent",
    columnClass: "border-amber-200 bg-amber-50/50 dark:border-amber-500/30 dark:bg-amber-950/30",
    accentClass: "bg-amber-500",
  },
  {
    value: "not_important_not_urgent",
    labelKey: "quadrant.not_important_not_urgent",
    hintKey: "quadrant.hint.not_important_not_urgent",
    columnClass:
      "border-slate-200 bg-slate-50/60 dark:border-slate-500/25 dark:bg-slate-900/40",
    accentClass: "bg-slate-400",
  },
];

export const QUADRANT_BY_VALUE = Object.fromEntries(
  QUADRANTS.map((q) => [q.value, q]),
) as Record<Quadrant, (typeof QUADRANTS)[number]>;

/** Phân loại nguồn việc — dùng cho Chế độ Cao điểm (màn 22). */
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

/** Loại việc bị ẩn khi bật Chế độ Cao điểm. */
export const PEAK_MODE_HIDDEN_CATEGORIES: TaskCategory[] = ["club", "personal"];

// ---------------------------------------------------------------- models ----

export interface Task {
  id: string;
  /** 功能 — Tính năng (nhóm chức năng của MVP). */
  feature: string;
  /** タスク — Tên nhiệm vụ. */
  title: string;
  /** Môn học / nhóm — hiển thị ở màn 13. */
  subject: string;
  /** 詳細 — Mô tả chi tiết. */
  detail: string;
  /** 開発期限 — Hạn chính thức (ISO yyyy-mm-dd). */
  deadline: string;
  /** Hạn nộp riêng (màn 15), luôn sớm hơn deadline chính thức 1–2 ngày. */
  personalDeadline: string;
  /** 担当者 — Người phụ trách (tên thành viên nhóm). */
  assignee: string;
  /** Độ khó (màn 9). */
  difficulty: Difficulty;
  /** Mức độ ảnh hưởng (màn 9). */
  impact: Impact;
  /** Góc Eisenhower (màn 7). */
  quadrant: Quadrant;
  /** 見積もり(h) — Ước tính giờ. */
  estimateHours: number;
  /** 進捗状況 — Tình trạng. */
  status: ProgressStatus;
  /** 問題点・原因・対策 — Vấn đề / Nguyên nhân / Đối tác. */
  issues: string;
  /** メモ — Ghi chú. */
  memo: string;
  category: TaskCategory;
  /** Khung giờ đã time-block trong tuần (màn 8). */
  blocks: TimeBlock[];
  createdAt: string;
  updatedAt: string;
}

/** Khung giờ trong lịch tuần — màn 8. */
export interface TimeBlock {
  id: string;
  /** ISO date của ngày (yyyy-mm-dd). */
  date: string;
  /** Giờ bắt đầu, số giờ 0–23. */
  startHour: number;
  /** Số giờ kéo dài. */
  durationHours: number;
}

/** 表1：工数管理表 — Thành viên + giờ rản (工数上限). */
export interface Member {
  id: string;
  name: string;
  /** 工数上限(h) — giờ có thể phân bổ trong kỳ. */
  capacityHours: number;
  /** Khung giờ rảnh (màn 5 / màn 21). */
  freeSlots: TimeBlock[];
}

/** Ngân sách thời gian — màn 14. */
export interface TimeBudget {
  /** Giờ tối đa học/làm trong một ngày. */
  maxHoursPerDay: number;
  /** Giờ tối đa trong một tuần. */
  maxHoursPerWeek: number;
}

/** Khung giờ im lặng — màn 17. */
export interface QuietHours {
  enabled: boolean;
  /** Giờ bắt đầu (0–23). */
  startHour: number;
  /** Giờ kết thúc (0–23). */
  endHour: number;
}

/** Chế độ Cao điểm — màn 22. */
export interface PeakMode {
  enabled: boolean;
  /** Tuần bắt đầu từ (ISO date) mà các task bị đẩy lùi. */
  pushedToWeekOf: string;
}

/** Hồ sơ sinh viên — màn 5. */
export interface StudentProfile {
  fullName: string;
  /** Ngành học. */
  faculty: string;
  /** Năm học (1–5). */
  year: number;
  /** Giới tính. */
  gender: "male" | "female" | "other" | "unspecified";
  /** MSSV. */
  studentId: string;
  /** Đã bật/tắt onboarding. */
  onboarded: boolean;
  /** Đã hoàn tất màn hồ sơ (màn 5) — mở khoá các màn phía sau. */
  profileCompleted: boolean;
}

/** Kết quả đăng nhập — màn 3 (mô phỏng, lưu cục bộ). */
export interface AuthSession {
  /** Đăng nhập bằng email/mật khẩu hay Google. */
  provider: "email" | "google";
  email: string;
  /** Chỉ lưu email + provider, không lưu mật khẩu. */
  createdAt: string;
}

/** Kết nối Google Calendar — màn 4 (mô phỏng). */
export interface CalendarConnection {
  connected: boolean;
  /** Email tài khoản Google đã kết nối. */
  accountEmail: string;
  /** Thời điểm kết nối. */
  connectedAt: string;
  /** Loại lịch đã chọn quyền đọc. */
  calendars: CalendarKind[];
}

export type CalendarKind = "class" | "work" | "club" | "other";

/** Lịch sự kiện từ Google Calendar — màn 4 / màn 8 (dữ liệu mô phỏng). */
export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  startHour: number;
  durationHours: number;
  kind: CalendarKind;
}

/** Thông báo — màn 20. */
export interface AppNotification {
  id: string;
  title: string;
  body: string;
  /** ISO datetime. */
  at: string;
  read: boolean;
  taskId?: string;
  /** True nếu thông báo được sinh trong khung giờ im lặng. */
  muted?: boolean;
}

/** Đề xuất lịch họp nhóm — màn 24. */
export interface MeetingSlot {
  id: string;
  date: string;
  startHour: number;
  durationHours: number;
  /** Thành viên bật được slot này. */
  availableMemberIds: string[];
  /** Số phiếu đồng ý đã gửi. */
  votes: string[];
}

/** Lịch sử gia hạn — màn 23. */
export interface ExtensionRequest {
  id: string;
  taskId: string;
  requestedDays: number;
  newDeadline: string;
  message: string;
  template: "vi" | "en" | "ja";
  createdAt: string;
}

/** Cơ hội & Hỗ trợ — màn 11. */
export type OpportunityKind = "scholarship" | "subsidy" | "parttime";

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  kind: OpportunityKind;
  /** Hạn ứng tuyển (ISO yyyy-mm-dd). */
  deadline: string;
  /** Mức hỗ trợ / thu nhập, dạng text vì đơn vị khác nhau. */
  amount: string;
  description: string;
  sourceUrl: string;
  /** Người dùng đã lưu cơ hội này chưa. */
  saved: boolean;
}

import type { Locale } from "./i18n/types";

export interface TrackerState {
  profile: StudentProfile;
  /** Phiên đăng nhập hiện tại (màn 3) — null nghĩa là chưa đăng nhập. */
  session: AuthSession | null;
  /** Kết nối Google Calendar (màn 4). */
  calendarConnection: CalendarConnection;
  /** Người dùng đã xem qua onboarding (màn 2). */
  onboardingSeen: boolean;
  /**
   * Người dùng đã xem màn "Bắt đầu" (màn 0 — dẫn dắt lần đầu) hay chưa.
   * Nếu `false`, luồng đăng nhập sẽ dừng ở `/start` thay vì vào thẳng app.
   */
  startCompleted: boolean;
  /**
   * Ngôn ngữ của NỘI DUNG mẫu (tên task, thành viên, cơ hội, lịch).
   * Dùng để biết nội dung nào đang là "mặc định" — khi đổi ngôn ngữ, chỉ
   * những bản ghi còn nguyên mẫu mới được dịch lại.
   */
  contentLocale: Locale;
  tasks: Task[];
  members: Member[];
  timeBudget: TimeBudget;
  quietHours: QuietHours;
  peakMode: PeakMode;
  calendarEvents: CalendarEvent[];
  notifications: AppNotification[];
  meetingSlots: MeetingSlot[];
  extensionRequests: ExtensionRequest[];
  opportunities: Opportunity[];
  /** Ngày bắt đầu của tuần đang xem (ISO yyyy-mm-dd, luôn là thứ 2). */
  weekStart: string;
}

// ----------------------------------------------------------- derived ------

export interface WorkloadRow {
  member: Member;
  tasks: Task[];
  estimateTotal: number;
  capacityHours: number;
  /** 稼働率 — tổng ước tính / giờ rản. */
  utilization: number;
  /** Tiến độ trung bình của các task của thành viên (0–1). */
  progress: number;
}

export interface ConflictAlert {
  id: string;
  taskIds: string[];
  date: string;
  /** Tổng giờ ước tính của các task trùng nhau. */
  totalHours: number;
  kind: "same_day" | "too_close";
  /** Với `too_close`: số ngày cách nhau giữa hai deadline. */
  gapDays?: number;
}

export interface PriorityScore {
  task: Task;
  score: number;
  /** Giải thích ngắn vì sao task này được ưu tiên. */
  reason: string;
}
