import { addDays, startOfWeek } from "./domain";
import type { Locale } from "./i18n/types";
import { buildTestAccountState, relocalizeTestSeed } from "./test-account";
import type { CalendarEvent, TrackerState } from "./types";

/** Dữ liệu sự kiện lịch mẫu tương thích ngược cho route `/calendar`. */
export const SAMPLE_CALENDAR: CalendarEvent[] = [
  {
    id: "cal-1",
    title: "Thực hành Lập trình Web",
    date: startOfWeek(),
    startHour: 8,
    durationHours: 3,
    kind: "class",
  },
  {
    id: "cal-2",
    title: "Thực tập Frontend (Công ty A)",
    date: addDays(startOfWeek(), 1),
    startHour: 8,
    durationHours: 4,
    kind: "work",
  },
  {
    id: "cal-3",
    title: "Tiếng Nhật chuyên ngành IT",
    date: addDays(startOfWeek(), 2),
    startHour: 8,
    durationHours: 3,
    kind: "class",
  },
];

/** Tạo bộ dữ liệu mẫu Phase 2 (dùng khi người dùng chủ động bấm "Nạp dữ liệu mẫu"). */
export function buildSamplePayload(locale: Locale = "vi") {
  const full = buildTestAccountState(locale);
  return {
    tasks: full.tasks,
    fixedSchedule: full.fixedSchedule,
    members: full.members,
    notifications: full.notifications,
    reminderSettings: full.reminderSettings,
    timeBudget: full.timeBudget,
  };
}

export function buildInitialState(locale: Locale = "vi"): TrackerState {
  return buildTestAccountState(locale);
}

export function resampleLocale(state: TrackerState, from: Locale, to: Locale): TrackerState {
  return relocalizeTestSeed(state, from, to);
}
