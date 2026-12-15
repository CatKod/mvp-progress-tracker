"use client";

import { useState } from "react";
import { Briefcase, CalendarClock, Coffee, GraduationCap, Plus, Trash2 } from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatHourRange, weekdayFullLabel } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import type { FixedScheduleKind, FixedScheduleSlot } from "@/lib/types";
import { cn } from "@/lib/utils";

const KIND_STYLE: Record<
  FixedScheduleKind,
  { icon: typeof GraduationCap; badge: string; labelKey: "fixed.kind.class" | "fixed.kind.internship" | "fixed.kind.parttime" }
> = {
  class: {
    icon: GraduationCap,
    badge: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
    labelKey: "fixed.kind.class",
  },
  internship: {
    icon: Briefcase,
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
    labelKey: "fixed.kind.internship",
  },
  parttime: {
    icon: Coffee,
    badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    labelKey: "fixed.kind.parttime",
  },
};

const HOURS_OPTIONS = Array.from({ length: 19 }, (_, i) => i + 6); // 06:00 .. 24:00

/**
 * Modal quản lý Lịch học, Ca thực tập & Làm thêm cố định hàng tuần (Chức năng 2 — Task 5).
 * Tích hợp `validateCheckOverlap()` tại client, chặn submit & hiện Toast lỗi khi trùng ca.
 */
export function FixedScheduleDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const { fixedSchedule, upsertFixedSlot, removeFixedSlot } = useTrackerApi();

  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<FixedScheduleKind>("class");
  const [dayOfWeek, setDayOfWeek] = useState<0 | 1 | 2 | 3 | 4 | 5 | 6>(0);
  const [startHour, setStartHour] = useState(8);
  const [endHour, setEndHour] = useState(11);
  const [location, setLocation] = useState("");
  const [inlineError, setInlineError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setInlineError(t("fixed.titleRequired"));
      return;
    }
    if (endHour <= startHour) {
      setInlineError(t("fixed.rangeError"));
      toast({ title: t("fixed.rangeError"), tone: "error" });
      return;
    }

    const result = upsertFixedSlot({
      title: title.trim(),
      kind,
      dayOfWeek,
      startHour,
      endHour,
      location: location.trim() || undefined,
    });

    if (!result.ok) {
      const conflict = result.conflict;
      const msg = t("fixed.overlapError", {
        title: conflict.title || t("fixed.kind.class"),
        range: formatHourRange(conflict.startHour, conflict.endHour),
        day: weekdayFullLabel(conflict.dayOfWeek, locale),
      });
      setInlineError(msg);
      toast({
        title: t("fixed.overlapTitle"),
        description: msg,
        tone: "error",
      });
      return;
    }

    setInlineError(null);
    setTitle("");
    setLocation("");
    toast({
      title: t("fixed.addedToast"),
      description: `${result.slot.title} (${weekdayFullLabel(result.slot.dayOfWeek, locale)} ${formatHourRange(result.slot.startHour, result.slot.endHour)})`,
      tone: "success",
    });
  };

  const sorted = [...fixedSchedule].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek || a.startHour - b.startHour,
  );

  const totalWeeklyFixed = fixedSchedule.reduce(
    (sum, s) => sum + Math.max(0, s.endHour - s.startHour),
    0,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-primary" />
            {t("fixed.modalTitle")}
          </DialogTitle>
          <DialogDescription>{t("fixed.modalSubtitle")}</DialogDescription>
        </DialogHeader>

        {/* Form thêm lịch cố định */}
        <form
          onSubmit={handleAdd}
          className="space-y-3 rounded-xl border border-border bg-muted/30 p-3.5"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="fs-title">{t("fixed.name")}</Label>
              <Input
                id="fs-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (inlineError) setInlineError(null);
                }}
                placeholder={t("fixed.namePlaceholder")}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t("fixed.kind")}</Label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["class", "internship", "parttime"] as FixedScheduleKind[]).map((k) => {
                  const Icon = KIND_STYLE[k].icon;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKind(k)}
                      className={cn(
                        "flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-medium transition-colors",
                        kind === k
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card text-muted-foreground hover:bg-muted",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{t(KIND_STYLE[k].labelKey)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label>{t("fixed.day")}</Label>
              <Select
                value={String(dayOfWeek)}
                onValueChange={(v) => setDayOfWeek(Number(v) as 0 | 1 | 2 | 3 | 4 | 5 | 6)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{weekdayFullLabel(dayOfWeek, locale)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                    <SelectItem key={d} value={String(d)}>
                      {weekdayFullLabel(d, locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>{t("fixed.start")}</Label>
              <Select
                value={String(startHour)}
                onValueChange={(v) => {
                  const next = Number(v);
                  setStartHour(next);
                  if (endHour <= next) setEndHour(Math.min(24, next + 2));
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>{`${String(startHour).padStart(2, "0")}:00`}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {HOURS_OPTIONS.slice(0, -1).map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {`${String(h).padStart(2, "0")}:00`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>{t("fixed.end")}</Label>
              <Select value={String(endHour)} onValueChange={(v) => setEndHour(Number(v))}>
                <SelectTrigger className="w-full">
                  <SelectValue>{endHour === 24 ? "24:00" : `${String(endHour).padStart(2, "0")}:00`}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {HOURS_OPTIONS.slice(1).map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {h === 24 ? "24:00" : `${String(h).padStart(2, "0")}:00`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fs-loc">{t("fixed.location")}</Label>
              <Input
                id="fs-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="D9-301..."
              />
            </div>
          </div>

          {inlineError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              {inlineError}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-xs text-muted-foreground">
              {t("fixed.totalWeekly", { hours: totalWeeklyFixed, count: fixedSchedule.length })}
            </p>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" />
              {t("fixed.add")}
            </Button>
          </div>
        </form>

        {/* Danh sách lịch cố định hiện có */}
        <div className="space-y-2">
          {sorted.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
              {t("fixed.empty")}
            </p>
          ) : (
            sorted.map((slot: FixedScheduleSlot) => {
              const meta = KIND_STYLE[slot.kind];
              const Icon = meta.icon;
              return (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{slot.title}</span>
                      <Badge variant="outline" className={cn("gap-1 font-normal", meta.badge)}>
                        <Icon className="h-3 w-3" />
                        {t(meta.labelKey)}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                      {weekdayFullLabel(slot.dayOfWeek, locale)} ・{" "}
                      {formatHourRange(slot.startHour, slot.endHour)} ({slot.endHour - slot.startHour}h)
                      {slot.location ? ` ・ ${slot.location}` : ""}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      removeFixedSlot(slot.id);
                      toast({ title: t("fixed.deletedToast"), tone: "default" });
                    }}
                    aria-label={t("common.delete")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
