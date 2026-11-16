"use client";

import { Clock3, MoonStar } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";

export default function QuietHoursPage() {
  const { t } = useI18n();
  const { hydrated, quietHours, setQuietHours, inQuietHours } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={17}
        title={t("nav.quietHours")}
        description={t("quiet.subtitle")}
      />

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock3 className="h-4 w-4 text-primary" />
            {t("nav.quietHours")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="qh-enabled">{t("quiet.enable")}</Label>
            <Switch
              id="qh-enabled"
              checked={quietHours.enabled}
              onCheckedChange={(v) => setQuietHours({ enabled: v })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="qh-start">{t("quiet.from")}</Label>
              <Input
                id="qh-start"
                type="number"
                min={0}
                max={23}
                value={quietHours.startHour}
                onChange={(e) => setQuietHours({ startHour: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qh-end">{t("quiet.to")}</Label>
              <Input
                id="qh-end"
                type="number"
                min={0}
                max={23}
                value={quietHours.endHour}
                onChange={(e) => setQuietHours({ endHour: Number(e.target.value) || 0 })}
              />
            </div>
          </div>
          <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            {t("quiet.summary", { from: quietHours.startHour, to: quietHours.endHour })}
          </p>
          {quietHours.enabled && inQuietHours && (
            <p className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-800">
              <MoonStar className="h-4 w-4" />
              {t("quiet.activeNow")}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
