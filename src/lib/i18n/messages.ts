"use client";

import { useI18n } from "./index";
import type { DictionaryKey } from "./types";
import type { ConflictAlert } from "../types";

export function useDomainMessages() {
  const { t } = useI18n();

  const reminderTitle = (raw: string) => {
    if (raw === "overdue") return t("notify.overdue");
    if (raw === "dueToday") return t("notify.dueToday");
    const [key, n] = raw.split(":");
    if (key === "inDays") return t("notify.inDays", { n: Number(n) });
    return raw;
  };

  const reminderBody = (raw: string) => {
    const parts = raw.split(":");
    const [key, title, arg] = parts;
    if (key === "bodyOverdue") return t("notify.bodyOverdue", { title, n: Number(arg) });
    if (key === "bodyDue") return t("notify.bodyDue", { title, date: formatShort(arg) });
    return raw;
  };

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

  const conflictMessage = (alert: ConflictAlert) => {
    if (alert.kind === "fixed_overlap") {
      return t("alerts.msg.fixedOverlap", {
        fixed: alert.fixedTitle ?? "",
        range: alert.overlapRange ?? "",
        date: formatShort(alert.date),
      });
    }
    if (alert.kind === "daily_overload") {
      return t("alerts.msg.dailyOverload", {
        date: formatShort(alert.date),
        hours: alert.totalHours,
        cap: alert.capacityHours ?? 6,
      });
    }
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
