"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { useI18n } from "@/lib/i18n";

/**
 * Màn 1 — Splash.
 * Màn hình khởi động ngắn rồi chuyển sang Onboarding (màn 2) hoặc thẳng vào
 * app nếu người dùng đã hoàn tất luồng đăng nhập.
 */
export default function SplashPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { hydrated, onboardingSeen, session, calendarConnection, profile, startCompleted } =
    useTrackerApi();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    const hide = window.setTimeout(() => setLeaving(true), 900);
    const go = window.setTimeout(() => {
      if (!onboardingSeen) router.replace("/onboarding");
      else if (!session) router.replace("/login");
      else if (!calendarConnection.connected) router.replace("/calendar");
      else if (!profile.profileCompleted) router.replace("/profile");
      else if (!startCompleted) router.replace("/start");
      else router.replace("/");
    }, 1400);
    return () => {
      window.clearTimeout(hide);
      window.clearTimeout(go);
    };
  }, [
    hydrated,
    router,
    onboardingSeen,
    session,
    calendarConnection.connected,
    profile.profileCompleted,
    startCompleted,
  ]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6">
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground transition-transform duration-300 ${
          leaving ? "scale-95 opacity-60" : "scale-100 opacity-100"
        }`}
      >
        <CalendarDays className="h-8 w-8" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t("screen.splash.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("screen.splash.subtitle")}</p>
      </div>
      <div className="h-0.5 w-24 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
      </div>
    </div>
  );
}
