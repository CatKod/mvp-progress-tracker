"use client";

import { Zap } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PEAK_MODE_HIDDEN_CATEGORIES, TASK_CATEGORIES, CATEGORY_BY_VALUE } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

export default function PeakModePage() {
  const { t, formatDate } = useI18n();
  const { hydrated, peakMode, setPeakMode, hiddenTasks, visibleTasks } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const hiddenLabels = TASK_CATEGORIES.filter((c) =>
    PEAK_MODE_HIDDEN_CATEGORIES.includes(c.value),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={22}
        title={t("nav.peakMode")}
        description={t("peak.subtitle")}
      />

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Zap className="h-4 w-4 text-amber-500" />
            {t("nav.peakMode")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="peak">{t("peak.enable")}</Label>
            <Switch
              id="peak"
              checked={peakMode.enabled}
              onCheckedChange={(v) => setPeakMode({ enabled: v })}
            />
          </div>

          <div className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{t("peak.willHide")}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {hiddenLabels.map((c) => (
                <Badge key={c.value} variant="secondary" className="font-normal">
                  {t(CATEGORY_BY_VALUE[c.value].labelKey)}
                </Badge>
              ))}
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            {t("peak.pushedTo", { date: formatDate(peakMode.pushedToWeekOf) })}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("peak.visible", { n: visibleTasks.length })}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {visibleTasks.slice(0, 8).map((task) => (
              <div
                key={task.id}
                className="truncate rounded-lg bg-muted px-2.5 py-1.5 text-sm text-foreground"
              >
                {task.title}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("peak.hidden", { n: hiddenTasks.length })}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {hiddenTasks.length === 0 && (
              <p className="text-sm text-muted-foreground">{t("peak.hiddenEmpty")}</p>
            )}
            {hiddenTasks.map((task) => (
              <div
                key={task.id}
                className="truncate rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm text-amber-800"
              >
                {task.title}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
