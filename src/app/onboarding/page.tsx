"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarRange,
  CircleAlert,
  LayoutGrid,
  MoonStar,
  ShieldCheck,
} from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n";
import type { DictionaryKey } from "@/lib/i18n/types";

const STEPS: { icon: React.ComponentType<{ className?: string }>; titleKey: DictionaryKey; bodyKey: DictionaryKey }[] = [
  { icon: LayoutGrid, titleKey: "onboarding.1.title", bodyKey: "onboarding.1.body" },
  { icon: CalendarRange, titleKey: "onboarding.2.title", bodyKey: "onboarding.2.body" },
  { icon: CircleAlert, titleKey: "onboarding.3.title", bodyKey: "onboarding.3.body" },
  { icon: MoonStar, titleKey: "onboarding.4.title", bodyKey: "onboarding.4.body" },
];

/**
 * Màn 2 — Onboarding.
 * Bốn bước giới thiệu ngắn gọn, không giải thích tính năng chi tiết
 * (mục tiêu trả lời trực giác: app này giúp ích gì).
 */
export default function OnboardingPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { hydrated, getState, completeOnboarding, skipOnboarding } = useTrackerApi();
  const [step, setStep] = useState(0);

  // Đã xem onboarding rồi thì vào thẳng bước kế tiếp của luồng.
  useEffect(() => {
    if (!hydrated || !getState().onboardingSeen) return;
    router.replace("/login");
  }, [hydrated, getState, router]);

  const last = step === STEPS.length - 1;

  const finish = () => {
    completeOnboarding();
    router.push("/login");
  };

  const skip = () => {
    skipOnboarding();
    router.push("/login");
  };

  const current = STEPS[step];
  const Icon = current.icon;

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t("screen.onboarding.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("screen.onboarding.subtitle")}
        </p>
      </div>

      <div className="mb-6">
        <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5" />
        <p className="mt-2 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("onboarding.step", { n: step + 1, total: STEPS.length })}
        </p>
      </div>

      <div
        key={step}
        className="flex flex-col items-center rounded-2xl border border-border bg-card px-6 py-12 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-lg font-semibold text-foreground">
          {t(current.titleKey)}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t(current.bodyKey)}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Button variant="ghost" onClick={skip}>
          {t("onboarding.skip")}
        </Button>
        <div className="flex items-center gap-2">
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
              {t("common.prev")}
            </Button>
          )}
          <Button
            onClick={() => {
              if (last) finish();
              else setStep((s) => s + 1);
            }}
          >
            {last ? t("onboarding.finish") : t("onboarding.next")}
          </Button>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2">
        {STEPS.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={t("onboarding.step", { n: i + 1, total: STEPS.length })}
            onClick={() => setStep(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === step ? "w-6 bg-primary" : "w-1.5 bg-border"
            }`}
          />
        ))}
      </div>

      <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5" />
        {t("login.mockNotice")}
      </p>
    </div>
  );
}
