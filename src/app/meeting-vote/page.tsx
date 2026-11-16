"use client";

import { useMemo, useState } from "react";
import { CalendarPlus, Check, Clock3, Trash2, Users } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { addDays, weekDays, weekdayLabel } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";

/**
 * Màn 24 — Bình chọn lịch họp nhóm.
 * Thành viên đề xuất khung giờ rảnh chung, nhóm bỏ phiếu chọn slot trùng nhất.
 */
export default function MeetingVotePage() {
  const { t, formatDate, locale } = useI18n();
  const {
    hydrated,
    members,
    meetingSlots,
    weekStart,
    addMeetingSlot,
    toggleMeetingVote,
    removeMeetingSlot,
    calendarEvents,
  } = useTrackerApi();

  const [date, setDate] = useState(addDays(weekStart, 1));
  const [startHour, setStartHour] = useState(19);
  const [durationHours, setDurationHours] = useState(2);

  const days = useMemo(() => weekDays(weekStart), [weekStart]);

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const total = members.length;

  /** Slot có bị trùng với sự kiện lịch đã đồng bộ không. */
  const conflictsWithCalendar = (d: string, h: number, dur: number) =>
    calendarEvents.some(
      (e) => e.date === d && h < e.startHour + e.durationHours && e.startHour < h + dur,
    );

  return (
    <div className="space-y-6">
      <PageHeader screenNo={24} title={t("nav.meetingVote")} description={t("vote.subtitle")} />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Đề xuất lịch họp */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarPlus className="h-4 w-4 text-primary" />
              {t("vote.propose")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">{t("vote.proposeHint")}</p>

            <div className="space-y-1.5">
              <Label htmlFor="vote-date">{t("vote.date")}</Label>
              <Input
                id="vote-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="vote-start">{t("vote.startHour")}</Label>
                <Input
                  id="vote-start"
                  type="number"
                  min={0}
                  max={23}
                  value={startHour}
                  onChange={(e) => setStartHour(Number(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="vote-duration">{t("vote.duration")}</Label>
                <Input
                  id="vote-duration"
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value) || 0)}
                />
              </div>
            </div>

            {conflictsWithCalendar(date, startHour, durationHours) && (
              <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
                {t("vote.conflict")}
              </Badge>
            )}

            <Button
              className="w-full"
              onClick={() =>
                addMeetingSlot({ date, startHour, durationHours })
              }
            >
              <CalendarPlus className="h-4 w-4" />
              {t("vote.create")}
            </Button>

            <div className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
              <p className="font-medium text-foreground">{t("vote.week")}</p>
              <p className="mt-1 tabular-nums">
                {days.map((d) => weekdayLabel(d, locale)).join(" · ")}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Danh sách slot */}
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">{t("vote.slots")}</h2>
            <Badge variant="secondary" className="font-normal">
              <Users className="mr-1 h-3 w-3" />
              {total} {t("common.tasks")}
            </Badge>
          </div>

          {meetingSlots.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                {t("vote.slotsEmpty")}
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
            {meetingSlots.map((slot) => {
              const agreed = total > 0 && slot.votes.length >= total;
              return (
                <Card
                  key={slot.id}
                  className={agreed ? "border-emerald-300" : undefined}
                >
                  <CardContent className="flex flex-wrap items-start gap-4 p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Clock3 className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {weekdayLabel(slot.date, locale)} ・ {formatDate(slot.date)} ・{" "}
                        {slot.startHour}:00 +{slot.durationHours}h
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={
                            agreed
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : undefined
                          }
                        >
                          {t("vote.votes", { n: slot.votes.length, total })}
                        </Badge>
                        {agreed && (
                          <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700">
                            <Check className="mr-1 h-3 w-3" />
                            {t("vote.agreed")}
                          </Badge>
                        )}
                        {conflictsWithCalendar(
                          slot.date,
                          slot.startHour,
                          slot.durationHours,
                        ) && (
                          <Badge
                            variant="outline"
                            className="border-amber-200 bg-amber-50 text-amber-700"
                          >
                            {t("vote.overlap")}
                          </Badge>
                        )}
                      </div>

                      <Progress
                        value={total ? (slot.votes.length / total) * 100 : 0}
                        className="mt-2 h-1.5"
                      />

                      <div className="mt-3 flex flex-wrap gap-2">
                        {members.map((m) => {
                          const voted = slot.votes.includes(m.id);
                          return (
                            <Button
                              key={m.id}
                              size="xs"
                              variant={voted ? "default" : "outline"}
                              onClick={() => toggleMeetingVote(slot.id, m.id)}
                            >
                              {voted && <Check className="h-3 w-3" />}
                              {m.name}
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t("common.delete")}
                      onClick={() => removeMeetingSlot(slot.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
