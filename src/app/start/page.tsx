"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, CalendarRange, LayoutGrid, Users } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import type { DictionaryKey } from "@/lib/i18n/types";

/**
 * Màn 0 — "Bắt đầu".
 *
 * Vấn đề đang giải: sau khi điền xong hồ sơ, app đẩy thẳng vào Dashboard với
 * 24 màn hình xung quanh. Người dùng mới không biết phải bấm đâu.
 *
 * Màn này hỏi đúng một câu: "Bạn muốn làm gì trước?" — rồi đưa họ thẳng tới
 * màn phù hợp với câu trả lời. Sau khi chọn, màn này không xuất hiện lại
 * (cờ `startCompleted` trong store).
 */

const SCENARIOS: {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  titleKey: DictionaryKey;
  bodyKey: DictionaryKey;
  href: string;
  ctaKey: DictionaryKey;
}[] = [
  {
    id: "plan",
    icon: CalendarRange,
    titleKey: "start.scenario.plan.title",
    bodyKey: "start.scenario.plan.body",
    href: "/week",
    ctaKey: "start.scenario.plan.cta",
  },
  {
    id: "triage",
    icon: LayoutGrid,
    titleKey: "start.scenario.triage.title",
    bodyKey: "start.scenario.triage.body",
    href: "/board",
    ctaKey: "start.scenario.triage.cta",
  },
  {
    id: "team",
    icon: Users,
    titleKey: "start.scenario.team.title",
    bodyKey: "start.scenario.team.body",
    href: "/group",
    ctaKey: "start.scenario.team.cta",
  },
];

export default function StartPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { hydrated, completeStart } = useTrackerApi();

  if (!hydrated) return null;

  const go = (href: string) => {
    completeStart();
    router.push(href);
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <PageHeader
        screenNo={0}
        title={t("start.title")}
        description={t("start.subtitle")}
      />

      <div className="space-y-3">
        {SCENARIOS.map((s) => (
          <Card key={s.id} className="transition-colors hover:border-primary/40">
            <CardContent className="flex items-start gap-4 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-foreground">{t(s.titleKey)}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t(s.bodyKey)}
                </p>
                <Button
                  variant="link"
                  className="mt-1 h-auto p-0 text-sm"
                  onClick={() => go(s.href)}
                >
                  {t(s.ctaKey)}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 flex flex-col items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => go("/")}>
          {t("start.skip")}
        </Button>
        <p className="text-xs text-muted-foreground">{t("start.hint")}</p>
      </div>
    </div>
  );
}
