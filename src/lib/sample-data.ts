import {
  addDays,
  applyPeakMode,
  buildWorkload,
  computePriority,
  detectConflicts,
  generateReminders,
  startOfWeek,
  toISODate,
  weekDays,
} from "./domain";
import type { Locale } from "./i18n/types";
import type {
  AppNotification,
  CalendarEvent,
  Member,
  Opportunity,
  Task,
  TrackerState,
} from "./types";

// --------------------------------------------------------- sample data ----

const now = () => new Date().toISOString();
const today = () => toISODate(new Date());

function mkTask(t: Partial<Task> & Pick<Task, "id" | "title" | "feature">): Task {
  return {
    subject: "",
    detail: "",
    deadline: addDays(today(), 7),
    personalDeadline: "",
    assignee: "",
    difficulty: "medium",
    impact: "medium",
    quadrant: "important_not_urgent",
    estimateHours: 8,
    status: "not_started",
    issues: "",
    memo: "",
    category: "study",
    blocks: [],
    createdAt: now(),
    updatedAt: now(),
    ...t,
  };
}

/**
 * Nội dung mẫu theo từng ngôn ngữ.
 *
 * Lý do tồn tại: bản demo trước đây để mọi chuỗi nội dung (tên task, thành
 * viên, cơ hội…) bằng tiếng Việt, khiến UI chuyển sang Nhật/Anh vẫn còn
 * tiếng Việt lẫn trong trang. Ở đây mỗi ngôn ngữ có một bộ mẫu riêng; khi
 * người dùng đổi ngôn ngữ, `resampleLocale()` sẽ thay nội dung của các
 * bản ghi mẫu (giữ nguyên id, deadline, tiến độ người dùng đã sửa).
 */
interface SampleContent {
  members: Member[];
  tasks: Omit<Task, "createdAt" | "updatedAt">[];
  calendar: CalendarEvent[];
  opportunities: Opportunity[];
  profile: { fullName: string; faculty: string };
}

// --------------------------------------------------------------- vi -------

const VI: SampleContent = {
  members: [
    { id: "m1", name: "Trưởng nhóm", capacityHours: 20, freeSlots: [] },
    { id: "m2", name: "Thành viên A", capacityHours: 20, freeSlots: [] },
    { id: "m3", name: "Thành viên B", capacityHours: 16, freeSlots: [] },
  ],
  tasks: [
    {
      id: "t1",
      feature: "Tính năng tạo & quản lý Task",
      title: "CRUD Task (Thêm / Sửa / Xóa)",
      subject: "CSDL",
      detail: "Màn hình nhập task: tiêu đề, deadline, độ khó, mức ảnh hưởng, hạn nộp riêng.",
      deadline: addDays(today(), 10),
      personalDeadline: addDays(today(), 8),
      assignee: "Trưởng nhóm",
      difficulty: "medium",
      impact: "high",
      quadrant: "important_urgent",
      estimateHours: 12,
      status: "in_progress",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t2",
      feature: "Tính năng tạo & quản lý Task",
      title: "Ma trận Eisenhower (phân loại theo ma trận)",
      subject: "CSDL",
      detail: "Hiển thị 4 góc phân loại, kéo thả task sang từng góc.",
      deadline: addDays(today(), 17),
      personalDeadline: "",
      assignee: "Thành viên A",
      difficulty: "medium",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 8,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t3",
      feature: "Tính năng tạo & quản lý Task",
      title: "Bảng lịch tuần (weekly board)",
      subject: "CSDL",
      detail: "Lưới 7 ngày × các khung giờ, hiển thị task theo tuần.",
      deadline: addDays(today(), 24),
      personalDeadline: "",
      assignee: "Thành viên A",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 10,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t4",
      feature: "Cảnh báo & Nhắc nhở",
      title: "Tự động cảnh báo khi nhiều task trùng deadline",
      subject: "Hệ thống",
      detail: "Kiểm tra theo ngày, hiển thị cảnh báo cho các task trùng hoặc sát giờ nộp.",
      deadline: addDays(today(), 20),
      personalDeadline: "",
      assignee: "Thành viên B",
      difficulty: "medium",
      impact: "medium",
      quadrant: "important_not_urgent",
      estimateHours: 8,
      status: "blocked",
      issues: "Chưa chốt được quy tắc \"sát giờ\" (mấy ngày được coi là trùng).",
      memo: "Cần hỏi lại giảng viên ở buổi review.",
      category: "study",
      blocks: [],
    },
    {
      id: "t5",
      feature: "Cảnh báo & Nhắc nhở",
      title: "Notification nhắc theo Personal Deadline",
      subject: "Hệ thống",
      detail: "Danh sách ngày nộp cá nhân, gửi thông báo đẩy.",
      deadline: addDays(today(), 28),
      personalDeadline: "",
      assignee: "Thành viên B",
      difficulty: "easy",
      impact: "medium",
      quadrant: "important_not_urgent",
      estimateHours: 6,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t6",
      feature: "Tích hợp lịch",
      title: "Time-blocking: kéo thả task vào lịch (Calendar)",
      subject: "Tích hợp",
      detail: "Tích hợp Google Calendar, kéo thả task vào khung giờ trống.",
      deadline: addDays(today(), 35),
      personalDeadline: "",
      assignee: "Trưởng nhóm",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 14,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t7",
      feature: "Tích hợp lịch",
      title: "Template email xin gia hạn tự động",
      subject: "Tiện ích",
      detail: "Sinh email tiếng Việt/Anh/Nhật theo task, copy vào clipboard.",
      deadline: addDays(today(), 31),
      personalDeadline: "",
      assignee: "Thành viên B",
      difficulty: "easy",
      impact: "low",
      quadrant: "not_important_not_urgent",
      estimateHours: 5,
      status: "in_progress",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t8",
      feature: "Thuật toán ưu tiên",
      title: "Gợi ý thứ tự ưu tiên theo deadline / độ khó / ảnh hưởng",
      subject: "Thuật toán",
      detail: "Tính điểm ưu tiên, sắp xếp danh sách task theo thứ tự đề xuất.",
      deadline: addDays(today(), 38),
      personalDeadline: "",
      assignee: "Trưởng nhóm",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 10,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t9",
      feature: "Nhóm học tập",
      title: "Bình chọn lịch họp nhóm (Meeting poll)",
      subject: "Tính năng",
      detail: "Đề xuất các khung giờ rảnh chung, thành viên bấm chọn.",
      deadline: addDays(today(), 14),
      personalDeadline: "",
      assignee: "Thành viên A",
      difficulty: "medium",
      impact: "medium",
      quadrant: "important_urgent",
      estimateHours: 6,
      status: "not_started",
      issues: "",
      memo: "",
      category: "club",
      blocks: [],
    },
    {
      id: "t10",
      feature: "Cơ hội & Hỗ trợ",
      title: "Module cơ hội việc làm thêm / học bổng",
      subject: "Tính năng",
      detail: "Danh sách cơ hội, lưu để xem sau.",
      deadline: addDays(today(), 45),
      personalDeadline: "",
      assignee: "Thành viên B",
      difficulty: "easy",
      impact: "low",
      quadrant: "not_important_not_urgent",
      estimateHours: 4,
      status: "not_started",
      issues: "",
      memo: "",
      category: "personal",
      blocks: [],
    },
  ],
  calendar: [
    { id: "c1", title: "CSDL — Giảng viên A", date: addDays(today(), 1), startHour: 8, durationHours: 2, kind: "class" },
    { id: "c2", title: "CSDL — Giảng viên B", date: addDays(today(), 2), startHour: 13, durationHours: 2, kind: "class" },
    { id: "c3", title: "Ca làm thêm", date: addDays(today(), 3), startHour: 18, durationHours: 4, kind: "work" },
    { id: "c4", title: "CLB Tiếng Anh", date: addDays(today(), 4), startHour: 19, durationHours: 2, kind: "club" },
  ],
  opportunities: [
    {
      id: "o1",
      title: "Học bổng khuyến khích học tập",
      organization: "Đoàn trường",
      kind: "scholarship",
      deadline: addDays(today(), 12),
      amount: "5.000.000đ / năm",
      description:
        "Hỗ trợ học phí cho sinh viên đạt GPA từ 3.5 trở lên, điều kiện nộp hồ sơ trước hạn.",
      sourceUrl: "https://example.edu/scholarship",
      saved: false,
    },
    {
      id: "o2",
      title: "Trợ cấp sinh hoạt",
      organization: "Phòng Hỗ trợ người học",
      kind: "subsidy",
      deadline: addDays(today(), 5),
      amount: "1.200.000đ / tháng",
      description: "Trợ cấp hỗ trợ sinh hoạt, tự động gia hạn mỗi học kỳ nếu đủ điều kiện.",
      sourceUrl: "https://example.edu/subsidy",
      saved: true,
    },
    {
      id: "o3",
      title: "Trợ giảng CSDL (part-time)",
      organization: "Khoa Công nghệ Phần mềm",
      kind: "parttime",
      deadline: addDays(today(), 20),
      amount: "120.000đ / giờ",
      description: "Trợ giảng lớp CSDL, 2 buổi/tuần, ưu tiên sinh viên năm 3 trở lên.",
      sourceUrl: "https://example.edu/jobs/ta",
      saved: false,
    },
    {
      id: "o4",
      title: "Học bổng đỏng đảo khoa",
      organization: "Nhà trường",
      kind: "scholarship",
      deadline: addDays(today(), 30),
      amount: "3.000.000đ / năm",
      description: "Dành cho sinh viên có thành tích học tập xuất sắc trong năm học vừa qua.",
      sourceUrl: "https://example.edu/hbsk",
      saved: false,
    },
    {
      id: "o5",
      title: "Trợ cấp giao nhà trọ",
      organization: "Đoàn Thanh niên",
      kind: "subsidy",
      deadline: addDays(today(), 18),
      amount: "800.000đ / tháng",
      description: "Hỗ trợ chi phí thuê trọ cho sinh viên ngoại tỉnh.",
      sourceUrl: "https://example.edu/rent",
      saved: false,
    },
    {
      id: "o6",
      title: "Làm thêm giao hàng weekend",
      organization: "Công ty ABC",
      kind: "parttime",
      deadline: addDays(today(), 8),
      amount: "150.000đ / ca",
      description: "Ca 4 tiếng thứ 7 và chủ nhật, gần khuôn viên trường.",
      sourceUrl: "https://example.com/jobs/delivery",
      saved: false,
    },
  ],
  profile: { fullName: "Nguyễn Văn A", faculty: "Kỹ thuật Phần mềm" },
};

// --------------------------------------------------------------- ja -------

const JA: SampleContent = {
  members: [
    { id: "m1", name: "グループリーダー", capacityHours: 20, freeSlots: [] },
    { id: "m2", name: "メンバーA", capacityHours: 20, freeSlots: [] },
    { id: "m3", name: "メンバーB", capacityHours: 16, freeSlots: [] },
  ],
  tasks: [
    {
      id: "t1",
      feature: "タスク管理機能",
      title: "タスクCRUD（追加・編集・削除）",
      subject: "CSDL",
      detail: "タスク入力画面：タイトル、締切、難易度、影響度、個人締切。",
      deadline: addDays(today(), 10),
      personalDeadline: addDays(today(), 8),
      assignee: "グループリーダー",
      difficulty: "medium",
      impact: "high",
      quadrant: "important_urgent",
      estimateHours: 12,
      status: "in_progress",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t2",
      feature: "タスク管理機能",
      title: " Eisenhowerマトリクスによる分類",
      subject: "CSDL",
      detail: "4つの象限を表示し、ドラッグ＆ドロップで分類。",
      deadline: addDays(today(), 17),
      personalDeadline: "",
      assignee: "メンバーA",
      difficulty: "medium",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 8,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t3",
      feature: "タスク管理機能",
      title: "週間スケジュール表（weekly board）",
      subject: "CSDL",
      detail: "7日間×時間帯のグリッドで週のタスクを表示。",
      deadline: addDays(today(), 24),
      personalDeadline: "",
      assignee: "メンバーA",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 10,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t4",
      feature: "アラート・リマインド",
      title: "締切が重複したタスクの自動アラート",
      subject: "システム",
      detail: "日ごとに検査し、締切が重複または近接するタスクを警告。",
      deadline: addDays(today(), 20),
      personalDeadline: "",
      assignee: "メンバーB",
      difficulty: "medium",
      impact: "medium",
      quadrant: "important_not_urgent",
      estimateHours: 8,
      status: "blocked",
      issues: "「近接」の判定ルール（何日未満で重複とするか）が未確定。",
      memo: "レビュー時に担当教員へ確認する。",
      category: "study",
      blocks: [],
    },
    {
      id: "t5",
      feature: "アラート・リマインド",
      title: "個人締切による通知リマインド",
      subject: "システム",
      detail: "個人の締切一覧を生成し、プッシュ通知を送信。",
      deadline: addDays(today(), 28),
      personalDeadline: "",
      assignee: "メンバーB",
      difficulty: "easy",
      impact: "medium",
      quadrant: "important_not_urgent",
      estimateHours: 6,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t6",
      feature: "カレンダー連携",
      title: "Time-blocking：タスクをカレンダーに配置",
      subject: "連携",
      detail: "Google Calendarと統合し、空き時間帯へドラッグ＆ドロップ。",
      deadline: addDays(today(), 35),
      personalDeadline: "",
      assignee: "グループリーダー",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 14,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t7",
      feature: "カレンダー連携",
      title: "締切延長メールテンプレートの自動生成",
      subject: "ユーティリティ",
      detail: "タスクに応じて日本語・英語・ベトナム語のメールを生成しコピー。",
      deadline: addDays(today(), 31),
      personalDeadline: "",
      assignee: "メンバーB",
      difficulty: "easy",
      impact: "low",
      quadrant: "not_important_not_urgent",
      estimateHours: 5,
      status: "in_progress",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t8",
      feature: "優先順位アルゴリズム",
      title: "締切・難易度・影響度による優先順位の提案",
      subject: "アルゴリズム",
      detail: "優先度スコアを計算し、推奨順にタスクを並び替え。",
      deadline: addDays(today(), 38),
      personalDeadline: "",
      assignee: "グループリーダー",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 10,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t9",
      feature: "学習グループ",
      title: "会議日程の投票（Meeting poll）",
      subject: "機能",
      detail: "共通の空き時間帯を提案し、メンバーが選択。",
      deadline: addDays(today(), 14),
      personalDeadline: "",
      assignee: "メンバーA",
      difficulty: "medium",
      impact: "medium",
      quadrant: "important_urgent",
      estimateHours: 6,
      status: "not_started",
      issues: "",
      memo: "",
      category: "club",
      blocks: [],
    },
    {
      id: "t10",
      feature: "機会・支援",
      title: "バイト・奨学金 情報モジュール",
      subject: "機能",
      detail: "機会の一覧を表示し、後で確認するため保存。",
      deadline: addDays(today(), 45),
      personalDeadline: "",
      assignee: "メンバーB",
      difficulty: "easy",
      impact: "low",
      quadrant: "not_important_not_urgent",
      estimateHours: 4,
      status: "not_started",
      issues: "",
      memo: "",
      category: "personal",
      blocks: [],
    },
  ],
  calendar: [
    { id: "c1", title: "CSDL — 担当教員A", date: addDays(today(), 1), startHour: 8, durationHours: 2, kind: "class" },
    { id: "c2", title: "CSDL — 担当教員B", date: addDays(today(), 2), startHour: 13, durationHours: 2, kind: "class" },
    { id: "c3", title: "アルバイト", date: addDays(today(), 3), startHour: 18, durationHours: 4, kind: "work" },
    { id: "c4", title: "英会話サークル", date: addDays(today(), 4), startHour: 19, durationHours: 2, kind: "club" },
  ],
  opportunities: [
    {
      id: "o1",
      title: "学習奨励奨学金",
      organization: "学生互助会",
      kind: "scholarship",
      deadline: addDays(today(), 12),
      amount: "500万円 / 年",
      description: "GPA3.5以上の学生に学費を支援。締切までに申請が必要です。",
      sourceUrl: "https://example.edu/scholarship",
      saved: false,
    },
    {
      id: "o2",
      title: "生活費給付金",
      organization: "学生生活課",
      kind: "subsidy",
      deadline: addDays(today(), 5),
      amount: "120万円 / 月",
      description: "生活支援の給付金。条件を満たせば学期ごとに自動更新されます。",
      sourceUrl: "https://example.edu/subsidy",
      saved: true,
    },
    {
      id: "o3",
      title: "CSDL 助教（バイト）",
      organization: "ソフトウェア工学科",
      kind: "parttime",
      deadline: addDays(today(), 20),
      amount: "120円 / 時",
      description: "CSDLクラスの助教。週2回、3年生以上が優先されます。",
      sourceUrl: "https://example.edu/jobs/ta",
      saved: false,
    },
    {
      id: "o4",
      title: "学部優秀奨学金",
      organization: "大学",
      kind: "scholarship",
      deadline: addDays(today(), 30),
      amount: "300万円 / 年",
      description: "前年度の成績が優秀な学生に贈られます。",
      sourceUrl: "https://example.edu/hbsk",
      saved: false,
    },
    {
      id: "o5",
      title: "下宿補助金",
      organization: "青年団",
      kind: "subsidy",
      deadline: addDays(today(), 18),
      amount: "80万円 / 月",
      description: "県外出身の学生の下宿家賃を支援します。",
      sourceUrl: "https://example.edu/rent",
      saved: false,
    },
    {
      id: "o6",
      title: "週末の配達アルバイト",
      organization: "ABC株式会社",
      kind: "parttime",
      deadline: addDays(today(), 8),
      amount: "150円 / 回",
      description: "土曜・日曜の4時間シフト。キャンパス近辺です。",
      sourceUrl: "https://example.com/jobs/delivery",
      saved: false,
    },
  ],
  profile: { fullName: "Nguyễn Văn A", faculty: "ソフトウェア工学" },
};

// --------------------------------------------------------------- en -------

const EN: SampleContent = {
  members: [
    { id: "m1", name: "Team lead", capacityHours: 20, freeSlots: [] },
    { id: "m2", name: "Member A", capacityHours: 20, freeSlots: [] },
    { id: "m3", name: "Member B", capacityHours: 16, freeSlots: [] },
  ],
  tasks: [
    {
      id: "t1",
      feature: "Task creation & management",
      title: "Task CRUD (add / edit / delete)",
      subject: "CSDL",
      detail: "Task entry screen: title, deadline, difficulty, impact and personal deadline.",
      deadline: addDays(today(), 10),
      personalDeadline: addDays(today(), 8),
      assignee: "Team lead",
      difficulty: "medium",
      impact: "high",
      quadrant: "important_urgent",
      estimateHours: 12,
      status: "in_progress",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t2",
      feature: "Task creation & management",
      title: "Eisenhower matrix classification",
      subject: "CSDL",
      detail: "Show four quadrants and drag tasks between them.",
      deadline: addDays(today(), 17),
      personalDeadline: "",
      assignee: "Member A",
      difficulty: "medium",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 8,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t3",
      feature: "Task creation & management",
      title: "Weekly schedule board",
      subject: "CSDL",
      detail: "7-day × time-slot grid showing the week's tasks.",
      deadline: addDays(today(), 24),
      personalDeadline: "",
      assignee: "Member A",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 10,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t4",
      feature: "Alerts & reminders",
      title: "Automatic conflict alerts for shared deadlines",
      subject: "System",
      detail: "Check by day and warn about tasks that clash or sit too close together.",
      deadline: addDays(today(), 20),
      personalDeadline: "",
      assignee: "Member B",
      difficulty: "medium",
      impact: "medium",
      quadrant: "important_not_urgent",
      estimateHours: 8,
      status: "blocked",
      issues: "The \"too close\" rule is not settled yet (how many days count as a clash).",
      memo: "Ask the lecturer during the review session.",
      category: "study",
      blocks: [],
    },
    {
      id: "t5",
      feature: "Alerts & reminders",
      title: "Reminders based on personal deadline",
      subject: "System",
      detail: "Build a list of personal deadlines and send push notifications.",
      deadline: addDays(today(), 28),
      personalDeadline: "",
      assignee: "Member B",
      difficulty: "easy",
      impact: "medium",
      quadrant: "important_not_urgent",
      estimateHours: 6,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t6",
      feature: "Calendar integration",
      title: "Time-blocking: drag tasks into the calendar",
      subject: "Integration",
      detail: "Integrate Google Calendar and drag tasks into free slots.",
      deadline: addDays(today(), 35),
      personalDeadline: "",
      assignee: "Team lead",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 14,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t7",
      feature: "Calendar integration",
      title: "Automatic deadline-extension email templates",
      subject: "Utility",
      detail: "Generate Japanese / English / Vietnamese emails per task and copy them.",
      deadline: addDays(today(), 31),
      personalDeadline: "",
      assignee: "Member B",
      difficulty: "easy",
      impact: "low",
      quadrant: "not_important_not_urgent",
      estimateHours: 5,
      status: "in_progress",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t8",
      feature: "Priority algorithm",
      title: "Suggested order by deadline / difficulty / impact",
      subject: "Algorithm",
      detail: "Compute a priority score and sort the task list by the recommendation.",
      deadline: addDays(today(), 38),
      personalDeadline: "",
      assignee: "Team lead",
      difficulty: "hard",
      impact: "high",
      quadrant: "important_not_urgent",
      estimateHours: 10,
      status: "not_started",
      issues: "",
      memo: "",
      category: "study",
      blocks: [],
    },
    {
      id: "t9",
      feature: "Study group",
      title: "Meeting poll",
      subject: "Feature",
      detail: "Propose common free slots and let members pick one.",
      deadline: addDays(today(), 14),
      personalDeadline: "",
      assignee: "Member A",
      difficulty: "medium",
      impact: "medium",
      quadrant: "important_urgent",
      estimateHours: 6,
      status: "not_started",
      issues: "",
      memo: "",
      category: "club",
      blocks: [],
    },
    {
      id: "t10",
      feature: "Opportunities & support",
      title: "Part-time jobs & scholarships module",
      subject: "Feature",
      detail: "List opportunities and save them for later.",
      deadline: addDays(today(), 45),
      personalDeadline: "",
      assignee: "Member B",
      difficulty: "easy",
      impact: "low",
      quadrant: "not_important_not_urgent",
      estimateHours: 4,
      status: "not_started",
      issues: "",
      memo: "",
      category: "personal",
      blocks: [],
    },
  ],
  calendar: [
    { id: "c1", title: "CSDL — Lecturer A", date: addDays(today(), 1), startHour: 8, durationHours: 2, kind: "class" },
    { id: "c2", title: "CSDL — Lecturer B", date: addDays(today(), 2), startHour: 13, durationHours: 2, kind: "class" },
    { id: "c3", title: "Part-time shift", date: addDays(today(), 3), startHour: 18, durationHours: 4, kind: "work" },
    { id: "c4", title: "English club", date: addDays(today(), 4), startHour: 19, durationHours: 2, kind: "club" },
  ],
  opportunities: [
    {
      id: "o1",
      title: "Academic merit scholarship",
      organization: "Student union",
      kind: "scholarship",
      deadline: addDays(today(), 12),
      amount: "5,000,000 VND / year",
      description:
        "Covers tuition for students with a GPA of 3.5 or above; applications must be submitted before the deadline.",
      sourceUrl: "https://example.edu/scholarship",
      saved: false,
    },
    {
      id: "o2",
      title: "Living stipend",
      organization: "Student affairs office",
      kind: "subsidy",
      deadline: addDays(today(), 5),
      amount: "1,200,000 VND / month",
      description:
        "A living allowance that renews every semester as long as you stay eligible.",
      sourceUrl: "https://example.edu/subsidy",
      saved: true,
    },
    {
      id: "o3",
      title: "CSDL teaching assistant (part-time)",
      organization: "Software Engineering faculty",
      kind: "parttime",
      deadline: addDays(today(), 20),
      amount: "120,000 VND / hour",
      description:
        "Assist the CSDL class twice a week; third-year students and above are preferred.",
      sourceUrl: "https://example.edu/jobs/ta",
      saved: false,
    },
    {
      id: "o4",
      title: "Faculty top-scholar scholarship",
      organization: "University",
      kind: "scholarship",
      deadline: addDays(today(), 30),
      amount: "3,000,000 VND / year",
      description: "Awarded to students with outstanding results in the past academic year.",
      sourceUrl: "https://example.edu/hbsk",
      saved: false,
    },
    {
      id: "o5",
      title: "Off-campus rent subsidy",
      organization: "Youth union",
      kind: "subsidy",
      deadline: addDays(today(), 18),
      amount: "800,000 VND / month",
      description: "Supports rent for students who do not live near campus.",
      sourceUrl: "https://example.edu/rent",
      saved: false,
    },
    {
      id: "o6",
      title: "Weekend delivery job",
      organization: "ABC Co.",
      kind: "parttime",
      deadline: addDays(today(), 8),
      amount: "150,000 VND / shift",
      description: "Four-hour shifts on Saturday and Sunday, close to campus.",
      sourceUrl: "https://example.com/jobs/delivery",
      saved: false,
    },
  ],
  profile: { fullName: "Nguyen Van A", faculty: "Software Engineering" },
};

export const SAMPLE_CONTENT: Record<Locale, SampleContent> = { vi: VI, ja: JA, en: EN };

// --------------------------------------------------------- accessors -----

export function sampleTasks(locale: Locale): Task[] {
  return SAMPLE_CONTENT[locale].tasks.map((t) => mkTask(t));
}

export function sampleMembers(locale: Locale): Member[] {
  return SAMPLE_CONTENT[locale].members.map((m) => ({ ...m, freeSlots: [] }));
}

export function sampleCalendar(locale: Locale): CalendarEvent[] {
  return SAMPLE_CONTENT[locale].calendar.map((c) => ({ ...c }));
}

export function sampleOpportunities(locale: Locale): Opportunity[] {
  return SAMPLE_CONTENT[locale].opportunities.map((o) => ({ ...o }));
}

/**
 * Thay nội dung của các bản ghi mẫu sang ngôn ngữ mới.
 * Giữ nguyên id và các trường người dùng đã chỉnh (deadline, status, ước tính…).
 */
export function resampleLocale(
  state: TrackerState,
  from: Locale,
  to: Locale,
): TrackerState {
  if (from === to) return state;

  const fromContent = SAMPLE_CONTENT[from];
  const toContent = SAMPLE_CONTENT[to];

  // Tên thành viên dùng làm `assignee` — dịch theo id để task không bị
  // "mất" người phụ trách khi đổi ngôn ngữ.
  const memberNameById = new Map(toContent.members.map((m) => [m.id, m.name]));
  const memberIdByName = new Map(fromContent.members.map((m) => [m.name, m.id]));

  const translateAssignee = (name: string): string => {
    if (!name) return name;
    const id = memberIdByName.get(name);
    if (id) return memberNameById.get(id) ?? name;
    return name; // người dùng tự gán → giữ nguyên
  };

  const tasks = state.tasks.map((task) => {
    const seed = toContent.tasks.find((t) => t.id === task.id);
    const oldSeed = fromContent.tasks.find((t) => t.id === task.id);
    if (!seed || !oldSeed) return task; // task do người dùng tự tạo → giữ nguyên
    return {
      ...task,
      feature: seed.feature,
      title: seed.title,
      subject: seed.subject,
      detail: seed.detail,
      issues: task.issues === oldSeed.issues ? seed.issues : task.issues,
      memo: task.memo === oldSeed.memo ? seed.memo : task.memo,
      assignee: translateAssignee(task.assignee),
    };
  });

  const members = state.members.map((m) => {
    const seed = toContent.members.find((x) => x.id === m.id);
    return seed ? { ...m, name: seed.name } : m;
  });

  const opportunities = state.opportunities.map((o) => {
    const seed = toContent.opportunities.find((x) => x.id === o.id);
    return seed ? { ...o, ...seed, saved: o.saved } : o;
  });

  const calendarEvents = state.calendarEvents.map((e) => {
    const seed = toContent.calendar.find((x) => x.id === e.id);
    return seed ? { ...e, title: seed.title } : e;
  });

  // Hồ sơ: tên người không dịch, nhưng ngành học mẫu thì có.
  const profile = {
    ...state.profile,
    faculty:
      state.profile.faculty === fromContent.profile.faculty
        ? toContent.profile.faculty
        : state.profile.faculty,
  };

  return {
    ...state,
    profile,
    tasks,
    members,
    opportunities,
    calendarEvents,
    contentLocale: to,
  };
}

/** Back-compat: bộ mẫu tiếng Việt (locale gốc). */
export const SAMPLE_MEMBERS = sampleMembers("vi");
export const SAMPLE_TASKS = sampleTasks("vi");
export const SAMPLE_CALENDAR = sampleCalendar("vi");
export const SAMPLE_OPPORTUNITIES = sampleOpportunities("vi");

export const SAMPLE_STATE: TrackerState = {
  profile: {
    fullName: "Nguyễn Văn A",
    faculty: "Kỹ thuật Phần mềm",
    year: 3,
    gender: "unspecified",
    studentId: "20235654",
    onboarded: true,
    profileCompleted: true,
  },
  session: {
    provider: "email",
    email: "nguyenvana@example.edu",
    createdAt: now(),
  },
  calendarConnection: {
    connected: true,
    accountEmail: "nguyenvana@gmail.com",
    connectedAt: now(),
    calendars: ["class", "work", "club"],
  },
  onboardingSeen: true,
  startCompleted: true,
  contentLocale: "vi",
  tasks: SAMPLE_TASKS,
  members: SAMPLE_MEMBERS,
  timeBudget: { maxHoursPerDay: 6, maxHoursPerWeek: 30 },
  quietHours: { enabled: true, startHour: 22, endHour: 7 },
  peakMode: { enabled: false, pushedToWeekOf: addDays(startOfWeek(), 7) },
  calendarEvents: SAMPLE_CALENDAR,
  notifications: [],
  meetingSlots: [],
  extensionRequests: [],
  opportunities: SAMPLE_OPPORTUNITIES,
  weekStart: startOfWeek(),
};

export function buildInitialState(locale: Locale = "vi"): TrackerState {
  const tasks = sampleTasks(locale);
  const reminders = generateReminders(tasks);
  const notifications: AppNotification[] = reminders.map((r, i) => ({
    id: `n-${r.taskId}-${i}`,
    title: r.title,
    body: r.body,
    at: new Date().toISOString(),
    read: false,
    taskId: r.taskId,
  }));
  // Lần chạy đầu tiên: chưa qua onboarding / đăng nhập / đồng bộ lịch / hồ sơ
  // để người dùng đi đúng luồng màn 1 → 5 theo sơ đồ. Dữ liệu task mẫu vẫn
  // được giữ để bảng điều khiển không trống khi vào app.
  return {
    ...SAMPLE_STATE,
    tasks,
    members: sampleMembers(locale),
    opportunities: sampleOpportunities(locale),
    calendarEvents: sampleCalendar(locale),
    contentLocale: locale,
    onboardingSeen: false,
    startCompleted: false,
    session: null,
    calendarConnection: { ...SAMPLE_STATE.calendarConnection, connected: false },
    profile: { ...SAMPLE_STATE.profile, profileCompleted: false },
    notifications,
  };
}

// ------------------------------------------------------- derived demo -----

export function demoDerived(state: TrackerState) {
  const visible = applyPeakMode(state);
  return {
    visible,
    workload: buildWorkload(visible, state.members),
    priority: computePriority(visible),
    conflicts: detectConflicts(visible),
    weekDays: weekDays(state.weekStart),
  };
}
