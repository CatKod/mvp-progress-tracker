"use client";

import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  LayoutGrid,
  ListPlus,
  Users,
} from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { useI18n } from "@/lib/i18n";
import type { DictionaryKey } from "@/lib/i18n/types";

/**
 * "Bước tiếp theo" — một lời gợi ý duy nhất, đúng việc cần làm tiếp theo.
 *
 * Đây là phần cốt lõi của việc "tối ưu luồng theo dạng câu chuyện": thay vì
 * để người dùng tự nhìn 11 mục sidebar rồi phải đoán, app chủ động chỉ đúng
 * một hành động tiếp theo dựa trên trạng thái hiện tại.
 *
 * Thứ tự ưu tiên (đầu tiên khớp sẽ thắng):
 *   1. Có task trễ hạn        → gia hạn deadline
 *   2. Trùng deadline          → xem cảnh báo
 *   3. Quá tải công suất      → xem ngân sách thời gian
 *   4. Chưa có task nào        → thêm task
 *   5. Còn task chưa xếp lịch  → xếp lịch tuần
 *   6. Task chưa phân loại     → task board
 *   7. Vẫn còn việc            → xem ưu tiên
 *   8. Xong hết               → cảnh báo để khen
 */

interface Step {
  icon: LucideIcon;
  titleKey: DictionaryKey;
  bodyKey: DictionaryKey;
  href: string;
  ctaKey: DictionaryKey;
}

export function NextStepCard() {
  const { t } = useI18n();
  const { hydrated, visibleTasks, overall, conflicts, priority } = useTrackerApi();

  if (!hydrated) return null;

  const active = visibleTasks.filter((task) => task.status !== "done");
  const unscheduled = active.filter((task) => task.blocks.length === 0);
  const unsorted = active.filter((task) => !task.quadrant);

  let step: Step | null = null;

  if (overall.overdue > 0) {
    step = {
      icon: AlertTriangle,
      titleKey: "next.overdue.title",
      bodyKey: "next.overdue.body",
      href: "/extend",
      ctaKey: "next.overdue.cta",
    };
  } else if (conflicts.length > 0) {
    step = {
      icon: CalendarDays,
      titleKey: "next.conflict.title",
      bodyKey: "next.conflict.body",
      href: "/alerts",
      ctaKey: "next.conflict.cta",
    };
  } else if (overall.utilization > 1) {
    step = {
      icon: Users,
      titleKey: "next.overload.title",
      bodyKey: "next.overload.body",
      href: "/capacity",
      ctaKey: "next.overload.cta",
    };
  } else if (visibleTasks.length === 0) {
    step = {
      icon: ListPlus,
      titleKey: "next.empty.title",
      bodyKey: "next.empty.body",
      href: "/tasks/new",
      ctaKey: "next.empty.cta",
    };
  } else if (unscheduled.length > 0) {
    step = {
      icon: CalendarRange,
      titleKey: "next.schedule.title",
      bodyKey: "next.schedule.body",
      href: "/week",
      ctaKey: "next.schedule.cta",
    };
  } else if (unsorted.length > 0) {
    step = {
      icon: LayoutGrid,
      titleKey: "next.sort.title",
      bodyKey: "next.sort.body",
      href: "/board",
      ctaKey: "next.sort.cta",
    };
  } else if (priority.length > 0) {
    step = {
      icon: ListPlus,
      titleKey: "next.priority.title",
      bodyKey: "next.priority.body",
      href: "/priority",
      ctaKey: "next.priority.cta",
    };
  } else {
    step = {
      icon: CheckCircle2,
      titleKey: "next.done.title",
      bodyKey: "next.done.body",
      href: "/group",
      ctaKey: "next.done.cta",
    };
  }

  const Icon = step.icon;

  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Icon className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
            {t("next.label")}
          </p>
          <h2 className="mt-0.5 text-sm font-semibold text-foreground">{t(step.titleKey)}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t(step.bodyKey)}
          </p>
          <Link
            href={step.href}
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            {t(step.ctaKey)}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
