"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { useI18n } from "@/lib/i18n";

export default function SplashPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { hydrated, session, profile } = useTrackerApi();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    const hide = window.setTimeout(() => setLeaving(true), 600);
    const go = window.setTimeout(() => {
      if (!session) router.replace("/login");
      else if (!profile.profileCompleted) router.replace("/profile");
      else router.replace("/");
    }, 950);
    return () => {
      window.clearTimeout(hide);
      window.clearTimeout(go);
    };
  }, [hydrated, router, session, profile.profileCompleted]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6">
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm transition-transform duration-300 ${
          leaving ? "scale-95 opacity-60" : "scale-100 opacity-100"
        }`}
      >
        <CalendarDays className="h-8 w-8" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t("screen.splash.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("screen.splash.subtitle")}</p>
      </div>
      <div className="h-1 w-28 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
      </div>
    </div>
  );
}
