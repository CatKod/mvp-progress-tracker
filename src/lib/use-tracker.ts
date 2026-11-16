"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addWeeks,
  applyPeakMode,
  buildWorkload,
  computePriority,
  detectConflicts,
  generateReminders,
  hiddenByPeakMode,
  isWithinQuietHours,
  startOfWeek,
} from "./domain";
import { buildInitialState, resampleLocale } from "./sample-data";
import type { Locale } from "./i18n/types";
import type {
  AppNotification,
  AuthSession,
  CalendarConnection,
  CalendarKind,
  CalendarEvent,
  Difficulty,
  Impact,
  Member,
  Opportunity,
  ProgressStatus,
  Quadrant,
  Task,
  TaskCategory,
  TimeBlock,
  TrackerState,
} from "./types";

export const STORAGE_KEY = "mvp-progress-tracker:v3";

function emptyState(): TrackerState {
  return {
    profile: {
      fullName: "",
      faculty: "",
      year: 1,
      gender: "unspecified",
      studentId: "",
      onboarded: false,
      profileCompleted: false,
    },
    session: null,
    calendarConnection: {
      connected: false,
      accountEmail: "",
      connectedAt: "",
      calendars: ["class", "work", "club"],
    },
    onboardingSeen: false,
    startCompleted: false,
    contentLocale: "vi",
    tasks: [],
    members: [],
    timeBudget: { maxHoursPerDay: 6, maxHoursPerWeek: 30 },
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

function loadState(locale: Locale = "vi"): TrackerState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState(locale);
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    const base = emptyState();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      session: parsed.session ?? base.session,
      calendarConnection: { ...base.calendarConnection, ...(parsed.calendarConnection ?? {}) },
      timeBudget: { ...base.timeBudget, ...(parsed.timeBudget ?? {}) },
      quietHours: { ...base.quietHours, ...(parsed.quietHours ?? {}) },
      peakMode: { ...base.peakMode, ...(parsed.peakMode ?? {}) },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : base.tasks,
      members: Array.isArray(parsed.members) ? parsed.members : base.members,
      calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      meetingSlots: Array.isArray(parsed.meetingSlots) ? parsed.meetingSlots : [],
      extensionRequests: Array.isArray(parsed.extensionRequests) ? parsed.extensionRequests : [],
      opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : [],
    };
  } catch {
    return buildInitialState(locale);
  }
}

let idCounter = 0;
function newId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export interface TaskDraft {
  id?: string;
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

export function useTracker() {
  const [state, setState] = useState<TrackerState>(emptyState);
  const [hydrated, setHydrated] = useState(false);
  // Ref giữ state mới nhất — cập nhật ĐỒNG BỘ trong update()/persist(),
  // không gán lại ở render để tránh ghi đè bản mới bằng bản cũ.
  const stateRef = useRef<TrackerState>(state);

  useEffect(() => {
    const loaded = loadState();
    stateRef.current = loaded;
    setState(loaded);
    setHydrated(true);
  }, []);
  /**
   * Đọc state mới nhất theo kiểu đồng bộ.
   * Dùng cho FlowGate: sau khi gọi action, `state` của React có thể chưa
   * render lại, nhưng ref đã cập nhật ngay → quyết định chuyển màn chính xác.
   */
  const getState = useCallback(() => stateRef.current, []);

  /**
   * Ghi state xuống localStorage ngay lập tức.
   * Bắt buộc: nếu chỉ ghi trong useEffect, một chuyển màn ngay sau khi
   * gọi action sẽ đọc localStorage cũ → FlowGate đẩy ngược về bước trước.
   */
  const persist = useCallback((next: TrackerState) => {
    stateRef.current = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* quota exceeded — bỏ qua */
    }
  }, []);

  /**
   * Cập nhật state đồng bộ: tính state mới từ state hiện tại, ghi localStorage
   * ngay, rồi cập nhật React state. Nhờ vậy `router.push` ở event handler
   * luôn thấy dữ liệu mới nhất.
   */
  const update = useCallback(
    (fn: (prev: TrackerState) => TrackerState) => {
      const next = fn(stateRef.current);
      persist(next);
      setState(next);
    },
    [persist],
  );

  useEffect(() => {
    if (!hydrated) return;
    // Persist tức thời đã xử lý ở update(); effect này chỉ để an toàn cho
    // các thay đổi state ngoài luồng action (ví dụ hydrate).
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* quota exceeded — bỏ qua */
    }
  }, [state, hydrated]);

  // ------------------------------------------------------ sign-in flow ----

  const completeOnboarding = useCallback(() => {
    update((prev) => ({ ...prev, onboardingSeen: true }));
  }, [update]);

  const skipOnboarding = useCallback(() => {
    update((prev) => ({ ...prev, onboardingSeen: true }));
  }, [update]);

  /**
   * Người dùng đã xem màn "Bắt đầu" — đánh dấu để lần sau vào thẳng app.
   */
  const completeStart = useCallback(() => {
    update((prev) => ({ ...prev, startCompleted: true }));
  }, [update]);

  const signIn = useCallback(
    (input: { provider: "email" | "google"; email: string }) => {
      const session: AuthSession = {
        provider: input.provider,
        email: input.email,
        createdAt: new Date().toISOString(),
      };
      update((prev) => ({
        ...prev,
        session,
        profile: prev.profile.studentId
          ? prev.profile
          : { ...prev.profile, studentId: input.provider === "email" ? "" : "" },
      }));
    },
    [],
  );

  const signOut = useCallback(() => {
    update((prev) => ({ ...prev, session: null }));
  }, [update]);

  /**
   * Đổi ngôn ngữ của NỘI DUNG mẫu (tên task, thành viên, cơ hội, lịch).
   * Nhãn giao diện đã do I18nProvider xử lý; hàm này chỉ đổi phần dữ liệu.
   */
  const setContentLocale = useCallback(
    (locale: Locale) => {
      update((prev) => resampleLocale(prev, prev.contentLocale ?? "vi", locale));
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
    [],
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

  /** Nhập sự kiện lịch (mô phỏng) — màn 4. */
  const importCalendarEvents = useCallback((events: CalendarEvent[]) => {
    update((prev) => ({ ...prev, calendarEvents: events }));
  }, [update]);

  // ------------------------------------------------------------ tasks ----

  const upsertTask = useCallback((draft: TaskDraft) => {
    update((prev) => {
      const timestamp = new Date().toISOString();
      if (draft.id) {
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === draft.id
              ? {
                  ...t,
                  ...draft,
                  estimateHours: Number(draft.estimateHours) || 0,
                  updatedAt: timestamp,
                }
              : t,
          ),
        };
      }
      const task: Task = {
        id: newId("t"),
        feature: draft.feature,
        title: draft.title,
        subject: draft.subject ?? "",
        detail: draft.detail ?? "",
        deadline: draft.deadline,
        personalDeadline: draft.personalDeadline ?? "",
        assignee: draft.assignee ?? "",
        difficulty: draft.difficulty,
        impact: draft.impact,
        quadrant: draft.quadrant ?? "important_not_urgent",
        estimateHours: Number(draft.estimateHours) || 0,
        status: draft.status ?? "not_started",
        issues: draft.issues ?? "",
        memo: draft.memo ?? "",
        category: draft.category ?? "study",
        blocks: draft.blocks ?? [],
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      return { ...prev, tasks: [...prev.tasks, task] };
    });
  }, [update]);

  const removeTask = useCallback((id: string) => {
    update((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
      notifications: prev.notifications.filter((n) => n.taskId !== id),
    }));
  }, [update]);

  const setTaskStatus = useCallback((id: string, status: ProgressStatus) => {
    update((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t,
      ),
    }));
  }, [update]);

  const setTaskQuadrant = useCallback((id: string, quadrant: Quadrant) => {
    update((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, quadrant, updatedAt: new Date().toISOString() } : t,
      ),
    }));
  }, [update]);

  const addTimeBlock = useCallback((taskId: string, block: Omit<TimeBlock, "id">) => {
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
  }, [update]);

  const removeTimeBlock = useCallback((taskId: string, blockId: string) => {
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
  }, [update]);

  // --------------------------------------------------------- members ----

  const upsertMember = useCallback((input: Partial<Member> & { name: string }) => {
    update((prev) => {
      if (input.id) {
        return {
          ...prev,
          members: prev.members.map((m) =>
            m.id === input.id
              ? {
                  ...m,
                  ...input,
                  capacityHours: Number(input.capacityHours) || 0,
                }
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
  }, [update]);

  const removeMember = useCallback((id: string) => {
    update((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));
  }, [update]);

  // -------------------------------------------------------- settings ----

  const setWeekStart = useCallback((weekStart: string) => {
    update((prev) => ({ ...prev, weekStart }));
  }, [update]);

  const shiftWeek = useCallback((delta: number) => {
    update((prev) => ({ ...prev, weekStart: addWeeks(prev.weekStart, delta) }));
  }, [update]);

  const setTimeBudget = useCallback((budget: Partial<TrackerState["timeBudget"]>) => {
    update((prev) => ({ ...prev, timeBudget: { ...prev.timeBudget, ...budget } }));
  }, [update]);

  const setQuietHours = useCallback((quiet: Partial<TrackerState["quietHours"]>) => {
    update((prev) => ({ ...prev, quietHours: { ...prev.quietHours, ...quiet } }));
  }, [update]);

  const setPeakMode = useCallback((peak: Partial<TrackerState["peakMode"]>) => {
    update((prev) => ({ ...prev, peakMode: { ...prev.peakMode, ...peak } }));
  }, [update]);

  const setProfile = useCallback((profile: Partial<TrackerState["profile"]>) => {
    update((prev) => ({ ...prev, profile: { ...prev.profile, ...profile } }));
  }, [update]);

  const completeProfile = useCallback(() => {
    update((prev) => ({ ...prev, profile: { ...prev.profile, profileCompleted: true } }));
  }, [update]);

  // --------------------------------------------------- notifications ----

  const refreshNotifications = useCallback(() => {
    update((prev) => {
      const reminders = generateReminders(prev.tasks);
      const existing = new Set(prev.notifications.map((n) => n.taskId));
      const fresh: AppNotification[] = reminders
        .filter((r) => !existing.has(r.taskId))
        .map((r) => ({
          id: newId("nt"),
          title: r.title,
          body: r.body,
          at: new Date().toISOString(),
          read: false,
          taskId: r.taskId,
          muted: isWithinQuietHours(prev.quietHours, new Date().getHours()),
        }));
      return { ...prev, notifications: [...fresh, ...prev.notifications] };
    });
  }, [update]);

  const markNotificationRead = useCallback((id: string) => {
    update((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, [update]);

  const markAllNotificationsRead = useCallback(() => {
    update((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [update]);

  // ------------------------------------------------- extension request ----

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
    [],
  );

  // ------------------------------------------------------ meeting votes ---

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
    [],
  );

  const toggleMeetingVote = useCallback((slotId: string, memberId: string) => {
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
  }, [update]);

  const removeMeetingSlot = useCallback((slotId: string) => {
    update((prev) => ({
      ...prev,
      meetingSlots: prev.meetingSlots.filter((s) => s.id !== slotId),
    }));
  }, [update]);

  // ------------------------------------------------------ opportunities ---

  const toggleOpportunitySaved = useCallback((id: string) => {
    update((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id ? { ...o, saved: !o.saved } : o,
      ),
    }));
  }, [update]);

  // ---------------------------------------------------- import/export ----

  const resetToSample = useCallback(
    (locale: Locale = "vi") => {
      const next = buildInitialState(locale);
      persist(next);
      setState(next);
    },
    [persist],
  );

  const clearAll = useCallback(() => {
    const next = emptyState();
    persist(next);
    setState(next);
  }, [persist]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mvp-progress-tracker.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importJson = useCallback((raw: string): string | null => {
    try {
      const parsed = JSON.parse(raw) as Partial<TrackerState>;
      if (!Array.isArray(parsed.tasks)) return "File không hợp lệ: thiếu mảng 'tasks'.";
      const next = { ...emptyState(), ...parsed } as TrackerState;
      persist(next);
      setState(next);
      return null;
    } catch {
      return "Không đọc được file JSON.";
    }
  }, [persist]);

  // --------------------------------------------------------- derived ----

  const visibleTasks = useMemo(() => applyPeakMode(state), [state]);
  const hiddenTasks = useMemo(() => hiddenByPeakMode(state), [state]);
  const workload = useMemo(
    () => buildWorkload(visibleTasks, state.members),
    [visibleTasks, state.members],
  );
  const priority = useMemo(() => computePriority(visibleTasks), [visibleTasks]);
  const conflicts = useMemo(() => detectConflicts(visibleTasks), [visibleTasks]);

  const overall = useMemo(() => {
    const tasks = visibleTasks;
    const estimateTotal = tasks.reduce((s, t) => s + t.estimateHours, 0);
    const progress = tasks.length
      ? tasks.reduce((s, t) => s + (t.status === "done" ? 1 : t.status === "not_started" ? 0 : 0.5), 0) /
        tasks.length
      : 0;
    const capacityTotal = state.members.reduce((s, m) => s + m.capacityHours, 0);
    return {
      totalTasks: tasks.length,
      estimateTotal,
      capacityTotal,
      progress,
      done: tasks.filter((t) => t.status === "done").length,
      inProgress: tasks.filter((t) => t.status === "in_progress").length,
      blocked: tasks.filter((t) => t.status === "blocked").length,
      notStarted: tasks.filter((t) => t.status === "not_started").length,
      overdue: tasks.filter(
        (t) => t.deadline && t.status !== "done" && new Date(t.deadline + "T23:59:59") < new Date(),
      ).length,
      utilization: capacityTotal > 0 ? estimateTotal / capacityTotal : 0,
      unreadNotifications: state.notifications.filter((n) => !n.read).length,
    };
  }, [visibleTasks, state.members, state.notifications]);

  /** Đang nằm trong khung giờ im lặng hay không — dùng để hiển thị cảnh báo. */
  const inQuietHours = useMemo(
    () => isWithinQuietHours(state.quietHours, new Date().getHours()),
    [state.quietHours],
  );

  return {
    // state
    ...state,
    hydrated,
    // derived
    visibleTasks,
    hiddenTasks,
    workload,
    priority,
    conflicts,
    overall,
    inQuietHours,
    getState,
    // actions
    completeOnboarding,
    skipOnboarding,
    completeStart,
    signIn,
    signOut,
    setContentLocale,
    connectCalendar,
    disconnectCalendar,
    importCalendarEvents,
    upsertTask,
    removeTask,
    setTaskStatus,
    setTaskQuadrant,
    addTimeBlock,
    removeTimeBlock,
    upsertMember,
    removeMember,
    setWeekStart,
    shiftWeek,
    setTimeBudget,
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
    resetToSample,
    clearAll,
    exportJson,
    importJson,
  };
}

export type TrackerApi = ReturnType<typeof useTracker>;
