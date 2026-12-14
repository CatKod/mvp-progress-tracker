"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CalendarRange,
  CircleAlert,
  FlaskConical,
  LayoutGrid,
  ShieldCheck,
} from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n";
import type { DictionaryKey } from "@/lib/i18n/types";

const STEPS: {
  icon: React.ComponentType<{ className?: string }>;
  titleKey: DictionaryKey;
  bodyKey: DictionaryKey;
}[] = [
  { icon: LayoutGrid, titleKey: "onboarding.1.title", bodyKey: "onboarding.1.body" },
  { icon: CalendarRange, titleKey: "onboarding.2.title", bodyKey: "onboarding.2.body" },
  { icon: CircleAlert, titleKey: "onboarding.3.title", bodyKey: "onboarding.3.body" },
  { icon: CalendarClock, titleKey: "p2.onboarding4Title", bodyKey: "p2.onboarding4Body" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const { completeOnboarding, skipOnboarding, signInTestAccount } = useTrackerApi();
  const [step, setStep] = useState(0);

  const last = step === STEPS.length - 1;
  const current = STEPS[step];
  const Icon = current.icon;

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t("screen.onboarding.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("screen.onboarding.subtitle")}</p>
      </div>

      <div className="mb-6">
        <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5" />
        <p className="mt-2 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("onboarding.step", { n: step + 1, total: STEPS.length })}
        </p>
      </div>

      <div
        key={step}
        className="bento-card flex flex-col items-center px-6 py-12 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <Icon className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-lg font-bold text-foreground">{t(current.titleKey)}</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t(current.bodyKey)}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            skipOnboarding();
            router.push("/login");
          }}
        >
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
              if (last) {
                completeOnboarding();
                router.push("/login");
              } else {
                setStep((s) => s + 1);
              }
            }}
          >
            {last ? t("onboarding.finish") : t("onboarding.next")}
          </Button>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 rounded-xl border-primary/35 text-primary"
          onClick={() => {
            signInTestAccount(locale, false);
            router.push("/");
          }}
        >
          <FlaskConical className="h-3.5 w-3.5" />
          {t("p2.testQuickLoginBtn")}
        </Button>
      </div>

      <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5" />
        {t("login.mockNotice")}
      </p>
    </div>
  );
}
