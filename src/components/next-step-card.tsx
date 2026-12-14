"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  ListPlus,
  type LucideIcon,
} from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { useI18n } from "@/lib/i18n";
import type { DictionaryKey } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

interface Step {
  icon: LucideIcon;
  titleKey: DictionaryKey;
  bodyKey: DictionaryKey;
  href: string;
  ctaKey: DictionaryKey;
  tone: "danger" | "warn" | "primary" | "good";
}

/**
 * Thẻ gợi ý hành động tiếp theo cho Phase 2 (đã bỏ trỏ sang /extend & /priority).
 */
export function NextStepCard() {
  const { t } = useI18n();
  const { hydrated, visibleTasks, overall, conflicts } = useTrackerApi();

  if (!hydrated) return null;

  const active = visibleTasks.filter((task) => task.status !== "done");
  const unscheduled = active.filter((task) => task.blocks.length === 0);

  let step: Step;

  if (conflicts.length > 0) {
    step = {
      icon: AlertTriangle,
      titleKey: "next.conflict.title",
      bodyKey: "next.conflict.body",
      href: "/alerts",
      ctaKey: "next.conflict.cta",
      tone: "danger",
    };
  } else if (overall.personalDueSoon > 0) {
    step = {
      icon: CalendarClock,
      titleKey: "p2.nextPersonalTitle",
      bodyKey: "p2.nextPersonalBody",
      href: "/personal-deadline",
      ctaKey: "p2.nextPersonalCta",
      tone: "warn",
    };
  } else if (visibleTasks.length === 0) {
    step = {
      icon: ListPlus,
      titleKey: "next.empty.title",
      bodyKey: "next.empty.body",
      href: "/tasks/new",
      ctaKey: "next.empty.cta",
      tone: "primary",
    };
  } else if (unscheduled.length > 0) {
    step = {
      icon: CalendarRange,
      titleKey: "next.schedule.title",
      bodyKey: "next.schedule.body",
      href: "/week",
      ctaKey: "next.schedule.cta",
      tone: "primary",
    };
  } else {
    step = {
      icon: CheckCircle2,
      titleKey: "next.done.title",
      bodyKey: "next.done.body",
      href: "/board",
      ctaKey: "dash.viewBoard",
      tone: "good",
    };
  }

  const Icon = step.icon;
  const styles = {
    danger: {
      box: "border-red-200/90 bg-red-50/70 dark:border-red-900/70 dark:bg-red-950/35",
      icon: "bg-red-600 text-white",
      label: "text-red-700 dark:text-red-400",
      link: "text-red-700 dark:text-red-300",
    },
    warn: {
      box: "border-amber-200/90 bg-amber-50/70 dark:border-amber-900/70 dark:bg-amber-950/35",
      icon: "bg-amber-500 text-white",
      label: "text-amber-700 dark:text-amber-400",
      link: "text-amber-800 dark:text-amber-300",
    },
    primary: {
      box: "border-primary/25 bg-primary/6",
      icon: "bg-primary text-primary-foreground",
      label: "text-primary",
      link: "text-primary",
    },
    good: {
      box: "border-emerald-200/80 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/30",
      icon: "bg-emerald-600 text-white",
      label: "text-emerald-700 dark:text-emerald-400",
      link: "text-emerald-700 dark:text-emerald-300",
    },
  }[step.tone];

  return (
    <div className={cn("rounded-2xl border p-4", styles.box)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5">
        <div className="flex items-start gap-3 sm:flex-1 sm:items-center">
          <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", styles.icon)}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn("text-[11px] font-semibold uppercase tracking-wider", styles.label)}>
              {t("next.label")}
            </p>
            <h2 className="mt-0.5 text-sm font-semibold text-foreground">{t(step.titleKey)}</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {t(step.bodyKey)}
            </p>
          </div>
        </div>
        <Link
          href={step.href}
          className={cn(
            "inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-card px-3.5 py-2 text-xs font-semibold shadow-xs ring-1 ring-border transition-colors hover:bg-muted sm:w-auto sm:shrink-0",
            styles.link,
          )}
        >
          {t(step.ctaKey)}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
