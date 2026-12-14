"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addWeeks,
  buildWorkload,
  computeDailyCapacity,
  computePriority,
  detectConflicts,
  filterByWorkspace,
  generateReminders,
  startOfWeek,
  validateCheckOverlap,
  weekDays,
} from "./domain";
import { buildSamplePayload, resampleLocale } from "./sample-data";
import {
  buildTestAccountState,
  isTestAccountEmail,
  TEST_ACCOUNT_CREDENTIALS,
} from "./test-account";
import type { Locale } from "./i18n/types";
import type {
  AppNotification,
  AuthSession,
  CalendarConnection,
  CalendarEvent,
  CalendarKind,
  DailyCapacitySummary,
  Difficulty,
  FixedScheduleSlot,
  Impact,
  Member,
  ProgressStatus,
  Quadrant,
  ReminderDeliveryLog,
  ReminderSettings,
  Task,
  TaskCategory,
  TaskTemplateId,
  ThemeMode,
  TimeBlock,
  TrackerState,
  WorkspaceMode,
} from "./types";

export const STORAGE_KEY = "mvp-progress-tracker:v4";
const ACCOUNT_PREFIX = "mvp-progress-tracker:v4:acc:";

function accountKey(email: string): string {
  return `${ACCOUNT_PREFIX}${email.trim().toLowerCase()}`;
}

export function emptyState(locale: Locale = "vi"): TrackerState {
  return {
    profile: {
      fullName: "",
      faculty: "",
      year: 3,
      gender: "unspecified",
      studentId: "",
      onboarded: false,
      profileCompleted: false,
    },
    session: null,
    calendarConnection: {
      connected: true,
      accountEmail: "",
      connectedAt: "",
      calendars: ["class", "work"],
    },
    onboardingSeen: false,
    startCompleted: true,
    contentLocale: locale,
    workspaceMode: "personal",
    theme: "light",
    isTestAccount: false,
    tasks: [],
    fixedSchedule: [],
    members: [],
    timeBudget: { maxHoursPerDay: 6, maxHoursPerWeek: 30 },
    reminderSettings: {
      enabled: true,
      channel: "email",
      emailAddress: "",
      telegramHandle: "",
      remindDaysBefore: 2,
      dailyReminderHour: 21,
      deliveryLog: [],
    },
    quietHours: { enabled: false, startHour: 22, endHour: 7 },
    peakMode: { enabled: false, pushedToWeekOf: addWeeks(startOfWeek(), 1) },
    calendarEvents: [],
    notifications: [],
    meetingSlots: [],
    extensionRequests: [],
    opportunities: [],
    weekStart: startOfWeek(),
  };
}

function hydratePartial(parsed: Partial<TrackerState>, locale: Locale = "vi"): TrackerState {
  const base = emptyState(locale);
  return {
    ...base,
    ...parsed,
    profile: { ...base.profile, ...(parsed.profile ?? {}) },
    session: parsed.session ?? base.session,
    calendarConnection: { ...base.calendarConnection, ...(parsed.calendarConnection ?? {}) },
    timeBudget: { ...base.timeBudget, ...(parsed.timeBudget ?? {}) },
    reminderSettings: {
      ...base.reminderSettings,
      ...(parsed.reminderSettings ?? {}),
      deliveryLog: Array.isArray(parsed.reminderSettings?.deliveryLog)
        ? parsed.reminderSettings.deliveryLog
        : [],
    },
    quietHours: { ...base.quietHours, ...(parsed.quietHours ?? {}) },
    peakMode: { ...base.peakMode, ...(parsed.peakMode ?? {}) },
    workspaceMode: parsed.workspaceMode === "group" ? "group" : "personal",
    theme: parsed.theme === "dark" || parsed.theme === "system" ? parsed.theme : "light",
    isTestAccount: Boolean(parsed.isTestAccount),
    tasks: Array.isArray(parsed.tasks)
      ? parsed.tasks.map((t) => ({
          ...t,
          scope: t.scope === "group" ? "group" : "personal",
          blocks: Array.isArray(t.blocks) ? t.blocks : [],
        }))
      : [],
    fixedSchedule: Array.isArray(parsed.fixedSchedule) ? parsed.fixedSchedule : [],
    members: Array.isArray(parsed.members) ? parsed.members : [],
    calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : [],
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    meetingSlots: Array.isArray(parsed.meetingSlots) ? parsed.meetingSlots : [],
    extensionRequests: Array.isArray(parsed.extensionRequests) ? parsed.extensionRequests : [],
    opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : [],
    weekStart: parsed.weekStart || startOfWeek(),
  };
}

function loadState(locale: Locale = "vi"): TrackerState {
  if (typeof window === "undefined") return emptyState(locale);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState(locale);
    return hydratePartial(JSON.parse(raw) as Partial<TrackerState>, locale);
  } catch {
    return emptyState(locale);
  }
}

let idCounter = 0;
function newId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

/** Đồng bộ thông báo nhắc việc tự động mỗi khi danh sách task thay đổi. */
function syncNotifications(prev: TrackerState, nextTasks: Task[]): AppNotification[] {
  if (!prev.reminderSettings.enabled) return prev.notifications;
  const reminders = generateReminders(nextTasks, prev.reminderSettings.remindDaysBefore + 1);
  const byTask = new Map(prev.notifications.filter((n) => n.taskId).map((n) => [n.taskId!, n]));
  const fresh: AppNotification[] = [];
  for (const r of reminders) {
    const existing = byTask.get(r.taskId);
    if (!existing) {
      fresh.push({
        id: newId("nt"),
        title: r.title,
        body: r.body,
        at: new Date().toISOString(),
        read: false,
        taskId: r.taskId,
        channel: prev.reminderSettings.channel,
      });
    }
  }
  const activeTaskIds = new Set(nextTasks.filter((t) => t.status !== "done").map((t) => t.id));
  const kept = prev.notifications.filter((n) => !n.taskId || activeTaskIds.has(n.taskId));
  return [...fresh, ...kept];
}

export interface TaskDraft {
  id?: string;
  scope?: WorkspaceMode;
  templateId?: TaskTemplateId;
  feature: string;
  title: string;
  subject?: string;
  detail?: string;
  deadline: string;
  personalDeadline?: string;
  assignee?: string;
  difficulty: Difficulty;
  impact: Impact;
  quadrant?: Quadrant;
  estimateHours: number;
  status?: ProgressStatus;
  issues?: string;
  memo?: string;
  category?: TaskCategory;
  blocks?: TimeBlock[];
}

function applyDocumentTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || (mode === "system" && prefersDark);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.dataset.theme = dark ? "dark" : "light";
}

export function useTracker() {
  const [state, setState] = useState<TrackerState>(() => emptyState("vi"));
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef<TrackerState>(state);

  useEffect(() => {
    const loaded = loadState("vi");
    stateRef.current = loaded;
    applyDocumentTheme(loaded.theme);
    queueMicrotask(() => {
      setState(loaded);
      setHydrated(true);
    });
  }, []);

  const getState = useCallback(() => stateRef.current, []);

  const persist = useCallback((next: TrackerState) => {
    stateRef.current = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      if (next.session?.email) {
        window.localStorage.setItem(accountKey(next.session.email), JSON.stringify(next));
      }
    } catch {
      /* quota exceeded */
    }
  }, []);

  const update = useCallback(
    (fn: (prev: TrackerState) => TrackerState) => {
      const next = fn(stateRef.current);
      persist(next);
      setState(next);
    },
    [persist],
  );

  // Đồng bộ theme lên <html> (class + data-theme để không bao giờ bị ghi đè khi chuyển route)
  useEffect(() => {
    if (!hydrated) return;
    applyDocumentTheme(state.theme);
  }, [state.theme, hydrated]);

  // ------------------------------------------------------ sign-in flow ----

  const completeOnboarding = useCallback(() => {
    update((prev) => ({ ...prev, onboardingSeen: true }));
  }, [update]);

  const skipOnboarding = useCallback(() => {
    update((prev) => ({ ...prev, onboardingSeen: true }));
  }, [update]);

  const completeStart = useCallback(() => {
    update((prev) => ({ ...prev, startCompleted: true }));
  }, [update]);

  /**
   * Đăng nhập tài khoản Test (`test@hust.edu.vn` / `123456`) có sẵn đầy đủ dữ liệu.
   * Nếu đã từng đăng nhập & chỉnh sửa trước đó thì khôi phục bản đã lưu (trừ khi `forceFresh = true`).
   */
  const signInTestAccount = useCallback(
    (locale: Locale = "vi", forceFresh = false) => {
      let next: TrackerState | null = null;
      if (!forceFresh && typeof window !== "undefined") {
        try {
          const saved = window.localStorage.getItem(accountKey(TEST_ACCOUNT_CREDENTIALS.email));
          if (saved) {
            const parsed = hydratePartial(JSON.parse(saved) as Partial<TrackerState>, locale);
            if (parsed.isTestAccount && parsed.tasks.length > 0) {
              next = {
                ...parsed,
                session: {
                  provider: "test",
                  email: TEST_ACCOUNT_CREDENTIALS.email,
                  createdAt: new Date().toISOString(),
                },
                onboardingSeen: true,
                startCompleted: true,
              };
            }
          }
        } catch {
          next = null;
        }
      }
      if (!next) {
        next = buildTestAccountState(locale);
      }
      persist(next);
      setState(next);
    },
    [persist],
  );

  const signIn = useCallback(
    (input: { provider: "email" | "google"; email: string; locale?: Locale }) => {
      const email = input.email.trim().toLowerCase();
      const locale = input.locale ?? stateRef.current.contentLocale ?? "vi";

      // Nếu nhập đúng email Tài khoản Test → vào thẳng tài khoản đầy đủ dữ liệu
      if (isTestAccountEmail(email)) {
        signInTestAccount(locale, false);
        return { isTest: true };
      }

      // Kiểm tra xem tài khoản email này đã từng lưu trên máy chưa
      if (typeof window !== "undefined") {
        try {
          const saved = window.localStorage.getItem(accountKey(email));
          if (saved) {
            const restored = hydratePartial(JSON.parse(saved) as Partial<TrackerState>, locale);
            const next: TrackerState = {
              ...restored,
              onboardingSeen: true,
              session: {
                provider: input.provider,
                email,
                createdAt: new Date().toISOString(),
              },
            };
            persist(next);
            setState(next);
            return { isTest: false, existing: true };
          }
        } catch {
          /* ignore */
        }
      }

      // Tài khoản mới hoàn toàn → MẶC ĐỊNH ẨN DỮ LIỆU MẪU (Phase 2 Task 1)
      const session: AuthSession = {
        provider: input.provider,
        email,
        createdAt: new Date().toISOString(),
      };
      const fresh = emptyState(locale);
      const next: TrackerState = {
        ...fresh,
        onboardingSeen: true,
        startCompleted: true,
        session,
        theme: stateRef.current.theme,
        reminderSettings: {
          ...fresh.reminderSettings,
          emailAddress: email,
        },
        calendarConnection: {
          connected: true,
          accountEmail: email,
          connectedAt: new Date().toISOString(),
          calendars: ["class", "work"],
        },
      };
      persist(next);
      setState(next);
      return { isTest: false, existing: false };
    },
    [persist, signInTestAccount],
  );

  const signOut = useCallback(() => {
    update((prev) => ({ ...prev, session: null }));
  }, [update]);

  const setContentLocale = useCallback(
    (locale: Locale) => {
      update((prev) => resampleLocale(prev, prev.contentLocale ?? "vi", locale));
    },
    [update],
  );

  const setWorkspaceMode = useCallback(
    (workspaceMode: WorkspaceMode) => {
      update((prev) => ({ ...prev, workspaceMode }));
    },
    [update],
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      applyDocumentTheme(theme);
      update((prev) => ({ ...prev, theme }));
    },
    [update],
  );

  const connectCalendar = useCallback(
    (input: { accountEmail: string; calendars: CalendarKind[] }) => {
      const connection: CalendarConnection = {
        connected: true,
        accountEmail: input.accountEmail,
        connectedAt: new Date().toISOString(),
        calendars: input.calendars,
      };
      update((prev) => ({ ...prev, calendarConnection: connection }));
    },
    [update],
  );

  const disconnectCalendar = useCallback(() => {
    update((prev) => ({
      ...prev,
      calendarConnection: {
        ...prev.calendarConnection,
        connected: false,
        accountEmail: "",
        connectedAt: "",
      },
    }));
  }, [update]);

  const importCalendarEvents = useCallback(
    (events: CalendarEvent[]) => {
      update((prev) => ({ ...prev, calendarEvents: events }));
    },
    [update],
  );

  // ------------------------------------------------------------ tasks ----

  const upsertTask = useCallback(
    (draft: TaskDraft) => {
      update((prev) => {
        const timestamp = new Date().toISOString();
        let nextTasks: Task[];
        if (draft.id) {
          nextTasks = prev.tasks.map((t) =>
            t.id === draft.id
              ? {
                  ...t,
                  ...draft,
                  scope: draft.scope ?? t.scope ?? prev.workspaceMode,
                  estimateHours: Math.max(0.5, Number(draft.estimateHours) || 1),
                  updatedAt: timestamp,
                }
              : t,
          );
        } else {
          const task: Task = {
            id: newId("t"),
            scope: draft.scope ?? prev.workspaceMode,
            templateId: draft.templateId,
            feature: draft.feature || "",
            title: draft.title,
            subject: draft.subject ?? "",
            detail: draft.detail ?? "",
            deadline: draft.deadline,
            personalDeadline: draft.personalDeadline ?? "",
            assignee:
              draft.assignee ??
              (prev.profile.fullName || prev.members[0]?.name || ""),
            difficulty: draft.difficulty,
            impact: draft.impact,
            quadrant: draft.quadrant ?? "important_not_urgent",
            estimateHours: Math.max(0.5, Number(draft.estimateHours) || 1),
            status: draft.status ?? "not_started",
            issues: draft.issues ?? "",
            memo: draft.memo ?? "",
            category: draft.category ?? "study",
            blocks: draft.blocks ?? [],
            createdAt: timestamp,
            updatedAt: timestamp,
          };
          nextTasks = [task, ...prev.tasks];
        }
        return {
          ...prev,
          tasks: nextTasks,
          notifications: syncNotifications(prev, nextTasks),
        };
      });
    },
    [update],
  );

  const removeTask = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
        notifications: prev.notifications.filter((n) => n.taskId !== id),
      }));
    },
    [update],
  );

  const setTaskStatus = useCallback(
    (id: string, status: ProgressStatus) => {
      update((prev) => {
        const nextTasks = prev.tasks.map((t) =>
          t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t,
        );
        return {
          ...prev,
          tasks: nextTasks,
          notifications: syncNotifications(prev, nextTasks),
        };
      });
    },
    [update],
  );

  const setTaskQuadrant = useCallback(
    (id: string, quadrant: Quadrant) => {
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id ? { ...t, quadrant, updatedAt: new Date().toISOString() } : t,
        ),
      }));
    },
    [update],
  );

  const addTimeBlock = useCallback(
    (taskId: string, block: Omit<TimeBlock, "id">) => {
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                blocks: [...t.blocks, { ...block, id: newId("b") }],
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      }));
    },
    [update],
  );

  const moveTimeBlock = useCallback(
    (taskId: string, blockId: string, date: string, startHour: number) => {
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                blocks: t.blocks.map((b) =>
                  b.id === blockId ? { ...b, date, startHour } : b,
                ),
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      }));
    },
    [update],
  );

  const removeTimeBlock = useCallback(
    (taskId: string, blockId: string) => {
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                blocks: t.blocks.filter((b) => b.id !== blockId),
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      }));
    },
    [update],
  );

  // --------------------------------------------------- fixed schedule ----

  /**
   * Task 5 (Nhóm A) — Lưu ca cố định sau khi chạy validateCheckOverlap().
   */
  const upsertFixedSlot = useCallback(
    (
      input: Omit<FixedScheduleSlot, "id"> & { id?: string },
    ): { ok: true; slot: FixedScheduleSlot } | { ok: false; conflict: FixedScheduleSlot } => {
      const conflict = validateCheckOverlap(
        stateRef.current.fixedSchedule,
        input,
        input.id,
      );
      if (conflict) {
        return { ok: false, conflict };
      }

      const savedSlot: FixedScheduleSlot = {
        ...input,
        id: input.id ?? newId("fs"),
      };

      update((prev) => {
        const exists = prev.fixedSchedule.some((s) => s.id === savedSlot.id);
        return {
          ...prev,
          fixedSchedule: exists
            ? prev.fixedSchedule.map((s) => (s.id === savedSlot.id ? savedSlot : s))
            : [...prev.fixedSchedule, savedSlot],
        };
      });

      return { ok: true, slot: savedSlot };
    },
    [update],
  );

  const removeFixedSlot = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        fixedSchedule: prev.fixedSchedule.filter((s) => s.id !== id),
      }));
    },
    [update],
  );

  // --------------------------------------------------------- members ----

  const upsertMember = useCallback(
    (input: Partial<Member> & { name: string }) => {
      update((prev) => {
        if (input.id) {
          return {
            ...prev,
            members: prev.members.map((m) =>
              m.id === input.id
                ? { ...m, ...input, capacityHours: Number(input.capacityHours) || 0 }
                : m,
            ),
          };
        }
        return {
          ...prev,
          members: [
            ...prev.members,
            {
              id: newId("m"),
              name: input.name,
              capacityHours: Number(input.capacityHours) || 0,
              freeSlots: input.freeSlots ?? [],
            },
          ],
        };
      });
    },
    [update],
  );

  const removeMember = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== id),
      }));
    },
    [update],
  );

  // -------------------------------------------------------- settings ----

  const setWeekStart = useCallback(
    (weekStart: string) => {
      update((prev) => ({ ...prev, weekStart }));
    },
    [update],
  );

  const shiftWeek = useCallback(
    (delta: number) => {
      update((prev) => ({ ...prev, weekStart: addWeeks(prev.weekStart, delta) }));
    },
    [update],
  );

  const setTimeBudget = useCallback(
    (budget: Partial<TrackerState["timeBudget"]>) => {
      update((prev) => ({ ...prev, timeBudget: { ...prev.timeBudget, ...budget } }));
    },
    [update],
  );

  const setReminderSettings = useCallback(
    (partial: Partial<ReminderSettings>) => {
      update((prev) => ({
        ...prev,
        reminderSettings: { ...prev.reminderSettings, ...partial },
      }));
    },
    [update],
  );

  /**
   * Task 8 (Nhóm B) — Gửi thử thông báo mẫu (Email / Bot / PWA) tránh giới hạn iOS.
   */
  const sendTestReminder = useCallback(
    (previewText?: { subject: string; preview: string }): ReminderDeliveryLog => {
      const cur = stateRef.current;
      const settings = cur.reminderSettings;
      const recipient =
        settings.channel === "email"
          ? settings.emailAddress || cur.session?.email || TEST_ACCOUNT_CREDENTIALS.email
          : settings.channel === "telegram_bot"
            ? settings.telegramHandle || "@student_bot"
            : "PWA (iOS / Desktop)";

      const nextTask = cur.tasks.find((t) => t.status !== "done");
      const entry: ReminderDeliveryLog = {
        id: newId("log"),
        channel: settings.channel,
        recipient,
        subject:
          previewText?.subject ??
          (nextTask
            ? `[Personal Deadline] ${nextTask.title}`
            : "[Personal Deadline] Test Reminder"),
        preview:
          previewText?.preview ??
          (nextTask
            ? `Personal Deadline: ${nextTask.personalDeadline || nextTask.deadline} • ${nextTask.estimateHours}h`
            : "Automated reminder channel is active."),
        sentAt: new Date().toISOString(),
        isTest: true,
      };

      // Nếu chọn PWA và trình duyệt hỗ trợ Notification API → thử bắn thông báo native
      if (
        settings.channel === "pwa_in_app" &&
        typeof window !== "undefined" &&
        "Notification" in window
      ) {
        if (Notification.permission === "granted") {
          new Notification(entry.subject, { body: entry.preview });
        } else if (Notification.permission === "default") {
          Notification.requestPermission().then((perm) => {
            if (perm === "granted") {
              new Notification(entry.subject, { body: entry.preview });
            }
          });
        }
      }

      update((prev) => ({
        ...prev,
        reminderSettings: {
          ...prev.reminderSettings,
          deliveryLog: [entry, ...prev.reminderSettings.deliveryLog].slice(0, 15),
        },
        notifications: [
          {
            id: newId("nt"),
            title: entry.subject,
            body: entry.preview,
            at: entry.sentAt,
            read: false,
            channel: entry.channel,
          },
          ...prev.notifications,
        ],
      }));

      return entry;
    },
    [update],
  );

  const setQuietHours = useCallback(
    (quiet: Partial<TrackerState["quietHours"]>) => {
      update((prev) => ({ ...prev, quietHours: { ...prev.quietHours, ...quiet } }));
    },
    [update],
  );

  const setPeakMode = useCallback(
    (peak: Partial<TrackerState["peakMode"]>) => {
      update((prev) => ({ ...prev, peakMode: { ...prev.peakMode, ...peak } }));
    },
    [update],
  );

  const setProfile = useCallback(
    (profile: Partial<TrackerState["profile"]>) => {
      update((prev) => ({ ...prev, profile: { ...prev.profile, ...profile } }));
    },
    [update],
  );

  const completeProfile = useCallback(() => {
    update((prev) => ({
      ...prev,
      profile: { ...prev.profile, onboarded: true, profileCompleted: true },
      startCompleted: true,
    }));
  }, [update]);

  // --------------------------------------------------- notifications ----

  const refreshNotifications = useCallback(() => {
    update((prev) => ({
      ...prev,
      notifications: syncNotifications(prev, prev.tasks),
    }));
  }, [update]);

  const markNotificationRead = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n,
        ),
      }));
    },
    [update],
  );

  const markAllNotificationsRead = useCallback(() => {
    update((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [update]);

  // ------------------------------------------------- legacy stubs ----

  const addExtensionRequest = useCallback(
    (input: {
      taskId: string;
      requestedDays: number;
      newDeadline: string;
      message: string;
      template: "vi" | "en" | "ja";
    }) => {
      update((prev) => ({
        ...prev,
        extensionRequests: [
          ...prev.extensionRequests,
          { id: newId("ex"), createdAt: new Date().toISOString(), ...input },
        ],
      }));
    },
    [update],
  );

  const addMeetingSlot = useCallback(
    (input: { date: string; startHour: number; durationHours: number }) => {
      update((prev) => ({
        ...prev,
        meetingSlots: [
          ...prev.meetingSlots,
          {
            id: newId("ms"),
            date: input.date,
            startHour: input.startHour,
            durationHours: input.durationHours,
            availableMemberIds: prev.members.map((m) => m.id),
            votes: [],
          },
        ],
      }));
    },
    [update],
  );

  const toggleMeetingVote = useCallback(
    (slotId: string, memberId: string) => {
      update((prev) => ({
        ...prev,
        meetingSlots: prev.meetingSlots.map((s) =>
          s.id === slotId
            ? {
                ...s,
                votes: s.votes.includes(memberId)
                  ? s.votes.filter((v) => v !== memberId)
                  : [...s.votes, memberId],
              }
            : s,
        ),
      }));
    },
    [update],
  );

  const removeMeetingSlot = useCallback(
    (slotId: string) => {
      update((prev) => ({
        ...prev,
        meetingSlots: prev.meetingSlots.filter((s) => s.id !== slotId),
      }));
    },
    [update],
  );

  const toggleOpportunitySaved = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          o.id === id ? { ...o, saved: !o.saved } : o,
        ),
      }));
    },
    [update],
  );

  // ---------------------------------------------------- sample / import ----

  /** Nạp dữ liệu mẫu Phase 2 vào tài khoản hiện tại (chỉ khi người dùng chủ động bấm). */
  const loadSampleData = useCallback(
    (locale: Locale = "vi") => {
      const payload = buildSamplePayload(locale);
      update((prev) => ({
        ...prev,
        ...payload,
        contentLocale: locale,
      }));
    },
    [update],
  );

  const resetToSample = useCallback(
    (locale: Locale = "vi") => {
      if (stateRef.current.isTestAccount) {
        signInTestAccount(locale, true);
      } else {
        loadSampleData(locale);
      }
    },
    [signInTestAccount, loadSampleData],
  );

  const clearAll = useCallback(() => {
    update((prev) => ({
      ...prev,
      tasks: [],
      fixedSchedule: [],
      notifications: [],
    }));
  }, [update]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mvp-progress-tracker.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importJson = useCallback(
    (raw: string): string | null => {
      try {
        const parsed = JSON.parse(raw) as Partial<TrackerState>;
        if (!Array.isArray(parsed.tasks)) return "File không hợp lệ: thiếu mảng 'tasks'.";
        const next = hydratePartial(parsed, stateRef.current.contentLocale);
        persist(next);
        setState(next);
        return null;
      } catch {
        return "Không đọc được file JSON.";
      }
    },
    [persist],
  );

  // --------------------------------------------------------- derived ----

  const visibleTasks = useMemo(
    () => filterByWorkspace(state.tasks, state.workspaceMode),
    [state.tasks, state.workspaceMode],
  );
  const hiddenTasks: Task[] = [];
  const workload = useMemo(
    () => buildWorkload(filterByWorkspace(state.tasks, "group"), state.members),
    [state.tasks, state.members],
  );
  const priority = useMemo(() => computePriority(visibleTasks), [visibleTasks]);
  const conflicts = useMemo(
    () =>
      detectConflicts(
        visibleTasks,
        state.fixedSchedule,
        state.timeBudget,
        state.weekStart,
      ),
    [visibleTasks, state.fixedSchedule, state.timeBudget, state.weekStart],
  );

  /** Bản đồ DailyCapacitySummary cho 7 ngày của tuần hiện tại. */
  const dailyCapacities = useMemo(() => {
    const map: Record<string, DailyCapacitySummary> = {};
    for (const d of weekDays(state.weekStart)) {
      map[d] = computeDailyCapacity(d, visibleTasks, state.fixedSchedule, state.timeBudget);
    }
    return map;
  }, [state.weekStart, visibleTasks, state.fixedSchedule, state.timeBudget]);

  const overall = useMemo(() => {
    const tasks = visibleTasks;
    const activeTasks = tasks.filter((t) => t.status !== "done");
    const estimateTotal = activeTasks.reduce((s, t) => s + t.estimateHours, 0);
    const allEstimateTotal = tasks.reduce((s, t) => s + t.estimateHours, 0);
    const progress = tasks.length
      ? tasks.reduce(
          (s, t) => s + (t.status === "done" ? 1 : t.status === "not_started" ? 0 : 0.5),
          0,
        ) / tasks.length
      : 0;
    const weeklyFixedHours = state.fixedSchedule.reduce(
      (sum, slot) => sum + Math.max(0, slot.endHour - slot.startHour),
      0,
    );
    const capacityTotal =
      state.workspaceMode === "group" && state.members.length > 0
        ? state.members.reduce((s, m) => s + m.capacityHours, 0)
        : Math.max(1, state.timeBudget.maxHoursPerWeek);
    return {
      totalTasks: tasks.length,
      activeTasks: activeTasks.length,
      estimateTotal,
      allEstimateTotal,
      capacityTotal,
      weeklyFixedHours,
      progress,
      done: tasks.filter((t) => t.status === "done").length,
      inProgress: tasks.filter((t) => t.status === "in_progress").length,
      blocked: tasks.filter((t) => t.status === "blocked").length,
      notStarted: tasks.filter((t) => t.status === "not_started").length,
      overdue: tasks.filter(
        (t) => t.deadline && t.status !== "done" && new Date(t.deadline + "T23:59:59") < new Date(),
      ).length,
      personalDueSoon: activeTasks.filter((t) => {
        if (!t.personalDeadline) return false;
        const diff =
          (new Date(t.personalDeadline + "T00:00:00").getTime() -
            new Date(new Date().toISOString().slice(0, 10) + "T00:00:00").getTime()) /
          86400000;
        return diff <= 2;
      }).length,
      utilization: capacityTotal > 0 ? estimateTotal / capacityTotal : 0,
      unreadNotifications: state.notifications.filter((n) => !n.read).length,
      conflictCount: conflicts.length,
    };
  }, [
    visibleTasks,
    state.fixedSchedule,
    state.workspaceMode,
    state.members,
    state.timeBudget,
    state.notifications,
    conflicts.length,
  ]);

  const inQuietHours = false;

  return {
    ...state,
    hydrated,
    visibleTasks,
    hiddenTasks,
    workload,
    priority,
    conflicts,
    dailyCapacities,
    overall,
    inQuietHours,
    getState,
    // actions
    completeOnboarding,
    skipOnboarding,
    completeStart,
    signIn,
    signInTestAccount,
    signOut,
    setContentLocale,
    setWorkspaceMode,
    setTheme,
    connectCalendar,
    disconnectCalendar,
    importCalendarEvents,
    upsertTask,
    removeTask,
    setTaskStatus,
    setTaskQuadrant,
    addTimeBlock,
    moveTimeBlock,
    removeTimeBlock,
    upsertFixedSlot,
    removeFixedSlot,
    upsertMember,
    removeMember,
    setWeekStart,
    shiftWeek,
    setTimeBudget,
    setReminderSettings,
    sendTestReminder,
    setQuietHours,
    setPeakMode,
    setProfile,
    completeProfile,
    refreshNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    addExtensionRequest,
    addMeetingSlot,
    toggleMeetingVote,
    removeMeetingSlot,
    toggleOpportunitySaved,
    loadSampleData,
    resetToSample,
    clearAll,
    exportJson,
    importJson,
  };
}

export type TrackerApi = ReturnType<typeof useTracker>;
