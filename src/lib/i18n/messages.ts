"use client";

import { useI18n } from "./index";
import type { DictionaryKey } from "./types";

/**
 * Dịch các chuỗi " có cấu trúc" do tầng domain sinh ra (reason của ưu tiên,
 * nội dung thông báo, thông điệp cảnh báo trùng deadline).
 *
 * Domain không import i18n để giữ cho nó thuần khiết — thay vào đó nó trả về
 * chuỗi có dạng `key` hoặc `key:arg1:arg2`, và tầng UI gọi qua đây.
 */
export function useDomainMessages() {
  const { t } = useI18n();

  /** "overdue" | "dueToday" | "inDays:3" → chuỗi đã dịch. */
  const reminderTitle = (raw: string) => {
    if (raw === "overdue") return t("notify.overdue");
    if (raw === "dueToday") return t("notify.dueToday");
    const [key, n] = raw.split(":");
    if (key === "inDays") return t("notify.inDays", { n: Number(n) });
    return raw;
  };

  /** "bodyOverdue:Tiêu đề:3" | "bodyDue:Tiêu đề:2026-01-01" → chuỗi đã dịch. */
  const reminderBody = (raw: string) => {
    const parts = raw.split(":");
    const [key, title, arg] = parts;
    if (key === "bodyOverdue") return t("notify.bodyOverdue", { title, n: Number(arg) });
    if (key === "bodyDue") return t("notify.bodyDue", { title, date: formatShort(arg) });
    return raw;
  };

  /** Reason của computePriority: "overdue" | "dueToday" | "soon:d:impact:difficulty". */
  const priorityReason = (raw: string) => {
    if (raw === "overdue") return t("priority.reason.overdue");
    if (raw === "dueToday") return t("priority.reason.dueToday");
    const [key, days, impact, difficulty] = raw.split(":");
    if (key === "soon") {
      return t("priority.reason.soon", {
        days: Number(days),
        impact: t(`impact.${impact}` as DictionaryKey),
        difficulty: t(`difficulty.${difficulty}` as DictionaryKey),
      });
    }
    return raw;
  };

  /** Thông điệp cảnh báo trùng deadline (màn 19). */
  const conflictMessage = (alert: {
    kind: "same_day" | "too_close";
    date: string;
    totalHours: number;
    taskIds: string[];
    gapDays?: number;
  }) => {
    if (alert.kind === "same_day") {
      return t("alerts.msg.sameDay", {
        count: alert.taskIds.length,
        date: formatShort(alert.date),
        hours: alert.totalHours,
      });
    }
    return t("alerts.msg.tooClose", {
      gap: alert.gapDays ?? 0,
      hours: alert.totalHours,
    });
  };

  return { reminderTitle, reminderBody, priorityReason, conflictMessage };
}

function formatShort(iso: string): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
