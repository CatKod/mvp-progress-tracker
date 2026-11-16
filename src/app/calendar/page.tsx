"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, CalendarDays, Check, Loader2, Unlink } from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { FlowGate } from "@/components/flow-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { SAMPLE_CALENDAR } from "@/lib/sample-data";
import type { CalendarKind } from "@/lib/types";

const KINDS: CalendarKind[] = ["class", "work", "club", "other"];

const KIND_LABEL_KEY = {
  class: "calendar.p1",
  work: "calendar.p2",
  club: "calendar.p3",
  other: "opp.all",
} as const;

/**
 * Màn 4 — Kết nối Google Calendar (mô phỏng OAuth).
 * Không gọi tới Google: dữ liệu lịch lấy từ bộ mẫu.
 */
export default function CalendarPage() {
  return (
    <FlowGate require="session">
      <CalendarForm />
    </FlowGate>
  );
}

function CalendarForm() {
  const router = useRouter();
  const { t } = useI18n();
  const {
    hydrated,
    calendarConnection,
    connectCalendar,
    disconnectCalendar,
    importCalendarEvents,
  } = useTrackerApi();

  const [connecting, setConnecting] = useState(false);
  const [email, setEmail] = useState(calendarConnection.accountEmail || "student@gmail.com");
  const [selected, setSelected] = useState<CalendarKind[]>(
    calendarConnection.calendars.length ? calendarConnection.calendars : ["class", "work", "club"],
  );

  if (!hydrated) return null;

  const toggle = (k: CalendarKind) =>
    setSelected((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k],
    );

  const connect = () => {
    setConnecting(true);
    // Mô phỏng độ trễ của vòng OAuth.
    window.setTimeout(() => {
      connectCalendar({ accountEmail: email.trim() || "student@gmail.com", calendars: selected });
      importCalendarEvents(SAMPLE_CALENDAR);
      setConnecting(false);
    }, 900);
  };

  const connected = calendarConnection.connected;

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <CalendarDays className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
          {t("screen.calendar.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("screen.calendar.subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            {connected ? (
              <>
                <CalendarCheck className="h-4 w-4 text-emerald-600" />
                {t("calendar.connected")}
              </>
            ) : (
              <>
                <CalendarDays className="h-4 w-4 text-primary" />
                {t("calendar.connect")}
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {connected ? (
            <>
              <div className="flex flex-wrap items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
                <Check className="h-4 w-4 text-emerald-600" />
                <span className="font-medium">{calendarConnection.accountEmail}</span>
                <Badge variant="secondary" className="font-normal">
                  {calendarConnection.calendars.length} {t("calendar.p1").split("(")[0]}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <Label>{t("calendar.permissions")}</Label>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {calendarConnection.calendars.map((k) => (
                    <li key={k}>・{t(KIND_LABEL_KEY[k])}</li>
                  ))}
                </ul>
              </div>

              <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary">
                {t("calendar.imported", { n: SAMPLE_CALENDAR.length })}
              </p>

              <div className="flex flex-wrap gap-2">
                <Button onClick={() => router.push("/profile")}>
                  {t("common.next")}
                </Button>
                <Button variant="outline" onClick={disconnectCalendar}>
                  <Unlink className="h-4 w-4" />
                  {t("calendar.disconnect")}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="gmail">{t("login.email")}</Label>
                <input
                  id="gmail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>

              <div className="space-y-1.5">
                <Label>{t("calendar.permissions")}</Label>
                <div className="space-y-1.5">
                  {KINDS.map((k, i) => (
                    <label
                      key={k}
                      className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(k)}
                        onChange={() => toggle(k)}
                        className="h-4 w-4 accent-[var(--primary)]"
                      />
                      {t(KIND_LABEL_KEY[k])}
                    </label>
                  ))}
                </div>
              </div>

              <Button className="w-full" onClick={connect} disabled={connecting}>
                {connecting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("calendar.connecting")}
                  </>
                ) : (
                  <>
                    <CalendarDays className="h-4 w-4" />
                    {t("calendar.connect")}
                  </>
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
        {t("calendar.mockNotice")}
      </p>
    </div>
  );
}
