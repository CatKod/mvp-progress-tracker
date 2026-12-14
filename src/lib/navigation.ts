/**
 * Cấu hình điều hướng MVP Phase 2 — tinh gọn tối đa để tránh "choáng vì 24 màn hình".
 *
 * Chỉ giữ 6 màn hình cốt lõi (+ Nhóm khi chuyển sang chế độ Nhóm + Cài đặt):
 *   1. /                   → Tổng quan tuần (Bento Dashboard)
 *   2. /week               → Lịch tuần & Time-blocking (07:00–03:00) + Lịch cố định + Daily Capacity
 *   3. /board              → Ma trận Eisenhower 4 góc & Lọc/Sắp xếp nhanh (gộp Chức năng 3)
 *   4. /personal-deadline  → Hạn nộp riêng (Personal Deadline)
 *   5. /alerts             → Cảnh báo đỏ trùng hạn & Quá tải
 *   6. /notifications      → Thông báo tự động (Email / PWA / Bot)
 *   7. /group              → Nhóm & Khối lượng (chế độ Nhóm)
 *   8. /settings           → Cài đặt
 */

import type { DictionaryKey } from "./i18n/types";
import type { WorkspaceMode } from "./types";

export interface NavItem {
  href: string;
  labelKey: DictionaryKey;
  screenNo: number;
  icon: string;
  hintKey?: DictionaryKey;
  /** Nếu đặt, chỉ hiển thị nổi bật trong chế độ đó. */
  onlyMode?: WorkspaceMode;
  badgeType?: "alerts" | "notifications";
}

export interface NavGroup {
  id: string;
  labelKey: DictionaryKey;
  items: NavItem[];
}

export const STORY_NAV: NavGroup[] = [
  {
    id: "workspace",
    labelKey: "nav.group.today",
    items: [
      { href: "/", labelKey: "nav.dashboard", screenNo: 6, icon: "dashboard" },
      { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
      { href: "/board", labelKey: "nav.board", screenNo: 7, icon: "board" },
    ],
  },
  {
    id: "deadlines",
    labelKey: "nav.group.track",
    items: [
      { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
      { href: "/alerts", labelKey: "nav.alerts", screenNo: 19, icon: "alerts", badgeType: "alerts" },
      { href: "/notifications", labelKey: "nav.notifications", screenNo: 20, icon: "notifications", badgeType: "notifications" },
    ],
  },
  {
    id: "team",
    labelKey: "nav.group.group",
    items: [
      { href: "/group", labelKey: "nav.group", screenNo: 10, icon: "group", onlyMode: "group" },
      { href: "/settings", labelKey: "nav.settings", screenNo: 12, icon: "settings" },
    ],
  },
];

/** Bottom navigation cho mobile — 5 mục cốt lõi, chạm bằng 1 tay. */
export const MOBILE_NAV: NavItem[] = [
  { href: "/", labelKey: "nav.dashboard", screenNo: 6, icon: "dashboard" },
  { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
  { href: "/board", labelKey: "nav.board", screenNo: 7, icon: "board" },
  { href: "/alerts", labelKey: "nav.alerts", screenNo: 19, icon: "alerts", badgeType: "alerts" },
  { href: "/settings", labelKey: "nav.settings", screenNo: 12, icon: "settings" },
];

export const ALL_SCREENS: NavItem[] = [
  { href: "/", labelKey: "nav.dashboard", screenNo: 6, icon: "dashboard" },
  { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
  { href: "/board", labelKey: "nav.board", screenNo: 7, icon: "board" },
  { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
  { href: "/alerts", labelKey: "nav.alerts", screenNo: 19, icon: "alerts" },
  { href: "/notifications", labelKey: "nav.notifications", screenNo: 20, icon: "notifications" },
  { href: "/group", labelKey: "nav.group", screenNo: 10, icon: "group" },
  { href: "/tasks/new", labelKey: "nav.taskEdit", screenNo: 18, icon: "taskEdit" },
  { href: "/tasks/detail", labelKey: "nav.taskDetail", screenNo: 13, icon: "taskDetail" },
  { href: "/settings", labelKey: "nav.settings", screenNo: 12, icon: "settings" },
];

/** Liên kết ngữ cảnh tinh gọn cho Phase 2 (đã gỡ toàn bộ liên kết Phase 1 bỏ đi). */
export const CONTEXT_LINKS: Record<string, NavItem[]> = {
  "/": [
    { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
    { href: "/alerts", labelKey: "nav.alerts", screenNo: 19, icon: "alerts" },
  ],
  "/week": [
    { href: "/alerts", labelKey: "nav.alerts", screenNo: 19, icon: "alerts" },
    { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
  ],
  "/board": [
    { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
    { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
  ],
  "/alerts": [
    { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
    { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
  ],
  "/tasks/detail": [
    { href: "/personal-deadline", labelKey: "nav.personalDeadline", screenNo: 15, icon: "personalDeadline" },
    { href: "/week", labelKey: "nav.week", screenNo: 8, icon: "week" },
  ],
  "/group": [
    { href: "/board", labelKey: "nav.board", screenNo: 7, icon: "board" },
    { href: "/alerts", labelKey: "nav.alerts", screenNo: 19, icon: "alerts" },
  ],
};
