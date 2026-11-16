/**
 * Cấu hình điều hướng — theo CÂU CHUYỆN của sinh viên, không theo số màn hình.
 *
 * Vấn đề đang giải: sidebar trước đây liệt kê phẳng 19 mục (7 "chính" + 12
 * "con") → người dùng mới vào app không biết phải bấm đâu. Nguyên tắc ở đây:
 *
 *   1. Sidebar chỉ chứa các màn là **điểm vào theo câu chuyện** (khoảng 8–9 mục).
 *   2. Các màn chuyên sâu (màn 13–24) **không nằm trong sidebar** — chúng được
 *      mở từ ngữ cảnh: click vào một task → chi tiết task; click vào nhóm →
 *      bảng khối lượng; click vào task quá hạn → gia hạn deadline...
 *   3. Bảng "tất cả màn hình" vẫn còn, nhưng nằm trong sheet "Tất cả màn hình"
 *      ở footer sidebar — nơi dành cho người đã biết app, không phải người mới.
 *
 * Nhóm điều hướng theo câu chuyện:
 *   - Hôm nay   → Hôm nay cần làm gì: dashboard, ưu tiên, lịch tuần
 *   - Việc của tôi → việc cá nhân: task board, task của tôi, hạn nộp riêng
 *   - Nhóm      → cộng tác: nhóm học tập, cơ hội
 *   - Theo dõi   → cảnh báo: cảnh báo deadline, thông báo
 *   - Cài đặt   → hệ thống: cài đặt
 */

import type { DictionaryKey } from "./i18n/types";

export interface NavItem {
  href: string;
  labelKey: DictionaryKey;
  /** Số màn theo sơ đồ `screen-flow.drawio` — hiển thị nhỏ ở cuối. */
  screenNo: number;
  icon: string;
  /** Mô tả ngắn dùng ở màn `/start`. */
  hintKey?: DictionaryKey;
}

export interface NavGroup {
  id: string;
  labelKey: DictionaryKey;
  items: NavItem[];
}

/**
 * Điểm vào theo câu chuyện — đây là những mục duy nhất hiện trong sidebar.
 * Thứ tự trong mỗi nhóm = thứ tự người dùng cần tới.
 */
export const STORY_NAV: NavGroup[] = [
  {
    id: "today",
    labelKey: "nav.group.today",
    items: [
      { href: "/", labelKey: "nav.dashboard", screenNo: 6, icon: "dashboard" },
      { href: "/priority", labelKey: "nav.priority", screenNo: 9, icon: "priority" },
      { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
    ],
  },
  {
    id: "mine",
    labelKey: "nav.group.mine",
    items: [
      { href: "/board", labelKey: "nav.board", screenNo: 7, icon: "board" },
      { href: "/my-tasks", labelKey: "nav.myTasks", screenNo: 21, icon: "myTasks" },
      { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
    ],
  },
  {
    id: "group",
    labelKey: "nav.group.group",
    items: [
      { href: "/group", labelKey: "nav.group", screenNo: 10, icon: "group" },
      { href: "/opportunity", labelKey: "nav.opportunity", screenNo: 11, icon: "opportunity" },
    ],
  },
  {
    id: "track",
    labelKey: "nav.group.track",
    items: [
      { href: "/alerts", labelKey: "nav.alerts", screenNo: 19, icon: "alerts" },
      { href: "/notifications", labelKey: "nav.notifications", screenNo: 20, icon: "notifications" },
    ],
  },
  {
    id: "system",
    labelKey: "nav.group.system",
    items: [
      { href: "/settings", labelKey: "nav.settings", screenNo: 12, icon: "settings" },
    ],
  },
];

/**
 * Bottom navigation cho mobile — 4 mục + nút "Tất cả".
 * Đủ để điều hướng cơ bản bằng một tay, không quá tải.
 */
export const MOBILE_NAV: NavItem[] = [
  { href: "/", labelKey: "nav.dashboard", screenNo: 6, icon: "dashboard" },
  { href: "/priority", labelKey: "nav.priority", screenNo: 9, icon: "priority" },
  { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
  { href: "/group", labelKey: "nav.group", screenNo: 10, icon: "group" },
];

/**
 * Tất cả màn hình — chỉ dùng ở sheet "Tất cả màn hình" (footer sidebar).
 * Người mới không cần thấy danh sách này; người quen thì có đường tắt.
 */
export const ALL_SCREENS: NavItem[] = [
  { href: "/board", labelKey: "nav.board", screenNo: 7, icon: "board" },
  { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
  { href: "/priority", labelKey: "nav.priority", screenNo: 9, icon: "priority" },
  { href: "/group", labelKey: "nav.group", screenNo: 10, icon: "group" },
  { href: "/opportunity", labelKey: "nav.opportunity", screenNo: 11, icon: "opportunity" },
  { href: "/settings", labelKey: "nav.settings", screenNo: 12, icon: "settings" },
  { href: "/tasks/detail", labelKey: "nav.taskDetail", screenNo: 13, icon: "taskDetail" },
  { href: "/capacity", labelKey: "nav.capacity", screenNo: 14, icon: "capacity" },
  { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
  { href: "/workload", labelKey: "nav.workload", screenNo: 16, icon: "workload" },
  { href: "/quiet-hours", labelKey: "nav.quietHours", screenNo: 17, icon: "quietHours" },
  { href: "/tasks/new", labelKey: "nav.taskEdit", screenNo: 18, icon: "taskEdit" },
  { href: "/alerts", labelKey: "nav.alerts", screenNo: 19, icon: "alerts" },
  { href: "/notifications", labelKey: "nav.notifications", screenNo: 20, icon: "notifications" },
  { href: "/my-tasks", labelKey: "nav.myTasks", screenNo: 21, icon: "myTasks" },
  { href: "/peak-mode", labelKey: "nav.peakMode", screenNo: 22, icon: "peakMode" },
  { href: "/extend", labelKey: "nav.extend", screenNo: 23, icon: "extend" },
  { href: "/meeting-vote", labelKey: "nav.meetingVote", screenNo: 24, icon: "meetingVote" },
];

/**
 * Điểm vào theo ngữ cảnh — mỗi màn chuyên sâu được mở từ một hành động
 * có ý nghĩa, không phải từ menu. Dùng để render "Xem thêm" ở cuối màn.
 */
export const CONTEXT_LINKS: Record<string, NavItem[]> = {
  "/group": [
    { href: "/workload", labelKey: "nav.workload", screenNo: 16, icon: "workload" },
    { href: "/meeting-vote", labelKey: "nav.meetingVote", screenNo: 24, icon: "meetingVote" },
  ],
  "/week": [
    { href: "/capacity", labelKey: "nav.capacity", screenNo: 14, icon: "capacity" },
    { href: "/quiet-hours", labelKey: "nav.quietHours", screenNo: 17, icon: "quietHours" },
  ],
  "/my-tasks": [
    { href: "/peak-mode", labelKey: "nav.peakMode", screenNo: 22, icon: "peakMode" },
    { href: "/extend", labelKey: "nav.extend", screenNo: 23, icon: "extend" },
  ],
  "/alerts": [
    { href: "/extend", labelKey: "nav.extend", screenNo: 23, icon: "extend" },
    { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
  ],
  "/priority": [
    { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
  ],
  "/tasks/detail": [
    { href: "/extend", labelKey: "nav.extend", screenNo: 23, icon: "extend" },
    { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
  ],
  "/": [
    { href: "/workload", labelKey: "nav.workload", screenNo: 16, icon: "workload" },
    { href: "/meeting-vote", labelKey: "nav.meetingVote", screenNo: 24, icon: "meetingVote" },
  ],
};
